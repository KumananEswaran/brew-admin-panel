import { db } from "./index";
import { packages, guides } from "./schema";

async function seed() {
  await db.insert(packages).values([
    {
      code: "KOPI-O",
      name: "Kopi-O",
      tagline: "Black. No frills. All flavour.",
      forWhom: "Solo travellers & tight budgets",
      price: 180,
      highlight: false,
      badge: null,
      features: [
        "Self-guided route map of Ipoh's essential stops",
        "Curated food list — no reservations needed",
        "WhatsApp support line during your trip",
        "Digital guide, go at your own pace",
      ],
      sortOrder: 1,
    },
    {
      code: "KOPI-C",
      name: "Kopi-C",
      tagline: "Coffee, plus condensed milk. Balanced — everyone's order.",
      forWhom: "Couples, friends & small groups",
      price: 320,
      highlight: true,
      badge: "Most Ordered",
      features: [
        "Everything in Kopi-O",
        "Half-day small-group guide (max 6 pax)",
        "2 reserved experiences — caves, cafe, or workshop",
        "Priority booking on peak weekends",
      ],
      sortOrder: 2,
    },
    {
      code: "KOPI TARIK",
      name: "Kopi Tarik",
      tagline: "Pulled tall, made to order, just for you.",
      forWhom: "Private groups & special occasions",
      price: 650,
      highlight: false,
      badge: null,
      features: [
        "Everything in Kopi-C",
        "Full-day private guide & vehicle",
        "Fully customisable stops, pace & meals",
        "After-hours & reservation-only access",
      ],
      sortOrder: 3,
    },
  ]).onConflictDoNothing();

  await db.insert(guides).values([
    { name: "Encik Razak", phone: "+60 12-345 6789", active: true },
    { name: "Puan Siti", phone: "+60 13-456 7890", active: true },
    { name: "Mr. Tan Wei Ming", phone: "+60 16-567 8901", active: true },
  ]).onConflictDoNothing();

  console.log("Seeded packages + guides.");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
