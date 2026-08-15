import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  uuid,
  pgEnum,
} from "drizzle-orm/pg-core";

// The 3 tiers (Kopi-O / Kopi-C / Kopi Tarik), admin-editable so pricing
// changes don't require a redeploy of the marketing site. This table is
// admin-panel's own copy — kipohchi's packages.json is not synced to it.
export const packages = pgTable("packages", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(), // e.g. "KOPI-O"
  name: text("name").notNull(),
  tagline: text("tagline").notNull(),
  forWhom: text("for_whom").notNull(),
  price: integer("price").notNull(), // ringgit, whole number
  currency: text("currency").notNull().default("RM"),
  unit: text("unit").notNull().default("pax"),
  highlight: boolean("highlight").notNull().default(false),
  badge: text("badge"),
  features: jsonb("features").$type<string[]>().notNull().default([]),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const guides = pgTable("guides", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  phone: text("phone"),
  email: text("email"),
  active: boolean("active").notNull().default(true),
  notes: text("notes"),
});

export const bookingStatusEnum = pgEnum("booking_status", [
  "new",
  "confirmed",
  "assigned",
  "completed",
  "cancelled",
]);

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  // The customer's whole "login" for the travel phase — a link to
  // /trip/[accessToken] on kipohchi. No password, no account.
  accessToken: uuid("access_token").notNull().defaultRandom().unique(),
  customerName: text("customer_name").notNull(),
  email: text("email"),
  phone: text("phone"),
  packageCode: text("package_code").notNull(), // "KOPI-O" | "KOPI-C" | "KOPI TARIK"
  pax: integer("pax").notNull().default(1),
  tourDate: timestamp("tour_date", { mode: "date" }).notNull(),
  nights: integer("nights").notNull().default(1),
  totalPrice: integer("total_price").notNull().default(0),
  status: bookingStatusEnum("status").notNull().default("new"),
  guideId: integer("guide_id").references(() => guides.id),
  // Set by the guide/staff marking a tour done — paired against `feedback`
  // as the independent, customer-side confirmation. A mismatch (this set,
  // no feedback after N days) is a dashboard flag, not a rating.
  guideCompletedAt: timestamp("guide_completed_at"),
  // Which stops/bucket-list items the customer has ticked off, written by
  // kipohchi's /trip/[accessToken] page as they go. Free-form on purpose —
  // this is progress display, not a query surface.
  progress: jsonb("progress").$type<Record<string, unknown>>().default({}),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const feedback = pgTable("feedback", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id")
    .notNull()
    .unique()
    .references(() => bookings.id),
  rating: integer("rating").notNull(), // 1-5, secondary metric, not the KPI
  comment: text("comment"),
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
});

export const issueStatusEnum = pgEnum("issue_status", [
  "open",
  "acknowledged",
  "resolved",
]);

export const issueRaisedByEnum = pgEnum("issue_raised_by", [
  "customer",
  "guide",
  "system",
]);

export const issues = pgTable("issues", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id")
    .notNull()
    .references(() => bookings.id),
  raisedBy: issueRaisedByEnum("raised_by").notNull().default("customer"),
  description: text("description").notNull(),
  status: issueStatusEnum("status").notNull().default("open"),
  raisedAt: timestamp("raised_at").notNull().defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});
