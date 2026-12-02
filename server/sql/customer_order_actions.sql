-- Peper Taste customer order actions
-- Run this once in the papertest database.
-- This table lets customers hide completed/cancelled orders from their own
-- order history without deleting financial, order-item or stock records.

CREATE TABLE IF NOT EXISTS customer_hidden_orders (
  user_id INT NOT NULL,
  order_id INT NOT NULL,
  hidden_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, order_id),
  INDEX idx_customer_hidden_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
