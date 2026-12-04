
-- ============================================================
-- E-COMMERCE DATABASE: SAMPLE DATA
-- ============================================================

USE ecommerce_db;

START TRANSACTION;


INSERT INTO customers
(customer_id, first_name, last_name, email, password_hash, phone, account_status)
VALUES
(1, 'Alice', 'Johnson', 'alice@example.com', 'sample_hash_alice', '6125550101', 'ACTIVE'),
(2, 'Benjamin', 'Smith', 'benjamin@example.com', 'sample_hash_ben', '6125550102', 'ACTIVE'),
(3, 'Chloe', 'Williams', 'chloe@example.com', 'sample_hash_chloe', '6125550103', 'ACTIVE');


INSERT INTO addresses
(address_id, customer_id, address_type, address_line1, address_line2,
 city, state_province, postal_code, country, is_default)
VALUES
(1, 1, 'HOME', '123 Lake Street', NULL,
 'Minneapolis', 'Minnesota', '55401', 'USA', TRUE),

(2, 1, 'WORK', '500 Washington Avenue', 'Suite 200',
 'Minneapolis', 'Minnesota', '55415', 'USA', FALSE),

(3, 2, 'HOME', '45 Oak Avenue', NULL,
 'St. Cloud', 'Minnesota', '56301', 'USA', TRUE),

(4, 3, 'HOME', '78 Pine Road', 'Apartment 3',
 'Rochester', 'Minnesota', '55901', 'USA', TRUE);



INSERT INTO categories
(category_id, category_name, description)
VALUES
(1, 'Electronics', 'Electronic devices and accessories'),
(2, 'Home and Living', 'Products for everyday home use'),
(3, 'Accessories', 'Useful personal and technology accessories'),
(4, 'Office', 'Products for office and workspace use');



INSERT INTO products
(product_id, product_name, sku, description, price, brand, product_status)
VALUES
(1, 'Laptop', 'ELEC-LAP-001', '15-inch laptop for work and study', 899.99, 'TechPro', 'ACTIVE'),
(2, 'Wireless Mouse', 'ELEC-MOU-001', 'Wireless optical computer mouse', 24.99, 'ClickTech', 'ACTIVE'),
(3, 'Mechanical Keyboard', 'ELEC-KEY-001', 'Mechanical keyboard with backlighting', 59.99, 'KeyMaster', 'ACTIVE'),
(4, 'Computer Monitor', 'ELEC-MON-001', '27-inch Full HD monitor', 229.99, 'ViewMax', 'ACTIVE'),
(5, 'Desk Lamp', 'HOME-LAM-001', 'Adjustable LED desk lamp', 34.99, 'BrightHome', 'ACTIVE'),
(6, 'Water Bottle', 'ACC-BOT-001', 'Reusable stainless steel water bottle', 19.99, 'DailyCarry', 'ACTIVE');



INSERT INTO product_categories
(product_id, category_id)
VALUES
(1, 1),
(2, 1),
(2, 3),
(3, 1),
(3, 4),
(4, 1),
(4, 4),
(5, 2),
(5, 4),
(6, 3);



INSERT INTO inventory
(product_id, quantity_in_stock, quantity_reserved, reorder_level, last_restocked_at)
VALUES
(1, 25, 2, 5, CURRENT_TIMESTAMP),
(2, 100, 5, 15, CURRENT_TIMESTAMP),
(3, 60, 3, 10, CURRENT_TIMESTAMP),
(4, 30, 4, 5, CURRENT_TIMESTAMP),
(5, 45, 1, 8, CURRENT_TIMESTAMP),
(6, 120, 10, 20, CURRENT_TIMESTAMP);



INSERT INTO carts
(cart_id, customer_id, cart_status)
VALUES
(1, 1, 'ACTIVE'),
(2, 2, 'ACTIVE'),
(3, 3, 'ABANDONED');


INSERT INTO cart_items
(cart_item_id, cart_id, product_id, quantity)
VALUES
(1, 1, 5, 1),
(2, 1, 6, 2),
(3, 2, 2, 2),
(4, 2, 3, 1),
(5, 3, 4, 1);



INSERT INTO orders
(
    order_id, customer_id, shipping_address_id, billing_address_id,
    order_number, order_status,
    subtotal, tax_amount, shipping_amount, discount_amount, total_amount,
    customer_notes,
    shipping_full_name, shipping_phone,
    shipping_address_line1, shipping_address_line2,
    shipping_city, shipping_state_province, shipping_postal_code, shipping_country,
    billing_full_name, billing_phone,
    billing_address_line1, billing_address_line2,
    billing_city, billing_state_province, billing_postal_code, billing_country
)
VALUES


(
    1, 1, 1, 1,
    'ORD-2026-0001', 'SHIPPED',
    984.97, 78.80, 0.00, 20.00, 1043.77,
    'Please handle the laptop carefully.',
    'Alice Johnson', '6125550101',
    '123 Lake Street', NULL,
    'Minneapolis', 'Minnesota', '55401', 'USA',
    'Alice Johnson', '6125550101',
    '123 Lake Street', NULL,
    'Minneapolis', 'Minnesota', '55401', 'USA'
),


(
    2, 2, 3, 3,
    'ORD-2026-0002', 'PROCESSING',
    459.98, 36.80, 9.99, 0.00, 506.77,
    'Please deliver during business hours.',
    'Benjamin Smith', '6125550102',
    '45 Oak Avenue', NULL,
    'St. Cloud', 'Minnesota', '56301', 'USA',
    'Benjamin Smith', '6125550102',
    '45 Oak Avenue', NULL,
    'St. Cloud', 'Minnesota', '56301', 'USA'
),


(
    3, 3, 4, 4,
    'ORD-2026-0003', 'PENDING',
    54.98, 4.40, 5.99, 5.00, 60.37,
    'Thank you!',
    'Chloe Williams', '6125550103',
    '78 Pine Road', 'Apartment 3',
    'Rochester', 'Minnesota', '55901', 'USA',
    'Chloe Williams', '6125550103',
    '78 Pine Road', 'Apartment 3',
    'Rochester', 'Minnesota', '55901', 'USA'
);



INSERT INTO order_items
(order_item_id, order_id, product_id, product_name, sku, quantity, unit_price, line_total)
VALUES

(1, 1, 1, 'Laptop', 'ELEC-LAP-001', 1, 899.99, 899.99),
(2, 1, 2, 'Wireless Mouse', 'ELEC-MOU-001', 1, 24.99, 24.99),
(3, 1, 3, 'Mechanical Keyboard', 'ELEC-KEY-001', 1, 59.99, 59.99),


(4, 2, 4, 'Computer Monitor', 'ELEC-MON-001', 2, 229.99, 459.98),


(5, 3, 5, 'Desk Lamp', 'HOME-LAM-001', 1, 34.99, 34.99),
(6, 3, 6, 'Water Bottle', 'ACC-BOT-001', 1, 19.99, 19.99);



INSERT INTO payments
(
    payment_id, order_id, transaction_reference,
    payment_type, payment_method, payment_status,
    amount, currency, paid_at
)
VALUES


(1, 1, 'TXN-100001', 'CHARGE', 'CARD', 'COMPLETED',
 600.00, 'USD', CURRENT_TIMESTAMP),

(2, 1, 'TXN-100002', 'CHARGE', 'GIFT_CARD', 'COMPLETED',
 443.77, 'USD', CURRENT_TIMESTAMP),


(3, 2, 'TXN-100003', 'CHARGE', 'CARD', 'COMPLETED',
 506.77, 'USD', CURRENT_TIMESTAMP),


(4, 3, 'TXN-100004', 'CHARGE', 'CARD', 'PENDING',
 60.37, 'USD', NULL);



INSERT INTO shipments
(
    shipment_id, order_id, tracking_number, carrier,
    shipment_status, shipped_at, estimated_delivery_at, delivered_at
)
VALUES


(1, 1, 'TRACK-100001', 'UPS',
 'IN_TRANSIT', CURRENT_TIMESTAMP,
 DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 3 DAY), NULL),

(2, 1, 'TRACK-100002', 'FedEx',
 'SHIPPED', CURRENT_TIMESTAMP,
 DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 4 DAY), NULL),


(3, 2, NULL, NULL,
 'PENDING', NULL, NULL, NULL);


COMMIT;

