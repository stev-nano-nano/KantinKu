CREATE TABLE users (
 id TEXT PRIMARY KEY, role TEXT NOT NULL CHECK(role IN ('student','seller','admin')),
 name TEXT NOT NULL, email TEXT NOT NULL COLLATE NOCASE UNIQUE, passwordHash TEXT NOT NULL,
 active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)), createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL
) STRICT;
CREATE TABLE stalls (
 id TEXT PRIMARY KEY, sellerId TEXT NOT NULL UNIQUE REFERENCES users(id), name TEXT NOT NULL,
 description TEXT NOT NULL, location TEXT NOT NULL, hours TEXT NOT NULL, imagePath TEXT NOT NULL,
 active INTEGER NOT NULL CHECK(active IN (0,1)), open INTEGER NOT NULL CHECK(open IN (0,1)),
 createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL
) STRICT;
CREATE TABLE categories (name TEXT PRIMARY KEY) STRICT;
CREATE TABLE menu_items (
 id TEXT PRIMARY KEY, stallId TEXT NOT NULL REFERENCES stalls(id), name TEXT NOT NULL,
 description TEXT NOT NULL, category TEXT NOT NULL REFERENCES categories(name),
 price INTEGER NOT NULL CHECK(price BETWEEN 0 AND 100000000), stock INTEGER NOT NULL CHECK(stock BETWEEN 0 AND 1000000),
 imagePath TEXT NOT NULL, active INTEGER NOT NULL CHECK(active IN (0,1)), version INTEGER NOT NULL DEFAULT 1,
 createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL
) STRICT;
CREATE TABLE pickup_slots (id TEXT PRIMARY KEY,label TEXT NOT NULL,available INTEGER NOT NULL CHECK(available IN (0,1))) STRICT;
CREATE TABLE carts (
 studentId TEXT PRIMARY KEY REFERENCES users(id), pickupSlotId TEXT REFERENCES pickup_slots(id),
 revision TEXT NOT NULL, updatedAt TEXT NOT NULL
) STRICT;
CREATE TABLE cart_items (
 studentId TEXT NOT NULL REFERENCES carts(studentId) ON DELETE CASCADE, menuId TEXT NOT NULL REFERENCES menu_items(id),
 quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 1000000), note TEXT NOT NULL,
 PRIMARY KEY(studentId,menuId)
) STRICT;
CREATE TABLE checkouts (
 id TEXT PRIMARY KEY, studentId TEXT NOT NULL REFERENCES users(id), revision TEXT NOT NULL,
 createdAt TEXT NOT NULL, UNIQUE(studentId,revision)
) STRICT;
CREATE TABLE orders (
 id TEXT PRIMARY KEY, checkoutId TEXT NOT NULL REFERENCES checkouts(id), studentId TEXT NOT NULL REFERENCES users(id),
 stallId TEXT NOT NULL REFERENCES stalls(id), stallName TEXT NOT NULL, studentName TEXT NOT NULL,
 pickupSlotId TEXT NOT NULL REFERENCES pickup_slots(id), pickupLabel TEXT NOT NULL,
 total INTEGER NOT NULL CHECK(total>=0), status TEXT NOT NULL CHECK(status IN ('waiting','processing','ready','completed')),
 createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL, completedAt TEXT, UNIQUE(checkoutId,stallId)
) STRICT;
CREATE TABLE order_items (
 orderId TEXT NOT NULL REFERENCES orders(id), menuId TEXT NOT NULL REFERENCES menu_items(id), name TEXT NOT NULL,
 unitPrice INTEGER NOT NULL CHECK(unitPrice>=0), quantity INTEGER NOT NULL CHECK(quantity>0), note TEXT NOT NULL,
 stallId TEXT NOT NULL REFERENCES stalls(id), stallName TEXT NOT NULL, PRIMARY KEY(orderId,menuId)
) STRICT;
CREATE TABLE order_status_history (
 orderId TEXT NOT NULL REFERENCES orders(id), status TEXT NOT NULL CHECK(status IN ('waiting','processing','ready','completed')),
 actorId TEXT NOT NULL REFERENCES users(id), at TEXT NOT NULL, PRIMARY KEY(orderId,status)
) STRICT;
CREATE TABLE sessions (
 digest TEXT PRIMARY KEY, userId TEXT NOT NULL REFERENCES users(id), expiresAt INTEGER NOT NULL, createdAt TEXT NOT NULL
) STRICT;
CREATE TABLE login_limits (key TEXT PRIMARY KEY, attempts INTEGER NOT NULL, untilTime INTEGER NOT NULL) STRICT;
CREATE TABLE audit_logs (id INTEGER PRIMARY KEY, actorId TEXT REFERENCES users(id), message TEXT NOT NULL, at TEXT NOT NULL) STRICT;
CREATE INDEX menu_by_stall ON menu_items(stallId,active);
CREATE INDEX orders_by_student ON orders(studentId,createdAt);
CREATE INDEX orders_by_stall ON orders(stallId,status,createdAt);
CREATE INDEX items_by_menu ON order_items(menuId);
CREATE INDEX sessions_by_user ON sessions(userId);
CREATE INDEX sessions_by_expiry ON sessions(expiresAt);
