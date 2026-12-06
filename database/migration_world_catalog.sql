-- =====================================================================
-- AUREVO CAFE - Non-Destructive World Coffee Catalog Migration
-- Preserves all existing IDs, prices, stock, bakery items, and orders.
-- =====================================================================

ALTER TABLE menu_items ALTER COLUMN price_inr DROP NOT NULL;
ALTER TABLE menu_items DROP CONSTRAINT IF EXISTS menu_items_price_inr_check;
ALTER TABLE menu_items ADD CONSTRAINT menu_items_price_inr_check CHECK (price_inr IS NULL OR price_inr > 0);

ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS local_name VARCHAR(160);
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS aliases TEXT;
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS region VARCHAR(80);
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS serving_temp VARCHAR(30) NOT NULL DEFAULT 'Hot';
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS recipe_difference TEXT;
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS image_alt VARCHAR(300);
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS image_source VARCHAR(350);
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS catalog_status VARCHAR(20) NOT NULL DEFAULT 'PUBLISHED';

ALTER TABLE menu_items DROP CONSTRAINT IF EXISTS menu_items_catalog_status_check;
ALTER TABLE menu_items ADD CONSTRAINT menu_items_catalog_status_check CHECK (catalog_status IN ('PUBLISHED', 'DRAFT'));
ALTER TABLE menu_items ALTER COLUMN image_url DROP NOT NULL;

CREATE INDEX IF NOT EXISTS idx_menu_catalog_status ON menu_items(catalog_status, region);
