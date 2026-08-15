import { db } from "./index";
import { bookings, guides, feedback, issues, packages } from "./schema";
import { eq, desc, sql, and, isNotNull, count } from "drizzle-orm";

// ---------- Overview ----------

export async function getOverviewStats() {
  const [statusRows, revenueRow, openIssuesRow, activeGuidesRow] = await Promise.all([
    db
      .select({ status: bookings.status, n: count() })
      .from(bookings)
      .groupBy(bookings.status),
    db.select({ total: sql<string>`coalesce(sum(${bookings.totalPrice}), 0)` }).from(bookings),
    db
      .select({ n: count() })
      .from(issues)
      .where(eq(issues.status, "open")),
    db
      .select({ n: count() })
      .from(guides)
      .where(eq(guides.active, true)),
  ]);

  const byStatus: Record<string, number> = {};
  for (const row of statusRows) byStatus[row.status] = row.n;

  return {
    byStatus,
    totalBookings: statusRows.reduce((s, r) => s + r.n, 0),
    revenue: Number(revenueRow[0]?.total ?? 0),
    openIssues: openIssuesRow[0]?.n ?? 0,
    activeGuides: activeGuidesRow[0]?.n ?? 0,
  };
}

export async function getTicketRail(limit = 24) {
  return db
    .select({
      id: bookings.id,
      customerName: bookings.customerName,
      packageCode: bookings.packageCode,
      pax: bookings.pax,
      tourDate: bookings.tourDate,
      status: bookings.status,
      guideName: guides.name,
      createdAt: bookings.createdAt,
    })
    .from(bookings)
    .leftJoin(guides, eq(bookings.guideId, guides.id))
    .orderBy(desc(bookings.createdAt))
    .limit(limit);
}

// A booking is "stalled" if it's marked assigned/confirmed but the tour
// date has already passed without the guide marking it complete — the
// kind of thing the whaling case study says you want to see in days, not
// seasons.
export async function getStalledBookings() {
  return db
    .select({
      id: bookings.id,
      customerName: bookings.customerName,
      packageCode: bookings.packageCode,
      tourDate: bookings.tourDate,
      status: bookings.status,
    })
    .from(bookings)
    .where(
      and(
        sql`${bookings.status} in ('confirmed', 'assigned')`,
        sql`${bookings.tourDate} < now()`,
        sql`${bookings.guideCompletedAt} is null`
      )
    )
    .orderBy(bookings.tourDate);
}

// A tour is "silent" once the guide has marked it done but the customer
// has gone quiet — no feedback, no confirmation on their side at all. This
// is the direct anti-whaling check: a guide's own "completed" mark means
// nothing on its own without something independent to weigh it against.
export async function getSilenceFlags() {
  const rows = await db
    .select({
      id: bookings.id,
      customerName: bookings.customerName,
      packageCode: bookings.packageCode,
      guideCompletedAt: bookings.guideCompletedAt,
      guideName: guides.name,
      hoursSince: sql<string>`extract(epoch from (now() - ${bookings.guideCompletedAt})) / 3600`,
    })
    .from(bookings)
    .leftJoin(guides, eq(bookings.guideId, guides.id))
    .leftJoin(feedback, eq(feedback.bookingId, bookings.id))
    .where(
      and(
        eq(bookings.status, "completed"),
        isNotNull(bookings.guideCompletedAt),
        sql`${feedback.id} is null`
      )
    )
    .orderBy(desc(sql`extract(epoch from (now() - ${bookings.guideCompletedAt}))`));

  return rows.map((r) => ({ ...r, hoursSince: Math.round(Number(r.hoursSince)) }));
}

// bookings currently mid-trip: assigned to a guide, and today falls inside
// [tourDate, tourDate + nights]
export async function getToursLiveNow() {
  const rows = await db
    .select({
      id: bookings.id,
      customerName: bookings.customerName,
      packageCode: bookings.packageCode,
      guideName: guides.name,
    })
    .from(bookings)
    .leftJoin(guides, eq(bookings.guideId, guides.id))
    .where(
      and(
        eq(bookings.status, "assigned"),
        sql`now() >= ${bookings.tourDate}`,
        sql`now() < ${bookings.tourDate} + (${bookings.nights} || ' days')::interval`
      )
    );

  const byTier: Record<string, number> = {};
  for (const r of rows) byTier[r.packageCode] = (byTier[r.packageCode] ?? 0) + 1;

  return { tours: rows, count: rows.length, byTier };
}

// average rating this week vs. the week before, so a dip is visible before
// it's a pattern instead of a postmortem
export async function getSatisfactionTrend() {
  const [thisWeek] = await db
    .select({ avg: sql<string>`avg(${feedback.rating})`, n: count() })
    .from(feedback)
    .where(sql`${feedback.submittedAt} >= now() - interval '7 days'`);

  const [lastWeek] = await db
    .select({ avg: sql<string>`avg(${feedback.rating})` })
    .from(feedback)
    .where(
      sql`${feedback.submittedAt} >= now() - interval '14 days' and ${feedback.submittedAt} < now() - interval '7 days'`
    );

  const current = thisWeek?.avg ? Number(thisWeek.avg) : null;
  const prior = lastWeek?.avg ? Number(lastWeek.avg) : null;

  return {
    current,
    n: thisWeek?.n ?? 0,
    delta: current !== null && prior !== null ? current - prior : null,
  };
}

// ---------- Bookings ----------

export async function getBookings() {
  return db
    .select({
      id: bookings.id,
      customerName: bookings.customerName,
      email: bookings.email,
      packageCode: bookings.packageCode,
      pax: bookings.pax,
      tourDate: bookings.tourDate,
      totalPrice: bookings.totalPrice,
      status: bookings.status,
      guideName: guides.name,
      createdAt: bookings.createdAt,
    })
    .from(bookings)
    .leftJoin(guides, eq(bookings.guideId, guides.id))
    .orderBy(desc(bookings.createdAt));
}

export async function getBookingDetail(id: number) {
  const [booking] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.id, id))
    .limit(1);
  if (!booking) return null;

  const [guide] = booking.guideId
    ? await db.select().from(guides).where(eq(guides.id, booking.guideId)).limit(1)
    : [null];

  const [fb] = await db
    .select()
    .from(feedback)
    .where(eq(feedback.bookingId, id))
    .limit(1);

  const bookingIssues = await db
    .select()
    .from(issues)
    .where(eq(issues.bookingId, id))
    .orderBy(desc(issues.raisedAt));

  const allGuides = await db.select().from(guides).where(eq(guides.active, true));

  return { booking, guide: guide ?? null, feedback: fb ?? null, issues: bookingIssues, allGuides };
}

export async function assignGuide(bookingId: number, guideId: number | null) {
  await db
    .update(bookings)
    .set({ guideId, status: guideId ? "assigned" : "confirmed" })
    .where(eq(bookings.id, bookingId));
}

export async function setBookingStatus(bookingId: number, status: (typeof bookings.status.enumValues)[number]) {
  await db.update(bookings).set({ status }).where(eq(bookings.id, bookingId));
}

export async function markGuideCompleted(bookingId: number) {
  await db
    .update(bookings)
    .set({ status: "completed", guideCompletedAt: new Date() })
    .where(eq(bookings.id, bookingId));
}

// ---------- Guides / KPIs ----------

async function computeGuideScorecard(g: typeof guides.$inferSelect) {
  const completed = await db
    .select({ n: count() })
    .from(bookings)
    .where(and(eq(bookings.guideId, g.id), eq(bookings.status, "completed")));

  const confirmedBoth = await db
    .select({ n: count() })
    .from(bookings)
    .innerJoin(feedback, eq(feedback.bookingId, bookings.id))
    .where(
      and(
        eq(bookings.guideId, g.id),
        isNotNull(bookings.guideCompletedAt)
      )
    );

  const ratingRow = await db
    .select({ avg: sql<string>`avg(${feedback.rating})` })
    .from(bookings)
    .innerJoin(feedback, eq(feedback.bookingId, bookings.id))
    .where(eq(bookings.guideId, g.id));

  // rebooking rate: of this guide's distinct customers, how many show
  // up on more than one of the guide's bookings
  const customerCounts = await db
    .select({ email: bookings.email, n: count() })
    .from(bookings)
    .where(eq(bookings.guideId, g.id))
    .groupBy(bookings.email);

  const distinctCustomers = customerCounts.length;
  const repeatCustomers = customerCounts.filter((c) => c.n > 1).length;
  const toursCompleted = completed[0]?.n ?? 0;

  return {
    guide: g,
    toursCompleted,
    confirmationRate:
      toursCompleted > 0 ? (confirmedBoth[0]?.n ?? 0) / toursCompleted : null,
    rebookingRate:
      distinctCustomers > 0 ? repeatCustomers / distinctCustomers : null,
    avgRating: ratingRow[0]?.avg ? Number(ratingRow[0].avg) : null,
  };
}

export async function getGuideScorecards() {
  const allGuides = await db.select().from(guides).orderBy(guides.name);
  const rows = await Promise.all(allGuides.map(computeGuideScorecard));

  // flag guides carrying more volume than average while rating below
  // average — not a verdict, just a prompt to actually look
  const rated = rows.filter((r) => r.avgRating !== null);
  const avgRatingAcrossGuides =
    rated.length > 0 ? rated.reduce((s, r) => s + (r.avgRating ?? 0), 0) / rated.length : null;
  const avgTours = rows.reduce((s, r) => s + r.toursCompleted, 0) / Math.max(1, rows.length);

  return rows.map((r) => ({
    ...r,
    watchQuality:
      avgRatingAcrossGuides !== null &&
      r.avgRating !== null &&
      r.toursCompleted > avgTours &&
      r.avgRating < avgRatingAcrossGuides,
  }));
}

export async function getGuideDetail(id: number) {
  const [guide] = await db.select().from(guides).where(eq(guides.id, id)).limit(1);
  if (!guide) return null;

  const scorecard = await computeGuideScorecard(guide);

  const guideBookings = await db
    .select({
      id: bookings.id,
      customerName: bookings.customerName,
      packageCode: bookings.packageCode,
      pax: bookings.pax,
      tourDate: bookings.tourDate,
      totalPrice: bookings.totalPrice,
      status: bookings.status,
      guideCompletedAt: bookings.guideCompletedAt,
    })
    .from(bookings)
    .where(eq(bookings.guideId, id))
    .orderBy(desc(bookings.tourDate));

  const reviews = await db
    .select({
      rating: feedback.rating,
      comment: feedback.comment,
      submittedAt: feedback.submittedAt,
      customerName: bookings.customerName,
      packageCode: bookings.packageCode,
    })
    .from(feedback)
    .innerJoin(bookings, eq(feedback.bookingId, bookings.id))
    .where(eq(bookings.guideId, id))
    .orderBy(desc(feedback.submittedAt));

  return { ...scorecard, bookings: guideBookings, reviews };
}

export async function setGuideActive(id: number, active: boolean) {
  await db.update(guides).set({ active }).where(eq(guides.id, id));
}

// ---------- Finance ----------

export async function getFinanceByTier() {
  const rows = await db
    .select({
      packageCode: bookings.packageCode,
      revenue: sql<string>`coalesce(sum(${bookings.totalPrice}), 0)`,
      n: count(),
    })
    .from(bookings)
    .where(sql`${bookings.status} != 'cancelled'`)
    .groupBy(bookings.packageCode);

  return rows.map((r) => ({ ...r, revenue: Number(r.revenue) }));
}

export async function getCancellationStats() {
  const [totalRow] = await db.select({ n: count() }).from(bookings);
  const [cancelledRow] = await db
    .select({
      n: count(),
      lostRevenue: sql<string>`coalesce(sum(${bookings.totalPrice}), 0)`,
    })
    .from(bookings)
    .where(eq(bookings.status, "cancelled"));

  const total = totalRow?.n ?? 0;
  const cancelled = cancelledRow?.n ?? 0;

  return {
    cancelledCount: cancelled,
    cancellationRate: total > 0 ? cancelled / total : null,
    lostRevenue: Number(cancelledRow?.lostRevenue ?? 0),
  };
}

export async function getPackagesLookup() {
  return db.select().from(packages).orderBy(packages.sortOrder);
}

// ---------- Issues ----------

export async function getIssuesFeed() {
  return db
    .select({
      id: issues.id,
      description: issues.description,
      status: issues.status,
      raisedBy: issues.raisedBy,
      raisedAt: issues.raisedAt,
      resolvedAt: issues.resolvedAt,
      bookingId: bookings.id,
      customerName: bookings.customerName,
      packageCode: bookings.packageCode,
    })
    .from(issues)
    .innerJoin(bookings, eq(issues.bookingId, bookings.id))
    .orderBy(desc(issues.raisedAt));
}

export async function setIssueStatus(issueId: number, status: (typeof issues.status.enumValues)[number]) {
  await db
    .update(issues)
    .set({ status, resolvedAt: status === "resolved" ? new Date() : null })
    .where(eq(issues.id, issueId));
}
