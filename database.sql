-- =========================================
-- Jomoro Koffee - Database Setup
-- =========================================

-- Auth Service Database
CREATE DATABASE IF NOT EXISTS jomoro_auth;
USE jomoro_auth;

CREATE TABLE IF NOT EXISTS users (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(255) NOT NULL,
  last_name  VARCHAR(255) NOT NULL,
  email      VARCHAR(255) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  role       VARCHAR(25) NOT NULL DEFAULT 'CUSTOMER'
);

-- Insert default admin user
INSERT INTO users (first_name, last_name, email, password, role)
VALUES ('Admin', 'Jomoro', 'admin@jomoro.com', 'admin12345', 'ADMIN')
ON DUPLICATE KEY UPDATE id = id;

-- =========================================

-- Product Service Database
CREATE DATABASE IF NOT EXISTS jomoro_product;
USE jomoro_product;

CREATE TABLE IF NOT EXISTS categories (
  id   INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(255) NOT NULL,
  description VARCHAR(255) NOT NULL,
  price       DOUBLE NOT NULL,
  stock       INT NOT NULL,
  image_url   VARCHAR(255) NULL,
  category_id INT NOT NULL,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- Seed categories
INSERT INTO categories (name) VALUES
  ('Espresso Series'),
  ('Latte Blends'),
  ('Non-Coffee'),
  ('Pastries')
ON DUPLICATE KEY UPDATE id = id;

-- Seed products
INSERT INTO products (name, description, price, stock, image_url, category_id) VALUES
  ('Espresso Shot Classic', 'A strong and bold espresso shot made from premium arabica beans', 25000, 100, NULL, 1),
  ('Double Espresso Ristretto', 'Double shot ristretto with intense concentrated flavor profile', 30000, 80, NULL, 1),
  ('Caffe Latte Grande', 'Smooth espresso blended with steamed milk and light foam topping', 35000, 150, NULL, 2),
  ('Vanilla Latte Sweet', 'Creamy latte with house made vanilla syrup and steamed milk', 38000, 120, NULL, 2),
  ('Matcha Latte Premium', 'Japanese grade matcha powder blended with oat milk and honey', 40000, 90, NULL, 3),
  ('Chocolate Frappe Cool', 'Rich blended chocolate drink with whipped cream and cocoa drizzle', 42000, 75, NULL, 3),
  ('Butter Croissant Fresh', 'Flaky buttery croissant baked fresh every morning in store', 22000, 50, NULL, 4),
  ('Blueberry Muffin Soft', 'Soft and moist muffin loaded with fresh blueberry chunks inside', 25000, 40, NULL, 4)
ON DUPLICATE KEY UPDATE id = id;

-- =========================================

-- Transaction Service Database
CREATE DATABASE IF NOT EXISTS jomoro_transaction;
USE jomoro_transaction;

CREATE TABLE IF NOT EXISTS carts (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL
);

CREATE TABLE IF NOT EXISTS cart_items (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  cart_id    INT NOT NULL,
  product_id INT NOT NULL,
  quantity   INT NOT NULL,
  FOREIGN KEY (cart_id) REFERENCES carts(id)
);

CREATE TABLE IF NOT EXISTS orders (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_details (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  order_id   INT NOT NULL,
  product_id INT NOT NULL,
  price      DOUBLE NOT NULL,
  quantity   INT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id)
);
