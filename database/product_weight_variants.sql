-- PaperTest product weight variants (MySQL/MariaDB)
-- Safe to run repeatedly on supported MariaDB versions.
-- Back up the papertest database before running schema changes.

CREATE TABLE IF NOT EXISTS product_variants (
    id INT(11) NOT NULL AUTO_INCREMENT,
    product_id INT(11) NOT NULL,
    weight VARCHAR(50) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    discount_price DECIMAL(10,2) DEFAULT NULL,
    stock_quantity INT(11) DEFAULT 0,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY unique_product_weight (product_id, weight),
    CONSTRAINT fk_variant_product
        FOREIGN KEY (product_id)
        REFERENCES products(id)
        ON DELETE CASCADE
);

-- The order_items columns are nullable so old order records continue to work.
ALTER TABLE order_items
    ADD COLUMN IF NOT EXISTS variant_id INT(11) NULL AFTER product_id,
    ADD COLUMN IF NOT EXISTS weight VARCHAR(50) NULL AFTER variant_id;

CREATE INDEX IF NOT EXISTS idx_order_items_variant_id
    ON order_items (variant_id);
