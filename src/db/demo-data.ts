// Sample bookings/feedback/issues so the admin panel has something real to
// look at. This is a POC that isn't going live, so there's no need to keep
// a "real vs. demo" boundary — running this again just adds another batch
// of sample bookings on top of whatever's already there.

import { db } from "./index";
import { bookings, guides, feedback, issues } from "./schema";

const day = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d;
};

async function main() {
  const allGuides = await db.select().from(guides).orderBy(guides.name);
  const byName = (n: string) => allGuides.find((g) => g.name === n)?.id ?? null;

  const rows: (typeof bookings.$inferInsert)[] = [
    {
      customerName: "Aisyah Rahman",
      email: "aisyah@example.com",
      packageCode: "KOPI-O",
      pax: 1,
      tourDate: day(9),
      nights: 1,
      totalPrice: 180,
      status: "new",
    },
    {
      customerName: "Wei Jian & Priya",
      email: "weijian@example.com",
      packageCode: "KOPI-C",
      pax: 2,
      tourDate: day(12),
      nights: 2,
      totalPrice: 640,
      status: "confirmed",
    },
    {
      customerName: "The Osman Family",
      email: "osman@example.com",
      packageCode: "KOPI-C",
      pax: 4,
      tourDate: day(15),
      nights: 3,
      totalPrice: 1280,
      status: "assigned",
      guideId: byName("Puan Siti"),
    },
    // stalled: tour date already passed, still just "assigned" — this is
    // the exact shape getStalledBookings() is built to catch
    {
      customerName: "Chong Family Reunion",
      email: "chong@example.com",
      packageCode: "KOPI TARIK",
      pax: 6,
      tourDate: day(-3),
      nights: 2,
      totalPrice: 3900,
      status: "assigned",
      guideId: byName("Encik Razak"),
    },
    // completed, both sides confirmed — feedback added below
    {
      customerName: "Marcus Tan",
      email: "marcus@example.com",
      packageCode: "KOPI TARIK",
      pax: 2,
      tourDate: day(-10),
      nights: 2,
      totalPrice: 1300,
      status: "completed",
      guideId: byName("Mr. Tan Wei Ming"),
      guideCompletedAt: day(-8),
    },
    // completed, guide says done — but no customer feedback. This is the
    // exact mismatch the guide scorecard's confirmation rate is meant to flag
    {
      customerName: "Farah & Danial",
      email: "farah@example.com",
      packageCode: "KOPI-C",
      pax: 2,
      tourDate: day(-14),
      nights: 2,
      totalPrice: 640,
      status: "completed",
      guideId: byName("Mr. Tan Wei Ming"),
      guideCompletedAt: day(-12),
    },
    // repeat customer with Puan Siti (same email, different trip) — feeds
    // the rebooking-rate number. Distinct name on purpose: bookings are
    // matched by name below when attaching feedback, and the two Osman
    // trips need to resolve to different rows.
    {
      customerName: "Osman Family (return trip)",
      email: "osman@example.com",
      packageCode: "KOPI-O",
      pax: 4,
      tourDate: day(-30),
      nights: 1,
      totalPrice: 720,
      status: "completed",
      guideId: byName("Puan Siti"),
      guideCompletedAt: day(-29),
    },
    {
      customerName: "Yusof Ibrahim",
      email: "yusof@example.com",
      packageCode: "KOPI-O",
      pax: 1,
      tourDate: day(-20),
      nights: 1,
      totalPrice: 180,
      status: "cancelled",
    },
  ];

  const inserted = await db.insert(bookings).values(rows).returning({
    id: bookings.id,
    customerName: bookings.customerName,
  });

  const idFor = (name: string) =>
    inserted.find((r) => r.customerName === name)!.id;

  await db.insert(feedback).values([
    {
      bookingId: idFor("Marcus Tan"),
      rating: 5,
      comment: "Our guide knew every side street. Best kopi we've had.",
    },
    {
      bookingId: idFor("Osman Family (return trip)"),
      rating: 4,
      comment: "Kids loved the caves. Would book again.",
    },
  ]);

  await db.insert(issues).values([
    {
      bookingId: idFor("Chong Family Reunion"),
      raisedBy: "customer",
      description: "Guide hasn't shown up at the pickup point, 20 minutes late.",
      status: "open",
    },
    {
      bookingId: idFor("Marcus Tan"),
      raisedBy: "customer",
      description: "One of our stops was closed for renovation — had to improvise.",
      status: "resolved",
      resolvedAt: day(-9),
    },
  ]);

  console.log(`Added ${inserted.length} bookings, 2 feedback, 2 issues.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
