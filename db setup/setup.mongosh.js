// db setup/setup.mongosh.js
// Run with: mongosh "mongodb+srv://..." --file "db setup/setup.mongosh.js"
// Or in mongosh shell: load("db setup/setup.mongosh.js")
//
// Creates all 10 collections and seeds one admin account.
// NOTE: Password hashing is done in the TypeScript script, not here.
// This script creates collections + indexes only. Use setup.ts for admin seeding.

const dbName = "sakura";

// Switch to database
use(dbName);

// --- Create collections ---
const collections = [
  "users", "cars", "orders", "wishlists", "reviews",
  "testDrives", "commissions", "contactMessages", "subscribers", "auditLogs"
];

for (const name of collections) {
  try {
    db.createCollection(name);
    print("Created collection: " + name);
  } catch (e) {
    if (e.codeName === "NamespaceExists") {
      print("Collection already exists: " + name);
    } else {
      throw e;
    }
  }
}

// --- Create indexes ---
db.users.createIndex({ email: 1 }, { unique: true });
db.cars.createIndex({ slug: 1 }, { unique: true });
db.cars.createIndex({ status: 1, "pricing.purchaseCents": 1 });
db.cars.createIndex({ name: "text", make: "text", model: "text" });
db.orders.createIndex({ orderRef: 1 }, { unique: true });
db.orders.createIndex({ userId: 1, createdAt: -1 });
db.orders.createIndex({ status: 1, type: 1, createdAt: -1 });
db.orders.createIndex({ carId: 1, status: 1 });
db.wishlists.createIndex({ userId: 1, carId: 1 }, { unique: true });
db.wishlists.createIndex({ carId: 1 });
db.reviews.createIndex({ userId: 1, carId: 1 }, { unique: true });
db.reviews.createIndex({ carId: 1, status: 1 });
db.subscribers.createIndex({ email: 1 }, { unique: true });
db.auditLogs.createIndex({ at: -1 });

print("\nAll collections and indexes created.");

// --- Print summary ---
const colls = db.getCollectionNames();
print("\nCollections (" + colls.length + "):");
colls.forEach(c => print("  - " + c));

print("\nDone. Use setup.ts to seed the admin account.");
