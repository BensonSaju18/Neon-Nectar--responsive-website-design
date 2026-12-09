import json
import os
import secrets
import sqlite3
from datetime import datetime, timezone
from functools import wraps

from flask import Flask, g, jsonify, request, send_from_directory
from werkzeug.security import check_password_hash, generate_password_hash

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.join(BASE_DIR, "UI Neon")
DB_PATH = os.path.join(BASE_DIR, "neon_nectar.db")

app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path="")
app.secret_key = os.environ.get("NEON_NECTAR_SECRET", "neon-nectar-dev-secret-2026")

PROMO_CODES = {
    "NEON10": {"discount_pct": 10, "label": "10% off your order"},
    "SMASH15": {"discount_pct": 15, "label": "15% off smash favorites"},
    "FREEDEL": {"free_delivery": True, "label": "Free delivery unlocked"},
}

DELIVERY_FEE_STANDARD = 40
FREE_DELIVERY_THRESHOLD = 499
TAX_RATE = 0.05  # 5% GST

SEED_MENU_ITEMS = [
    {
        "id": 1,
        "title": "Double Bacon Smash",
        "category": "burgers",
        "badge": "Bestseller",
        "badge_class": "",
        "desc": "Two grass-fed smashed patties, crispy smoked bacon, double American cheese, caramelized onions & house sauce.",
        "price": 349,
        "image": "./img/img 8.png",
    },
    {
        "id": 2,
        "title": "Spicy Jalapeno Crunch",
        "category": "burgers",
        "badge": "Spicy",
        "badge_class": "spicy",
        "desc": "Double smashed patties, pepper jack, grilled jalapenos, crispy onion straw crunch, and spicy chipotle mayo.",
        "price": 299,
        "image": "./img/img 9.png",
    },
    {
        "id": 3,
        "title": "Truffle Mushroom Melt",
        "category": "burgers",
        "badge": "Chef Choice",
        "badge_class": "chef",
        "desc": "Single smash patty, sauteed wild mushrooms, swiss cheese, and aioli truffle garlic on a roasted brioche.",
        "price": 329,
        "image": "./img/img 10.png",
    },
    {
        "id": 4,
        "title": "Animal Loaded Fries",
        "category": "fries",
        "badge": "Popular",
        "badge_class": "",
        "desc": "Handcut waffle fries topped with liquid cheddar, grilled chopped onions, bacon bits & smash sauce drizzle.",
        "price": 249,
        "image": "./img/img 21.png",
    },
    {
        "id": 5,
        "title": "Truffle Parmesan Fries",
        "category": "fries",
        "badge": "Crispy",
        "badge_class": "crispy",
        "desc": "Skin-on skinny fries tossed in white truffle oil, grated parmesan cheese, and fresh parsley.",
        "price": 279,
        "image": "./img/img 12.png",
    },
    {
        "id": 6,
        "title": "Margherita Pizza",
        "category": "pizzas",
        "badge": "Bestseller",
        "badge_class": "",
        "desc": "A classic Italian-style pizza with rich tomato sauce, creamy mozzarella, fresh basil, and perfectly baked golden crust.",
        "price": 249,
        "image": "./img/img 13.png",
    },
    {
        "id": 7,
        "title": "Pepperoni Pizza",
        "category": "pizzas",
        "badge": "Bestseller",
        "badge_class": "",
        "desc": "A delicious pizza topped with rich tomato sauce, melted mozzarella, and spicy pepperoni slices. Baked until crispy and cheesy.",
        "price": 299,
        "image": "./img/img 14.png",
    },
    {
        "id": 8,
        "title": "Nutella Overload Shake",
        "category": "shakes",
        "badge": "Ultra Thick",
        "badge_class": "thick",
        "desc": "Whole milk gelato blended with heavy Nutella, topped with chocolate drizzle and brownie crumbles.",
        "price": 349,
        "image": "./img/img 15.png",
    },
    {
        "id": 9,
        "title": "Salted Caramel Pretzel Shake",
        "category": "shakes",
        "badge": "Bestseller",
        "badge_class": "",
        "desc": "Vanilla bean gelato churned with salted butter caramel and crunchy crushed pretzels.",
        "price": 249,
        "image": "./img/img 16.png",
    },
    {
        "id": 10,
        "title": "Strawberry Bliss Shake",
        "category": "shakes",
        "badge": "Bestseller",
        "badge_class": "",
        "desc": "A creamy and refreshing shake blended with sweet strawberries, chilled milk, and ice cream, finished with a smooth strawberry flavor.",
        "price": 199,
        "image": "./img/img 17.png",
    },
    {
        "id": 11,
        "title": "Pista Crunch Shake",
        "category": "shakes",
        "badge": "Bestseller",
        "badge_class": "",
        "desc": "A rich and creamy pistachio shake blended with chilled milk and premium pistachios, offering a smooth, nutty flavor with a deliciously refreshing blend.",
        "price": 219,
        "image": "./img/img 18.png",
    },
    {
        "id": 12,
        "title": "The Ultimate Smash Combo",
        "category": "combos",
        "badge": "Save 15%",
        "badge_class": "save",
        "desc": "Includes Double Bacon Smash + Animal Loaded Fries + Choice of Classic Milkshake.",
        "price": 489,
        "image": "./img/img 19.png",
    },
]


def utc_now_iso():
    return datetime.now(timezone.utc).isoformat()


def get_db():
    if "db" not in g:
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON")
        g.db = conn
    return g.db


@app.teardown_appcontext
def close_db(_exc):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    cur = conn.cursor()

    cur.executescript(
        """
        CREATE TABLE IF NOT EXISTS menu_items (
            id INTEGER PRIMARY KEY,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            badge TEXT NOT NULL DEFAULT '',
            badge_class TEXT NOT NULL DEFAULT '',
            description TEXT NOT NULL,
            price INTEGER NOT NULL,
            image TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            phone TEXT NOT NULL DEFAULT '',
            address TEXT NOT NULL DEFAULT '',
            password_hash TEXT NOT NULL,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS sessions (
            token TEXT PRIMARY KEY,
            user_id INTEGER,
            guest_key TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS cart_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            owner_key TEXT NOT NULL,
            item_id INTEGER NOT NULL,
            quantity INTEGER NOT NULL CHECK (quantity > 0),
            updated_at TEXT NOT NULL,
            UNIQUE (owner_key, item_id),
            FOREIGN KEY (item_id) REFERENCES menu_items(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS wishlist_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            owner_key TEXT NOT NULL,
            item_id INTEGER NOT NULL,
            created_at TEXT NOT NULL,
            UNIQUE (owner_key, item_id),
            FOREIGN KEY (item_id) REFERENCES menu_items(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_number TEXT NOT NULL UNIQUE,
            user_id INTEGER,
            owner_key TEXT NOT NULL,
            customer_name TEXT NOT NULL,
            customer_email TEXT NOT NULL,
            customer_phone TEXT NOT NULL,
            delivery_address TEXT NOT NULL,
            payment_method TEXT NOT NULL,
            promo_code TEXT NOT NULL DEFAULT '',
            subtotal INTEGER NOT NULL,
            discount INTEGER NOT NULL DEFAULT 0,
            delivery_fee INTEGER NOT NULL,
            tax INTEGER NOT NULL,
            total INTEGER NOT NULL,
            status TEXT NOT NULL DEFAULT 'Confirmed',
            notes TEXT NOT NULL DEFAULT '',
            items_json TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS contact_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            first_name TEXT NOT NULL,
            last_name TEXT NOT NULL,
            email TEXT NOT NULL,
            phone TEXT NOT NULL DEFAULT '',
            message TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        """
    )

    for item in SEED_MENU_ITEMS:
        cur.execute(
            """
            INSERT INTO menu_items (id, title, category, badge, badge_class, description, price, image)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                title = excluded.title,
                category = excluded.category,
                badge = excluded.badge,
                badge_class = excluded.badge_class,
                description = excluded.description,
                price = excluded.price,
                image = excluded.image
            """,
            (
                item["id"],
                item["title"],
                item["category"],
                item["badge"],
                item["badge_class"],
                item["desc"],
                item["price"],
                item["image"],
            ),
        )

    conn.commit()
    conn.close()


@app.after_request
def add_cors_and_session_headers(response):
    origin = request.headers.get("Origin")
    if origin:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Vary"] = "Origin"
        response.headers["Access-Control-Allow-Credentials"] = "true"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type, X-Session-Token"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, PATCH, DELETE, OPTIONS"

    session_token = getattr(g, "session_token", None)
    if session_token:
        response.headers["X-Session-Token"] = session_token
        response.set_cookie(
            "nn_session",
            session_token,
            httponly=True,
            samesite="Lax",
            max_age=60 * 60 * 24 * 30,
        )
    return response


@app.before_request
def load_session_and_user():
    if request.method == "OPTIONS":
        return ("", 204)

    if not request.path.startswith("/api/"):
        return

    db = get_db()
    token = request.headers.get("X-Session-Token") or request.cookies.get("nn_session")
    session_row = None

    if token:
        session_row = db.execute(
            "SELECT * FROM sessions WHERE token = ?", (token,)
        ).fetchone()

    if session_row is None:
        token = secrets.token_urlsafe(32)
        guest_key = f"guest:{secrets.token_hex(12)}"
        now = utc_now_iso()
        db.execute(
            "INSERT INTO sessions (token, user_id, guest_key, created_at, updated_at) VALUES (?, NULL, ?, ?, ?)",
            (token, guest_key, now, now),
        )
        db.commit()
        session_row = db.execute(
            "SELECT * FROM sessions WHERE token = ?", (token,)
        ).fetchone()

    g.session_token = token
    g.guest_key = session_row["guest_key"]
    g.user = None

    if session_row["user_id"]:
        user_row = db.execute(
            "SELECT id, name, email, phone, address, created_at FROM users WHERE id = ?",
            (session_row["user_id"],),
        ).fetchone()
        if user_row:
            g.user = dict(user_row)

    g.owner_key = f"user:{g.user['id']}" if g.user else g.guest_key


def require_auth(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if not g.user:
            return jsonify({"error": "Please sign in to access your account."}), 401
        return fn(*args, **kwargs)

    return wrapper


def merge_guest_data_into_user(db, guest_key, user_id):
    user_owner = f"user:{user_id}"
    now = utc_now_iso()

    guest_cart = db.execute(
        "SELECT item_id, quantity FROM cart_items WHERE owner_key = ?", (guest_key,)
    ).fetchall()
    for row in guest_cart:
        existing = db.execute(
            "SELECT id, quantity FROM cart_items WHERE owner_key = ? AND item_id = ?",
            (user_owner, row["item_id"]),
        ).fetchone()
        if existing:
            db.execute(
                "UPDATE cart_items SET quantity = ?, updated_at = ? WHERE id = ?",
                (existing["quantity"] + row["quantity"], now, existing["id"]),
            )
        else:
            db.execute(
                "INSERT INTO cart_items (owner_key, item_id, quantity, updated_at) VALUES (?, ?, ?, ?)",
                (user_owner, row["item_id"], row["quantity"], now),
            )
    db.execute("DELETE FROM cart_items WHERE owner_key = ?", (guest_key,))

    guest_wish = db.execute(
        "SELECT item_id FROM wishlist_items WHERE owner_key = ?", (guest_key,)
    ).fetchall()
    for row in guest_wish:
        db.execute(
            """
            INSERT INTO wishlist_items (owner_key, item_id, created_at)
            VALUES (?, ?, ?)
            ON CONFLICT(owner_key, item_id) DO NOTHING
            """,
            (user_owner, row["item_id"], now),
        )
    db.execute("DELETE FROM wishlist_items WHERE owner_key = ?", (guest_key,))


def serialize_cart(db, owner_key, promo_code=""):
    rows = db.execute(
        """
        SELECT c.item_id, c.quantity, m.title, m.category, m.badge, m.badge_class,
               m.description, m.price, m.image
        FROM cart_items c
        JOIN menu_items m ON m.id = c.item_id
        WHERE c.owner_key = ?
        ORDER BY c.id ASC
        """,
        (owner_key,),
    ).fetchall()

    items = []
    subtotal = 0
    total_count = 0
    for r in rows:
        line_total = r["price"] * r["quantity"]
        subtotal += line_total
        total_count += r["quantity"]
        items.append(
            {
                "id": r["item_id"],
                "title": r["title"],
                "category": r["category"],
                "badge": r["badge"],
                "badgeClass": r["badge_class"],
                "desc": r["description"],
                "price": r["price"],
                "image": r["image"],
                "quantity": r["quantity"],
                "lineTotal": line_total,
            }
        )

    normalized_promo = (promo_code or "").strip().upper()
    promo_info = PROMO_CODES.get(normalized_promo)
    discount = 0
    promo_valid = False
    promo_message = ""

    if normalized_promo:
        if promo_info:
            promo_valid = True
            promo_message = promo_info["label"]
            if "discount_pct" in promo_info:
                discount = round(subtotal * promo_info["discount_pct"] / 100)
        else:
            promo_message = "Invalid promo code. Try NEON10, SMASH15, or FREEDEL."

    discounted_subtotal = max(0, subtotal - discount)
    if subtotal == 0:
        delivery_fee = 0
    elif (promo_info and promo_info.get("free_delivery")) or discounted_subtotal >= FREE_DELIVERY_THRESHOLD:
        delivery_fee = 0
    else:
        delivery_fee = DELIVERY_FEE_STANDARD

    tax = round(discounted_subtotal * TAX_RATE) if subtotal > 0 else 0
    total = discounted_subtotal + delivery_fee + tax

    return {
        "items": items,
        "count": total_count,
        "subtotal": subtotal,
        "discount": discount,
        "deliveryFee": delivery_fee,
        "freeDeliveryThreshold": FREE_DELIVERY_THRESHOLD,
        "tax": tax,
        "total": total,
        "promoCode": normalized_promo if promo_valid else "",
        "promoValid": promo_valid,
        "promoMessage": promo_message,
    }


def serialize_wishlist(db, owner_key):
    rows = db.execute(
        """
        SELECT w.item_id, w.created_at, m.title, m.category, m.badge, m.badge_class,
               m.description, m.price, m.image
        FROM wishlist_items w
        JOIN menu_items m ON m.id = w.item_id
        WHERE w.owner_key = ?
        ORDER BY w.id DESC
        """,
        (owner_key,),
    ).fetchall()

    items = [
        {
            "id": r["item_id"],
            "title": r["title"],
            "category": r["category"],
            "badge": r["badge"],
            "badgeClass": r["badge_class"],
            "desc": r["description"],
            "price": r["price"],
            "image": r["image"],
            "savedAt": r["created_at"],
        }
        for r in rows
    ]
    return {"items": items, "count": len(items), "itemIds": [i["id"] for i in items]}


# ===================================================
# STATIC FRONTEND ROUTES
# ===================================================
@app.route("/")
def serve_index():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.route("/<path:path>")
def serve_static(path):
    return send_from_directory(FRONTEND_DIR, path)


# ===================================================
# MENU & HEALTH ROUTES
# ===================================================
@app.get("/api/health")
def health_check():
    return jsonify({"status": "ok", "service": "neon-nectar-api"})


@app.get("/api/menu")
def get_menu():
    db = get_db()
    category = (request.args.get("category") or "all").strip().lower()
    if category and category != "all":
        rows = db.execute(
            "SELECT * FROM menu_items WHERE category = ? ORDER BY id ASC", (category,)
        ).fetchall()
    else:
        rows = db.execute("SELECT * FROM menu_items ORDER BY id ASC").fetchall()

    items = [
        {
            "id": r["id"],
            "title": r["title"],
            "category": r["category"],
            "badge": r["badge"],
            "badgeClass": r["badge_class"],
            "desc": r["description"],
            "price": str(r["price"]),
            "image": r["image"],
        }
        for r in rows
    ]
    return jsonify({"items": items})


# ===================================================
# AUTH & ACCOUNT ROUTES
# ===================================================
@app.get("/api/auth/me")
def auth_me():
    db = get_db()
    return jsonify(
        {
            "authenticated": bool(g.user),
            "user": g.user,
            "sessionToken": g.session_token,
            "cartCount": serialize_cart(db, g.owner_key)["count"],
            "wishlistCount": serialize_wishlist(db, g.owner_key)["count"],
        }
    )


@app.post("/api/auth/register")
def register():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    phone = (data.get("phone") or "").strip()
    address = (data.get("address") or "").strip()
    password = data.get("password") or ""

    if len(name) < 2:
        return jsonify({"error": "Please enter your full name (at least 2 characters)."}), 400
    if "@" not in email or "." not in email.split("@")[-1]:
        return jsonify({"error": "Please enter a valid email address."}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters."}), 400

    db = get_db()
    existing = db.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
    if existing:
        return jsonify({"error": "An account with this email already exists. Please sign in."}), 409

    now = utc_now_iso()
    password_hash = generate_password_hash(password)
    cur = db.execute(
        """
        INSERT INTO users (name, email, phone, address, password_hash, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (name, email, phone, address, password_hash, now),
    )
    user_id = cur.lastrowid

    merge_guest_data_into_user(db, g.guest_key, user_id)
    db.execute(
        "UPDATE sessions SET user_id = ?, updated_at = ? WHERE token = ?",
        (user_id, now, g.session_token),
    )
    db.commit()

    user_row = db.execute(
        "SELECT id, name, email, phone, address, created_at FROM users WHERE id = ?",
        (user_id,),
    ).fetchone()
    user_dict = dict(user_row)
    user_owner = f"user:{user_id}"

    return (
        jsonify(
            {
                "message": f"Welcome to Neon Nectar, {name}!",
                "user": user_dict,
                "sessionToken": g.session_token,
                "cart": serialize_cart(db, user_owner),
                "wishlist": serialize_wishlist(db, user_owner),
            }
        ),
        201,
    )


@app.post("/api/auth/login")
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400

    db = get_db()
    user_row = db.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    if not user_row or not check_password_hash(user_row["password_hash"], password):
        return jsonify({"error": "Invalid email or password."}), 401

    now = utc_now_iso()
    merge_guest_data_into_user(db, g.guest_key, user_row["id"])
    db.execute(
        "UPDATE sessions SET user_id = ?, updated_at = ? WHERE token = ?",
        (user_row["id"], now, g.session_token),
    )
    db.commit()

    user_dict = {
        "id": user_row["id"],
        "name": user_row["name"],
        "email": user_row["email"],
        "phone": user_row["phone"],
        "address": user_row["address"],
        "created_at": user_row["created_at"],
    }
    user_owner = f"user:{user_row['id']}"

    return jsonify(
        {
            "message": f"Welcome back, {user_row['name']}!",
            "user": user_dict,
            "sessionToken": g.session_token,
            "cart": serialize_cart(db, user_owner),
            "wishlist": serialize_wishlist(db, user_owner),
        }
    )


@app.post("/api/auth/logout")
def logout():
    db = get_db()
    now = utc_now_iso()
    db.execute(
        "UPDATE sessions SET user_id = NULL, updated_at = ? WHERE token = ?",
        (now, g.session_token),
    )
    db.commit()
    return jsonify(
        {
            "message": "Signed out successfully.",
            "cart": serialize_cart(db, g.guest_key),
            "wishlist": serialize_wishlist(db, g.guest_key),
        }
    )


@app.put("/api/account/profile")
@require_auth
def update_profile():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    phone = (data.get("phone") or "").strip()
    address = (data.get("address") or "").strip()

    if len(name) < 2:
        return jsonify({"error": "Name must be at least 2 characters."}), 400

    db = get_db()
    db.execute(
        "UPDATE users SET name = ?, phone = ?, address = ? WHERE id = ?",
        (name, phone, address, g.user["id"]),
    )
    db.commit()

    updated = db.execute(
        "SELECT id, name, email, phone, address, created_at FROM users WHERE id = ?",
        (g.user["id"],),
    ).fetchone()
    return jsonify({"message": "Profile updated successfully.", "user": dict(updated)})


@app.get("/api/account/orders")
@require_auth
def get_account_orders():
    db = get_db()
    rows = db.execute(
        "SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC", (g.user["id"],)
    ).fetchall()
    orders = []
    for r in rows:
        orders.append(
            {
                "id": r["id"],
                "orderNumber": r["order_number"],
                "customerName": r["customer_name"],
                "customerEmail": r["customer_email"],
                "customerPhone": r["customer_phone"],
                "deliveryAddress": r["delivery_address"],
                "paymentMethod": r["payment_method"],
                "promoCode": r["promo_code"],
                "subtotal": r["subtotal"],
                "discount": r["discount"],
                "deliveryFee": r["delivery_fee"],
                "tax": r["tax"],
                "total": r["total"],
                "status": r["status"],
                "notes": r["notes"],
                "items": json.loads(r["items_json"]),
                "createdAt": r["created_at"],
            }
        )
    return jsonify({"orders": orders})


# ===================================================
# CART & CHECKOUT ROUTES
# ===================================================
@app.get("/api/cart")
def get_cart():
    promo = request.args.get("promo", "")
    db = get_db()
    return jsonify(serialize_cart(db, g.owner_key, promo_code=promo))


@app.post("/api/cart/add")
def add_to_cart():
    data = request.get_json(silent=True) or {}
    item_id = data.get("itemId")
    quantity = data.get("quantity", 1)
    promo = data.get("promoCode", "")

    try:
        item_id = int(item_id)
        quantity = int(quantity)
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid itemId or quantity."}), 400

    if quantity < 1 or quantity > 50:
        return jsonify({"error": "Quantity must be between 1 and 50."}), 400

    db = get_db()
    menu_item = db.execute("SELECT id, title FROM menu_items WHERE id = ?", (item_id,)).fetchone()
    if not menu_item:
        return jsonify({"error": "Menu item not found."}), 404

    now = utc_now_iso()
    existing = db.execute(
        "SELECT id, quantity FROM cart_items WHERE owner_key = ? AND item_id = ?",
        (g.owner_key, item_id),
    ).fetchone()
    if existing:
        new_qty = min(50, existing["quantity"] + quantity)
        db.execute(
            "UPDATE cart_items SET quantity = ?, updated_at = ? WHERE id = ?",
            (new_qty, now, existing["id"]),
        )
    else:
        db.execute(
            "INSERT INTO cart_items (owner_key, item_id, quantity, updated_at) VALUES (?, ?, ?, ?)",
            (g.owner_key, item_id, quantity, now),
        )
    db.commit()

    cart = serialize_cart(db, g.owner_key, promo_code=promo)
    cart["message"] = f"Added {menu_item['title']} to cart."
    return jsonify(cart)


@app.put("/api/cart/update")
def update_cart_item():
    data = request.get_json(silent=True) or {}
    item_id = data.get("itemId")
    quantity = data.get("quantity")
    promo = data.get("promoCode", "")

    try:
        item_id = int(item_id)
        quantity = int(quantity)
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid itemId or quantity."}), 400

    db = get_db()
    if quantity <= 0:
        db.execute(
            "DELETE FROM cart_items WHERE owner_key = ? AND item_id = ?",
            (g.owner_key, item_id),
        )
    else:
        quantity = min(50, quantity)
        existing = db.execute(
            "SELECT id FROM cart_items WHERE owner_key = ? AND item_id = ?",
            (g.owner_key, item_id),
        ).fetchone()
        now = utc_now_iso()
        if existing:
            db.execute(
                "UPDATE cart_items SET quantity = ?, updated_at = ? WHERE id = ?",
                (quantity, now, existing["id"]),
            )
        else:
            db.execute(
                "INSERT INTO cart_items (owner_key, item_id, quantity, updated_at) VALUES (?, ?, ?, ?)",
                (g.owner_key, item_id, quantity, now),
            )
    db.commit()
    return jsonify(serialize_cart(db, g.owner_key, promo_code=promo))


@app.delete("/api/cart/remove/<int:item_id>")
def remove_cart_item(item_id):
    promo = request.args.get("promo", "")
    db = get_db()
    db.execute(
        "DELETE FROM cart_items WHERE owner_key = ? AND item_id = ?",
        (g.owner_key, item_id),
    )
    db.commit()
    return jsonify(serialize_cart(db, g.owner_key, promo_code=promo))


@app.post("/api/cart/clear")
def clear_cart():
    db = get_db()
    db.execute("DELETE FROM cart_items WHERE owner_key = ?", (g.owner_key,))
    db.commit()
    return jsonify(serialize_cart(db, g.owner_key))


@app.post("/api/orders")
def place_order():
    data = request.get_json(silent=True) or {}
    promo_code = (data.get("promoCode") or "").strip().upper()
    customer_name = (data.get("customerName") or (g.user["name"] if g.user else "")).strip()
    customer_email = (data.get("customerEmail") or (g.user["email"] if g.user else "")).strip().lower()
    customer_phone = (data.get("customerPhone") or (g.user["phone"] if g.user else "")).strip()
    delivery_address = (data.get("deliveryAddress") or (g.user["address"] if g.user else "")).strip()
    payment_method = (data.get("paymentMethod") or "Cash on Delivery").strip()
    notes = (data.get("notes") or "").strip()

    db = get_db()
    cart = serialize_cart(db, g.owner_key, promo_code=promo_code)

    if not cart["items"]:
        return jsonify({"error": "Your cart is empty. Add some items first!"}), 400
    if len(customer_name) < 2:
        return jsonify({"error": "Please provide your full name for delivery."}), 400
    if "@" not in customer_email:
        return jsonify({"error": "Please provide a valid email address."}), 400
    if len(customer_phone) < 7:
        return jsonify({"error": "Please provide a valid phone number."}), 400
    if len(delivery_address) < 6:
        return jsonify({"error": "Please enter a complete delivery address."}), 400

    now = utc_now_iso()
    order_number = f"NN-{datetime.now(timezone.utc).strftime('%y%m%d')}-{secrets.token_hex(2).upper()}"
    user_id = g.user["id"] if g.user else None

    cur = db.execute(
        """
        INSERT INTO orders (
            order_number, user_id, owner_key, customer_name, customer_email,
            customer_phone, delivery_address, payment_method, promo_code,
            subtotal, discount, delivery_fee, tax, total, status, notes, items_json, created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed', ?, ?, ?)
        """,
        (
            order_number,
            user_id,
            g.owner_key,
            customer_name,
            customer_email,
            customer_phone,
            delivery_address,
            payment_method,
            cart["promoCode"],
            cart["subtotal"],
            cart["discount"],
            cart["deliveryFee"],
            cart["tax"],
            cart["total"],
            notes,
            json.dumps(cart["items"]),
            now,
        ),
    )

    if g.user and (not g.user["phone"] or not g.user["address"]):
        db.execute(
            "UPDATE users SET phone = COALESCE(NULLIF(phone, ''), ?), address = COALESCE(NULLIF(address, ''), ?) WHERE id = ?",
            (customer_phone, delivery_address, g.user["id"]),
        )

    db.execute("DELETE FROM cart_items WHERE owner_key = ?", (g.owner_key,))
    db.commit()

    order = {
        "id": cur.lastrowid,
        "orderNumber": order_number,
        "customerName": customer_name,
        "customerEmail": customer_email,
        "customerPhone": customer_phone,
        "deliveryAddress": delivery_address,
        "paymentMethod": payment_method,
        "promoCode": cart["promoCode"],
        "subtotal": cart["subtotal"],
        "discount": cart["discount"],
        "deliveryFee": cart["deliveryFee"],
        "tax": cart["tax"],
        "total": cart["total"],
        "status": "Confirmed",
        "notes": notes,
        "items": cart["items"],
        "createdAt": now,
    }
    return (
        jsonify(
            {
                "message": f"Order {order_number} confirmed! Fresh food is on the way.",
                "order": order,
                "cart": serialize_cart(db, g.owner_key),
            }
        ),
        201,
    )


@app.post("/api/orders/<int:order_id>/reorder")
@require_auth
def reorder(order_id):
    db = get_db()
    order_row = db.execute(
        "SELECT items_json, order_number FROM orders WHERE id = ? AND user_id = ?",
        (order_id, g.user["id"]),
    ).fetchone()
    if not order_row:
        return jsonify({"error": "Order not found."}), 404

    items = json.loads(order_row["items_json"])
    now = utc_now_iso()
    for item in items:
        item_id = int(item["id"])
        qty = max(1, int(item.get("quantity", 1)))
        menu_exists = db.execute("SELECT id FROM menu_items WHERE id = ?", (item_id,)).fetchone()
        if not menu_exists:
            continue
        existing = db.execute(
            "SELECT id, quantity FROM cart_items WHERE owner_key = ? AND item_id = ?",
            (g.owner_key, item_id),
        ).fetchone()
        if existing:
            db.execute(
                "UPDATE cart_items SET quantity = ?, updated_at = ? WHERE id = ?",
                (min(50, existing["quantity"] + qty), now, existing["id"]),
            )
        else:
            db.execute(
                "INSERT INTO cart_items (owner_key, item_id, quantity, updated_at) VALUES (?, ?, ?, ?)",
                (g.owner_key, item_id, min(50, qty), now),
            )
    db.commit()
    cart = serialize_cart(db, g.owner_key)
    cart["message"] = f"Items from {order_row['order_number']} added to your cart."
    return jsonify(cart)


# ===================================================
# WISHLIST ROUTES
# ===================================================
@app.get("/api/wishlist")
def get_wishlist():
    db = get_db()
    return jsonify(serialize_wishlist(db, g.owner_key))


@app.post("/api/wishlist/toggle")
def toggle_wishlist():
    data = request.get_json(silent=True) or {}
    try:
        item_id = int(data.get("itemId"))
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid itemId."}), 400

    db = get_db()
    menu_item = db.execute("SELECT id, title FROM menu_items WHERE id = ?", (item_id,)).fetchone()
    if not menu_item:
        return jsonify({"error": "Menu item not found."}), 404

    existing = db.execute(
        "SELECT id FROM wishlist_items WHERE owner_key = ? AND item_id = ?",
        (g.owner_key, item_id),
    ).fetchone()

    if existing:
        db.execute("DELETE FROM wishlist_items WHERE id = ?", (existing["id"],))
        added = False
        msg = f"Removed {menu_item['title']} from wishlist."
    else:
        db.execute(
            "INSERT INTO wishlist_items (owner_key, item_id, created_at) VALUES (?, ?, ?)",
            (g.owner_key, item_id, utc_now_iso()),
        )
        added = True
        msg = f"Saved {menu_item['title']} to wishlist!"

    db.commit()
    res = serialize_wishlist(db, g.owner_key)
    res["added"] = added
    res["message"] = msg
    return jsonify(res)


@app.post("/api/wishlist/move-to-cart")
def move_wishlist_to_cart():
    data = request.get_json(silent=True) or {}
    item_id = data.get("itemId")
    promo = data.get("promoCode", "")

    db = get_db()
    now = utc_now_iso()

    if item_id is not None:
        try:
            item_id = int(item_id)
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid itemId."}), 400
        rows = db.execute(
            "SELECT item_id FROM wishlist_items WHERE owner_key = ? AND item_id = ?",
            (g.owner_key, item_id),
        ).fetchall()
    else:
        rows = db.execute(
            "SELECT item_id FROM wishlist_items WHERE owner_key = ?",
            (g.owner_key,),
        ).fetchall()

    if not rows:
        return jsonify({"error": "No matching items in wishlist."}), 404

    for row in rows:
        existing_cart = db.execute(
            "SELECT id, quantity FROM cart_items WHERE owner_key = ? AND item_id = ?",
            (g.owner_key, row["item_id"]),
        ).fetchone()
        if existing_cart:
            db.execute(
                "UPDATE cart_items SET quantity = ?, updated_at = ? WHERE id = ?",
                (min(50, existing_cart["quantity"] + 1), now, existing_cart["id"]),
            )
        else:
            db.execute(
                "INSERT INTO cart_items (owner_key, item_id, quantity, updated_at) VALUES (?, ?, 1, ?)",
                (g.owner_key, row["item_id"], now),
            )
        db.execute(
            "DELETE FROM wishlist_items WHERE owner_key = ? AND item_id = ?",
            (g.owner_key, row["item_id"]),
        )

    db.commit()
    return jsonify(
        {
            "message": "Moved wishlist item(s) to cart!",
            "cart": serialize_cart(db, g.owner_key, promo_code=promo),
            "wishlist": serialize_wishlist(db, g.owner_key),
        }
    )


@app.post("/api/wishlist/clear")
def clear_wishlist():
    db = get_db()
    db.execute("DELETE FROM wishlist_items WHERE owner_key = ?", (g.owner_key,))
    db.commit()
    return jsonify(serialize_wishlist(db, g.owner_key))


# ===================================================
# CONTACT FORM ROUTE
# ===================================================
@app.post("/api/contact")
def submit_contact():
    data = request.get_json(silent=True) or {}
    first_name = (data.get("firstName") or "").strip()
    last_name = (data.get("lastName") or "").strip()
    email = (data.get("email") or "").strip()
    phone = (data.get("phone") or "").strip()
    message = (data.get("message") or "").strip()

    if not first_name or not last_name or not email or not message:
        return jsonify({"error": "Please fill in all required contact fields."}), 400

    db = get_db()
    db.execute(
        """
        INSERT INTO contact_messages (first_name, last_name, email, phone, message, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (first_name, last_name, email, phone, message, utc_now_iso()),
    )
    db.commit()
    return jsonify(
        {"message": f"Thank you {first_name}! Your message has been received and saved."}
    ), 201


init_db()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True, use_reloader=False)
