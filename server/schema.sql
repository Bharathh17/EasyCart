-- EasyCart Database Schema (PostgreSQL)

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) UNIQUE NOT NULL,
    email VARCHAR(100),
    role VARCHAR(20) DEFAULT 'customer', -- 'customer', 'family', 'admin', 'store', 'delivery'
    preferred_language VARCHAR(10) DEFAULT 'en', -- 'en', 'te', 'hi'
    font_size VARCHAR(10) DEFAULT 'large', -- 'normal', 'large', 'xlarge'
    simple_mode BOOLEAN DEFAULT FALSE,
    high_contrast BOOLEAN DEFAULT FALSE,
    voice_speed FLOAT DEFAULT 0.9, -- 0.7 slow for elderly, 1.0 normal
    address TEXT,
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS family_links (
    id SERIAL PRIMARY KEY,
    parent_user_id INT REFERENCES users(id) ON DELETE CASCADE,
    family_user_id INT REFERENCES users(id) ON DELETE CASCADE,
    permission_level VARCHAR(20) DEFAULT 'full', -- 'view', 'approve_payments', 'full'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name_en VARCHAR(50) NOT NULL,
    name_te VARCHAR(50) NOT NULL,
    name_hi VARCHAR(50) NOT NULL,
    icon VARCHAR(50) NOT NULL,
    color VARCHAR(20) DEFAULT '#f3f4f6'
);

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    category_id INT REFERENCES categories(id),
    name_en VARCHAR(100) NOT NULL,
    name_te VARCHAR(100) NOT NULL,
    name_hi VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    unit VARCHAR(30) NOT NULL, -- e.g. "1 kg", "500 ml", "1 strip"
    image_url TEXT NOT NULL,
    description_en TEXT,
    description_te TEXT,
    description_hi TEXT,
    is_diabetic_friendly BOOLEAN DEFAULT FALSE,
    is_essential BOOLEAN DEFAULT TRUE,
    in_stock BOOLEAN DEFAULT TRUE,
    nutritional_info TEXT
);

CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    total_amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(30) DEFAULT 'Preparing', -- 'Preparing', 'Packed', 'Out for Delivery', 'Delivered'
    payment_method VARCHAR(30) DEFAULT 'COD', -- 'COD', 'UPI', 'CARD', 'FAMILY_PAID'
    payment_status VARCHAR(20) DEFAULT 'Pending',
    delivery_address TEXT NOT NULL,
    elderly_wait_longer BOOLEAN DEFAULT TRUE,
    elderly_help_unpack BOOLEAN DEFAULT TRUE,
    elderly_read_aloud BOOLEAN DEFAULT TRUE,
    delivery_partner_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id INT REFERENCES orders(id) ON DELETE CASCADE,
    product_id INT REFERENCES products(id),
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    item_total DECIMAL(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS shopping_lists (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    title VARCHAR(100) NOT NULL,
    items JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reminders (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    title_en VARCHAR(100) NOT NULL,
    title_te VARCHAR(100) NOT NULL,
    title_hi VARCHAR(100) NOT NULL,
    due_date TIMESTAMP NOT NULL,
    status VARCHAR(20) DEFAULT 'Pending'
);

CREATE TABLE IF NOT EXISTS voice_logs (
    id SERIAL PRIMARY KEY,
    user_id INT,
    speech_text TEXT NOT NULL,
    detected_language VARCHAR(10),
    parsed_intent VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
