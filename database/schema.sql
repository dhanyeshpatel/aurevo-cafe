-- =====================================================================
-- AUREVO CAFE - PostgreSQL 18 Production Schema
-- =====================================================================

CREATE SEQUENCE IF NOT EXISTS customer_code_seq START 1 INCREMENT 1;
CREATE SEQUENCE IF NOT EXISTS order_code_seq START 1 INCREMENT 1;
CREATE SEQUENCE IF NOT EXISTS invoice_seq START 1 INCREMENT 1;
CREATE SEQUENCE IF NOT EXISTS reservation_code_seq START 1 INCREMENT 1;

CREATE TABLE IF NOT EXISTS cafe_settings (
    id BIGINT PRIMARY KEY,
    cafe_name VARCHAR(120) NOT NULL DEFAULT 'AUREVO CAFE',
    tagline VARCHAR(220) NOT NULL DEFAULT 'Global Single-Estate Roastery & Artisanal Patisserie',
    gstin VARCHAR(32) NOT NULL DEFAULT '24AABCA9999K1Z5',
    address TEXT NOT NULL,
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(180) NOT NULL,
    upi_id VARCHAR(120) NOT NULL DEFAULT '',
    upi_merchant_name VARCHAR(120) NOT NULL DEFAULT 'AUREVO CAFE',
    gst_rate_percent NUMERIC(5, 2) NOT NULL DEFAULT 5.00,
    delivery_fee_inr NUMERIC(10, 2) NOT NULL DEFAULT 45.00,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS customers (
    id BIGSERIAL PRIMARY KEY,
    customer_code VARCHAR(32) UNIQUE NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(180) UNIQUE NOT NULL,
    mobile VARCHAR(20) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'CUSTOMER' CHECK (role IN ('CUSTOMER', 'ADMIN')),
    default_address TEXT,
    loyalty_points INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS coffee_varieties (
    id BIGSERIAL PRIMARY KEY,
    slug VARCHAR(120) UNIQUE NOT NULL,
    name VARCHAR(120) NOT NULL,
    species VARCHAR(60) NOT NULL,
    lineage VARCHAR(220),
    aliases TEXT,
    wcr_verified BOOLEAN NOT NULL DEFAULT TRUE,
    notes TEXT NOT NULL,
    source_name VARCHAR(180) NOT NULL,
    source_url VARCHAR(350) NOT NULL,
    verified_date DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS coffee_origins (
    id BIGSERIAL PRIMARY KEY,
    slug VARCHAR(140) UNIQUE NOT NULL,
    country VARCHAR(100) NOT NULL,
    macro_region VARCHAR(80) NOT NULL,
    growing_region VARCHAR(140) NOT NULL,
    local_name VARCHAR(160),
    aliases TEXT,
    species VARCHAR(100) NOT NULL,
    processing_methods VARCHAR(220) NOT NULL,
    elevation_masl VARCHAR(80),
    origin_story TEXT NOT NULL,
    image_url VARCHAR(255),
    image_alt VARCHAR(300),
    image_caption VARCHAR(240),
    image_source VARCHAR(350),
    source_name VARCHAR(220) NOT NULL,
    source_url VARCHAR(350) NOT NULL,
    verified_date DATE NOT NULL,
    ico_member BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS origin_varieties (
    origin_id BIGINT NOT NULL REFERENCES coffee_origins(id) ON DELETE CASCADE,
    variety_id BIGINT NOT NULL REFERENCES coffee_varieties(id) ON DELETE CASCADE,
    PRIMARY KEY (origin_id, variety_id)
);

CREATE TABLE IF NOT EXISTS menu_items (
    id BIGSERIAL PRIMARY KEY,
    slug VARCHAR(140) UNIQUE NOT NULL,
    name VARCHAR(140) NOT NULL,
    local_name VARCHAR(160),
    aliases TEXT,
    category VARCHAR(40) NOT NULL CHECK (category IN ('GLOBAL_COFFEE', 'COFFEE_BEANS', 'FOOD_PAIRING')),
    subcategory VARCHAR(80) NOT NULL,
    region VARCHAR(80),
    origin_country VARCHAR(80) NOT NULL,
    roast_level VARCHAR(40) NOT NULL DEFAULT 'Medium',
    serving_temp VARCHAR(30) NOT NULL DEFAULT 'Hot',
    tasting_notes VARCHAR(255) NOT NULL,
    short_description TEXT NOT NULL,
    recipe_difference TEXT,
    ingredients TEXT NOT NULL,
    allergens VARCHAR(255) NOT NULL DEFAULT 'None',
    brewing_method VARCHAR(180),
    serving_size VARCHAR(60) NOT NULL,
    price_inr NUMERIC(10, 2) CHECK (price_inr IS NULL OR price_inr > 0),
    caffeine_mg INTEGER NOT NULL DEFAULT 0,
    is_veg BOOLEAN NOT NULL DEFAULT TRUE,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    stock_qty INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
    is_available BOOLEAN NOT NULL DEFAULT FALSE,
    catalog_status VARCHAR(20) NOT NULL DEFAULT 'PUBLISHED' CHECK (catalog_status IN ('PUBLISHED', 'DRAFT')),
    image_url VARCHAR(255),
    image_alt VARCHAR(300),
    image_source VARCHAR(350),
    origin_id BIGINT REFERENCES coffee_origins(id),
    growing_region VARCHAR(120),
    species VARCHAR(60),
    variety VARCHAR(160),
    processing_method VARCHAR(120),
    pack_weight_grams INTEGER,
    grind_options VARCHAR(240),
    supplier_name VARCHAR(180),
    estate_name VARCHAR(180),
    certifications VARCHAR(180),
    harvest_date VARCHAR(80),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
    id BIGSERIAL PRIMARY KEY,
    order_code VARCHAR(32) UNIQUE NOT NULL,
    customer_id BIGINT NOT NULL REFERENCES customers(id),
    dining_mode VARCHAR(20) NOT NULL CHECK (dining_mode IN ('DINE_IN', 'PICKUP', 'DELIVERY')),
    table_number VARCHAR(20),
    delivery_address TEXT,
    subtotal_inr NUMERIC(10, 2) NOT NULL,
    cgst_inr NUMERIC(10, 2) NOT NULL,
    sgst_inr NUMERIC(10, 2) NOT NULL,
    delivery_fee_inr NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    total_inr NUMERIC(10, 2) NOT NULL,
    order_status VARCHAR(30) NOT NULL DEFAULT 'PENDING_PAYMENT'
        CHECK (order_status IN ('PENDING_PAYMENT', 'CONFIRMED', 'BREWING', 'READY', 'COMPLETED', 'CANCELLED')),
    payment_status VARCHAR(30) NOT NULL DEFAULT 'UNPAID'
        CHECK (payment_status IN ('UNPAID', 'UPI_SUBMITTED', 'PAID', 'FAILED', 'REFUNDED')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id BIGINT NOT NULL REFERENCES menu_items(id),
    item_name VARCHAR(140) NOT NULL,
    unit_price_inr NUMERIC(10, 2) NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    customization VARCHAR(255),
    line_total_inr NUMERIC(10, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS payments (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    payment_method VARCHAR(30) NOT NULL CHECK (payment_method IN ('UPI_QR', 'RAZORPAY')),
    gateway_order_id VARCHAR(100),
    gateway_payment_id VARCHAR(100),
    gateway_signature VARCHAR(255),
    upi_id_used VARCHAR(120),
    upi_utr_reference VARCHAR(64),
    amount_inr NUMERIC(10, 2) NOT NULL,
    status VARCHAR(30) NOT NULL CHECK (status IN ('INITIATED', 'SUBMITTED_FOR_VERIFICATION', 'VERIFIED', 'FAILED')),
    verified_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoices (
    id BIGSERIAL PRIMARY KEY,
    invoice_number VARCHAR(40) UNIQUE NOT NULL,
    order_id BIGINT UNIQUE NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    customer_id BIGINT NOT NULL REFERENCES customers(id),
    customer_code VARCHAR(32) NOT NULL,
    customer_name VARCHAR(120) NOT NULL,
    customer_email VARCHAR(180) NOT NULL,
    customer_mobile VARCHAR(20) NOT NULL,
    subtotal_inr NUMERIC(10, 2) NOT NULL,
    cgst_inr NUMERIC(10, 2) NOT NULL,
    sgst_inr NUMERIC(10, 2) NOT NULL,
    delivery_fee_inr NUMERIC(10, 2) NOT NULL,
    grand_total_inr NUMERIC(10, 2) NOT NULL,
    payment_reference VARCHAR(120) NOT NULL,
    issued_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS feedback (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT REFERENCES orders(id) ON DELETE SET NULL,
    customer_id BIGINT REFERENCES customers(id) ON DELETE SET NULL,
    customer_name VARCHAR(120) NOT NULL,
    customer_email VARCHAR(180),
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    brew_quality_rating INTEGER CHECK (brew_quality_rating BETWEEN 1 AND 5),
    service_rating INTEGER CHECK (service_rating BETWEEN 1 AND 5),
    comment TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notification_logs (
    id BIGSERIAL PRIMARY KEY,
    customer_id BIGINT REFERENCES customers(id) ON DELETE SET NULL,
    order_id BIGINT REFERENCES orders(id) ON DELETE SET NULL,
    channel VARCHAR(20) NOT NULL CHECK (channel IN ('EMAIL', 'SMS')),
    recipient VARCHAR(180) NOT NULL,
    subject VARCHAR(200),
    message_body TEXT NOT NULL,
    delivery_status VARCHAR(30) NOT NULL CHECK (delivery_status IN ('SENT', 'FAILED', 'PENDING_PROVIDER_KEY')),
    provider_response TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS table_reservations (
    id BIGSERIAL PRIMARY KEY,
    reservation_code VARCHAR(32) UNIQUE NOT NULL,
    guest_name VARCHAR(120) NOT NULL,
    guest_email VARCHAR(180) NOT NULL,
    guest_mobile VARCHAR(20) NOT NULL,
    party_size INTEGER NOT NULL CHECK (party_size BETWEEN 1 AND 20),
    reservation_datetime TIMESTAMP WITH TIME ZONE NOT NULL,
    occasion VARCHAR(80),
    notes TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'CONFIRMED',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_menu_category ON menu_items(category, is_available);
CREATE INDEX IF NOT EXISTS idx_menu_catalog_status ON menu_items(catalog_status, region);
CREATE INDEX IF NOT EXISTS idx_origins_country ON coffee_origins(macro_region, country);
CREATE INDEX IF NOT EXISTS idx_menu_origin_id ON menu_items(origin_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_invoices_number ON invoices(invoice_number);
CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_notifications_order ON notification_logs(order_id);
