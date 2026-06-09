# Jomoro Koffee - Backend Microservice

Final Project COSC6093 Software Architecture

## Struktur Project

```
jomoro-koffee/
├── auth-service/        (Port 3001)
├── product-service/     (Port 3002)
├── transaction-service/ (Port 3003)
└── database.sql
```

## Prerequisites

- Node.js 22.16.0
- XAMPP (MySQL aktif)
- Visual Studio Code

---

## 1. Setup Database

Buka phpMyAdmin atau MySQL client, lalu jalankan file `database.sql`:

```
mysql -u root -p < database.sql
```

Atau copy-paste isi `database.sql` ke phpMyAdmin Query tab dan klik Go.

---

## 2. Setup Auth Service

```bash
cd auth-service
npm install
npx prisma generate
npm run start
```

Swagger: http://localhost:3001/api

### .env
```
DATABASE_URL="mysql://root:@localhost:3306/jomoro_auth"
JWT_SECRET="jomoro_koffee_secret_key"
```

---

## 3. Setup Product Service

```bash
cd product-service
npm install
npx prisma generate
npm run start
```

Swagger: http://localhost:3002/api

### .env
```
DATABASE_URL="mysql://root:@localhost:3306/jomoro_product"
JWT_SECRET="jomoro_koffee_secret_key"
```

---

## 4. Setup Transaction Service

```bash
cd transaction-service
npm install
npx prisma generate
npm run start
```

Swagger: http://localhost:3003/api

### .env
```
DATABASE_URL="mysql://root:@localhost:3306/jomoro_transaction"
JWT_SECRET="jomoro_koffee_secret_key"
PRODUCT_SERVICE_URL="http://localhost:3002"
AUTH_SERVICE_URL="http://localhost:3001"
```

---

## API Endpoints

### Auth Service (3001)

| Method | Endpoint | Access | Keterangan |
|--------|----------|--------|------------|
| POST | /auth/register | Guest | Registrasi user baru |
| POST | /auth/login | Guest | Login dan dapatkan JWT |
| GET | /auth/profile/:id | Internal | Dipakai oleh Transaction Service |

### Product Service (3002)

| Method | Endpoint | Access | Keterangan |
|--------|----------|--------|------------|
| GET | /products | Guest | List semua produk |
| GET | /products/:id | Guest | Detail produk |
| GET | /categories | Guest | List kategori |
| GET | /categories/:categoryId/products | Guest | Produk per kategori |
| POST | /admin/products | Admin | Tambah produk |
| POST | /admin/products/:id/update | Admin | Update produk |
| POST | /admin/products/:id/reduce | Admin | Kurangi stok |
| POST | /admin/products/:id/delete | Admin | Hapus produk |

### Transaction Service (3003)

| Method | Endpoint | Access | Keterangan |
|--------|----------|--------|------------|
| GET | /profiles | Customer | Lihat profil user |
| GET | /cart | Customer | Lihat isi cart |
| POST | /cart | Customer | Tambah item ke cart |
| POST | /cart/:product_id/update | Customer | Update quantity di cart |
| POST | /cart/:product_id/delete | Customer | Hapus item dari cart |
| POST | /cart/clear | Customer | Kosongkan cart |
| GET | /orders | Customer | List semua order user |
| POST | /orders/:id | Customer | Detail order |
| POST | /orders | Customer | Checkout |

---

## Default Admin Account

```
Email    : admin@jomoro.com
Password : admin12345
Role     : ADMIN
```

---

## Cara Testing dengan Swagger

1. Jalankan ketiga service
2. Buka Swagger salah satu service
3. Untuk endpoint yang perlu auth:
   - Login dulu di Auth Service → salin token
   - Klik tombol **Authorize** di pojok kanan atas Swagger
   - Masukkan token (tanpa "Bearer")
   - Klik Authorize → Close
4. Test endpoint yang diinginkan
