# ShopNest — API Documentation

Base URL (Local Dev): `http://localhost:5000` (frontend proxies `/api/*` via `frontend/package.json`).

**Authentication Header:** For protected routes, send:
```http
Authorization: Bearer <jwt_token>
```

> Every endpoint listed below is verified directly against `backend/routes/*.js` and `backend/controllers/*.js`. No endpoints are invented.

---

## 1. Health / Root

### `GET /` (Development Mode Only)
- **Defined in:** `backend/server.js` (when `NODE_ENV !== 'production'`)
- **Auth:** None
- **Response (`200 text/html`):** `ShopNest API is running in Development mode...`
- **Production behavior:** Express serves `frontend/build/index.html` instead.

---

## 2. Authentication & Users (`/api/auth`)

Router: [authRoutes.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/routes/authRoutes.js) | Controller: [authController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/authController.js)

### `POST /api/auth/register`
- **Purpose:** Register a new Buyer account (`role` always defaults to `'user'`).
- **Auth:** None (Public)
- **Request Body (`application/json`):**
  ```json
  {
    "name": "string (required)",
    "email": "string (required, unique)",
    "password": "string (required)"
  }
  ```
- **Query Params:** None
- **Response (`201 Created`):**
  ```json
  {
    "_id": "66...",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "role": "user",
    "token": "<jwt_30d>"
  }
  ```
- **Errors:** `400` (`User already exists` or `Invalid user data`), `500` (server/Mongoose error)
- **DB Operations:** `User.findOne({ email })`, `User.create({ name, email, password })`
- **Side Effects:** Generates a random 6-digit **mock OTP** (not stored) and awaits `sendEmail()` via Gmail SMTP.

### `POST /api/auth/login`
- **Purpose:** Authenticate an existing user and issue a 30-day JWT.
- **Auth:** None (Public)
- **Request Body (`application/json`):**
  ```json
  {
    "email": "string (required)",
    "password": "string (required)"
  }
  ```
- **Response (`200 OK`):** Same JSON payload as `POST /api/auth/register` (`_id`, `name`, `email`, `role`, `token`).
- **Errors:** `401` (`Invalid email or password`), `500`
- **DB Operations:** `User.findOne({ email })` + `bcrypt.compare`

### `GET /api/auth/users`
- **Purpose:** Retrieve all registered users (without password hashes).
- **Auth:** Required (`protect`, `admin`) — role must be `'admin'`.
- **Response (`200 OK`):** Array of `User` objects without `password`.
- **Errors:** `401` (missing/invalid token or non-admin — note: should be `403` for non-admin), `500`
- **DB Operations:** `User.find({}).select('-password')`

---

## 3. Products (`/api/products`)

Router: [productRoutes.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/routes/productRoutes.js) | Controller: [productController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/productController.js)

### `GET /api/products`
- **Purpose:** Return all products in the catalog.
- **Auth:** None (Public)
- **Query Params:** **None supported** (no search, category, sort, or pagination).
- **Response (`200 OK`):** Array of `Product` documents.
- **DB Operations:** `Product.find({})`

### `GET /api/products/:id`
- **Purpose:** Fetch a single product by MongoDB ObjectId.
- **Auth:** None (Public)
- **Response (`200 OK`):** Single `Product` document.
- **Errors:** `404` (`Product not found`), `500` (including invalid ObjectId `CastError` — should be `400`).
- **DB Operations:** `Product.findById(req.params.id)`

### `POST /api/products`
- **Purpose:** Create a new product and upload its image to Cloudinary.
- **Auth:** Required (`protect`, `admin`)
- **Middleware:** `upload.single('image')` (Multer saving temp file to `uploads/` — no size/MIME filter, never deleted).
- **Request Body (`multipart/form-data`):**
  - `name` (text, required)
  - `description` (text, required)
  - `price` (text/number, required)
  - `category` (text, required)
  - `stock` (text/number, required)
  - `image` (file, effectively required because `Product.imageUrl` is `required: true`)
- **Response (`201 Created`):** Created `Product` document.
- **Errors:** `401`, `500` (missing image causes Mongoose validation error `500`, Cloudinary error `500`).
- **DB / External Operations:** `cloudinary.uploader.upload(req.file.path)`, `product.save()`

### `PUT /api/products/:id`
- **Purpose:** Update an existing product and optionally replace its image.
- **Auth:** Required (`protect`, `admin`)
- **Middleware:** `upload.single('image')`
- **Request Body (`multipart/form-data` or `application/json`):** Any subset of `name`, `description`, `price`, `category`, `stock`, plus optional `image` file.
  - **Bug:** Uses `||` fallback (`product.stock = stock || product.stock`), so numeric `0` sent via JSON cannot overwrite a non-zero value.
- **Response (`200 OK`):** Updated `Product` document.
- **Errors:** `401`, `404` (`Product not found`), `500`
- **DB / External Operations:** `Product.findById()`, optional `cloudinary.uploader.upload()`, `product.save()`

### `DELETE /api/products/:id`
- **Purpose:** Delete a product from MongoDB.
- **Auth:** Required (`protect`, `admin`)
- **Response (`200 OK`):** `{ "message": "Product removed" }`
- **Errors:** `401`, `404` (`Product not found`), `500`
- **DB Operations:** `Product.findById()`, `product.deleteOne()` (does **not** delete Cloudinary asset).

---

## 4. Orders (`/api/orders`)

Router: [orderRoutes.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/routes/orderRoutes.js) | Controller: [orderController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/orderController.js)

### `POST /api/orders`
- **Purpose:** Save a placed order and email confirmation to the buyer.
- **Auth:** Required (`protect` — any logged-in user)
- **Request Body (`application/json`):**
  ```json
  {
    "items": [
      { "productId": "<ObjectId>", "qty": 1, "price": 299.99 }
    ],
    "totalAmount": 299.99,
    "address": {
      "fullName": "Jane Doe",
      "street": "123 Main St",
      "city": "Mumbai",
      "postalCode": "400001",
      "country": "India"
    },
    "paymentId": "pay_123456789"
  }
  ```
- **Response (`201 Created`):** Created `Order` document.
- **Errors:** `400` (`No order items` — only if `items` is an empty array `[]`), `401`, `500`
- **DB Operations:** `order.save()` (**does NOT decrement `Product.stock`, does NOT verify `price`, `totalAmount`, or `paymentId`**).
- **Side Effects:** Awaits `sendEmail()` (bug: formats currency with `$` instead of `₹`).

### `GET /api/orders/myorders`
- **Purpose:** Return all orders belonging to the logged-in user.
- **Auth:** Required (`protect`)
- **Response (`200 OK`):** Array of `Order` documents (`items.productId` is NOT populated).
- **DB Operations:** `Order.find({ userId: req.user._id })`

### `GET /api/orders`
- **Purpose:** Return all orders across the platform for admin view.
- **Auth:** Required (`protect`, `admin`)
- **Response (`200 OK`):** Array of `Order` documents with `userId` populated as `{ _id, name }`.
- **DB Operations:** `Order.find({}).populate('userId', 'id name')`

### `PUT /api/orders/:id/status`
- **Purpose:** Update an order's fulfillment status.
- **Auth:** Required (`protect`, `admin`)
- **Request Body (`application/json`):**
  ```json
  { "status": "Pending" | "Shipped" | "Delivered" }
  ```
  - **Note:** Case-sensitive! `ShopNest_Postman_Collection.json` sends `"shipped"` (lowercase), which fails Mongoose validation with `500`.
- **Response (`200 OK`):** Updated `Order` document.
- **Errors:** `401`, `404` (`Order not found`), `500`
- **DB Operations:** `Order.findById()`, `order.save()` (does NOT email user about status change).

---

## 5. Payments (`/api/payment`)

Router: [paymentRoutes.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/routes/paymentRoutes.js) | Controller: [paymentController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/paymentController.js)

### `POST /api/payment/order`
- **Purpose:** Create a Razorpay order ID before opening the checkout modal.
- **Auth:** **NONE (Security Vulnerability — unprotected!)**
- **Request Body (`application/json`):**
  ```json
  { "amount": 299.99 }
  ```
  (Converted to paise via `req.body.amount * 100` — **bug: not rounded with `Math.round()`**; currency hardcoded `"INR"`.)
- **Response (`200 OK`):** Raw Razorpay Order object (`id`, `entity`, `amount`, `currency`, `status`, etc.).
- **Errors:** `500` (sends raw `error` object — leaks internal details).
- **DB Operations:** None.

### `POST /api/payment/verify`
- **Purpose:** Verify Razorpay payment signature using HMAC-SHA256.
- **Auth:** **NONE (Security Vulnerability — unprotected!)**
- **Request Body (`application/json`):**
  ```json
  {
    "razorpay_order_id": "order_...",
    "razorpay_payment_id": "pay_...",
    "razorpay_signature": "hex_hmac_sha256"
  }
  ```
- **Response (`200 OK`):** `{ "message": "Payment verified successfully" }`
- **Errors:** `400` (`Invalid signature sent!`), `500` (raw error object)
- **DB Operations:** **None** (does not record or mark any order as paid).

---

## 6. Analytics (`/api/analytics`)

Router: [analyticsRoutes.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/routes/analyticsRoutes.js) | Controller: [analyticsController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/analyticsController.js)

### `GET /api/analytics`
- **Purpose:** Return 4 platform KPIs for the Admin Dashboard.
- **Auth:** Required (`protect`, `admin`)
- **Response (`200 OK`):**
  ```json
  {
    "totalOrders": 12,
    "totalProducts": 4,
    "totalUsers": 7,
    "totalRevenue": 3450.95
  }
  ```
- **DB Operations:** `Order.countDocuments({})`, `Product.countDocuments({})`, `User.countDocuments({ role: 'user' })`, `Order.find({})` + JS `.reduce()` (not MongoDB `$sum` aggregation).

---

## 7. Modules With Zero API Endpoints
The following modules have **no** backend endpoints:
- Reviews (`Review.js` model exists, orphaned)
- Categories / Brands
- Coupons / Discounts
- Wishlist / Saved Addresses / Server-side Cart
- User Profile Update / Password Reset / OTP Verification
- Order Cancellation / Returns / Refunds / Razorpay Webhooks
- Seller / Vendor / Commission / Payout APIs
- Super Admin / RBAC / Settings / Audit Logs
