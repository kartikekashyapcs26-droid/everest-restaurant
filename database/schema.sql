CREATE TABLE IF NOT EXISTS menu (
 id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL,
 description TEXT NOT NULL, price INTEGER NOT NULL, image TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS reservations (
 id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, contact TEXT NOT NULL,
 date TEXT NOT NULL, time TEXT NOT NULL, guests INTEGER NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS orders (
 id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, total INTEGER NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS order_items (
 id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER NOT NULL REFERENCES orders(id),
 menu_id INTEGER NOT NULL REFERENCES menu(id), quantity INTEGER NOT NULL, unit_price INTEGER NOT NULL
);
INSERT OR IGNORE INTO menu VALUES
 (1,'Steamed Chicken Momo','Momo','Hand-folded dumplings with tomato sesame achar.',280,'momo'),
 (2,'Chicken Curry','Main course','Slow-simmered chicken in a warming spiced gravy.',420,'curry'),
 (3,'Himalayan Chow Mein','Noodles','Wok-tossed noodles with seasonal vegetables.',260,'noodles'),
 (4,'Tandoori Chicken','Main course','Smoky, marinated chicken cooked with fragrant spices.',490,'tandoor'),
 (5,'Vegetable Fried Rice','Main course','Fragrant rice tossed with crisp vegetables.',290,'rice'),
 (6,'Mango Lassi','Drinks','A chilled yogurt drink blended with mango.',180,'drink'),
 (7,'Chilli Momo','Momo','Dumplings tossed in a lively chilli tomato sauce.',320,'momo');
