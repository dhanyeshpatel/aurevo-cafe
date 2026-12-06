-- =====================================================================
-- AUREVO CAFE - Non-Destructive Coffee Origins, Varieties & Bean SKUs
-- Preserves all existing IDs, prices, stock, orders, and menu items.
-- =====================================================================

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

ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS origin_id BIGINT REFERENCES coffee_origins(id);
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS growing_region VARCHAR(120);
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS species VARCHAR(60);
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS variety VARCHAR(160);
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS processing_method VARCHAR(120);
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS pack_weight_grams INTEGER;
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS grind_options VARCHAR(240);
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS supplier_name VARCHAR(180);
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS estate_name VARCHAR(180);
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS certifications VARCHAR(180);
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS harvest_date VARCHAR(80);

CREATE INDEX IF NOT EXISTS idx_origins_country ON coffee_origins(macro_region, country);
CREATE INDEX IF NOT EXISTS idx_menu_origin_id ON menu_items(origin_id);
