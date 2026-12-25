# ShopNest — Authentication & Security Audit

## 1. How Authentication Works

ShopNest uses **stateless JWT (JSON Web Token) authentication** stored in the browser's `localStorage`.

### 1.1 Password Hashing (`backend/controllers/authController.js`, `backend/seed.js`)
- Uses `bcryptjs` (`^3.0.3`):
  ```js
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);
  ```
- Verification during login: `await bcrypt.compare(password, user.password)`.
- Password is excluded from `GET /api/auth/users` and `protect` middleware via `.select('-password')`.

### 1.2 JWT Generation & Tokens
- `generateToken(id)` signs `{ id }` with `process.env.JWT_SECRET` and `{ expiresIn: '30d' }`.
- **Access Token only.** There is **NO** refresh token, **NO** token rotation, **NO** revocation/blacklist, and **NO** `HttpOnly` cookie storage.
- Token is returned in the JSON body of `/register` and `/login` and saved by `AuthContext.jsx` in `localStorage.setItem('userInfo', JSON.stringify(userData))`.

### 1.3 Mock Email OTP on Registration
- On `POST /api/auth/register`, `authController.js` generates:
  ```js
  const otp = Math.floor(100000 + Math.random() * 900000);
  ```
- It sends this OTP via Nodemailer (`utils/sendEmail.js`), **but does NOT store it, does NOT expire it, has NO verify endpoint, and immediately issues a valid 30-day JWT**.

### 1.4 Middleware & Authorization (`backend/middleware/`)

**`protect` (`authMiddleware.js`):**
1. Checks `req.headers.authorization?.startsWith('Bearer')`.
2. Extracts token after `'Bearer '` and runs `jwt.verify(token, process.env.JWT_SECRET)`.
3. Queries `User.findById(decoded.id).select('-password')` and assigns `req.user`.
4. Calls `next()`.
5. Returns `401` if verification fails or no token header is provided.

**`admin` (`adminMiddleware.js`):**
1. Checks `if (req.user && req.user.role === 'admin')`.
2. Returns **`401`** (instead of standard `403 Forbidden`) otherwise.

### 1.5 Route Protection Matrix

| Endpoint | Middleware | Public / Buyer / Admin |
| :--- | :--- | :--- |
| `POST /api/auth/register` | None | Public |
| `POST /api/auth/login` | None | Public |
| `GET /api/auth/users` | `protect`, `admin` | Admin |
| `GET /api/products` | None | Public |
| `GET /api/products/:id` | None | Public |
| `POST /api/products` | `protect`, `admin`, `upload.single('image')` | Admin |
| `PUT /api/products/:id` | `protect`, `admin`, `upload.single('image')` | Admin |
| `DELETE /api/products/:id` | `protect`, `admin` | Admin |
| `POST /api/orders` | `protect` | Any logged-in user |
| `GET /api/orders/myorders` | `protect` | Any logged-in user |
| `GET /api/orders` | `protect`, `admin` | Admin |
| `PUT /api/orders/:id/status` | `protect`, `admin` | Admin |
| `POST /api/payment/order` | **None** | **Public (UNPROTECTED)** |
| `POST /api/payment/verify` | **None** | **Public (UNPROTECTED)** |
| `GET /api/analytics` | `protect`, `admin` | Admin |

### 1.6 Frontend Route Protection
- No `<ProtectedRoute>` / `<AdminRoute>` wrapper component exists.
- `AdminDashboard.jsx` redirects inside `useEffect` if `!user || user.role !== 'admin'`.
- `AddProduct.jsx` calls `navigate('/')` directly during render (React anti-pattern).
- `AdminProducts.jsx`, `EditProduct.jsx`, `AdminOrders.jsx`, and `AdminUsers.jsx` have **NO** frontend redirect check at all and can crash reading `user.token` when logged out. (Backend still blocks unauthorized API requests.)

---

## 2. Security Vulnerabilities & Missing Protections

### Critical Severity
1. **Client-Side Price & Total Manipulation (`orderController.js:6-17`):**
   `POST /api/orders` accepts `items[].price` and `totalAmount` directly from `req.body` without re-fetching `Product.price` from MongoDB. Any buyer can forge an order for `₹0.01` or negative values.
2. **Unverified / Fake `paymentId` Accepted on Order Creation (`orderController.js:6-17`):**
   `POST /api/orders` saves whatever `paymentId` string the client sends without verifying it against Razorpay or checking uniqueness. Any buyer can call `POST /api/orders` with `"paymentId": "fake_123"` and get a confirmed order.
3. **Unauthenticated Payment Endpoints (`paymentRoutes.js:6-7`):**
   `POST /api/payment/order` and `POST /api/payment/verify` have no `protect` middleware, allowing anonymous callers to generate Razorpay orders against the merchant account.
4. **Student Bypass Mode Shipped in Frontend (`Checkout.jsx:30-35, 92-109`):**
   If `/api/payment/order` fails, the UI offers a `window.confirm` button to bypass payment completely and create a real order with `paymentId: 'bypass_txn_' + Date.now()`.
5. **Hardcoded Dummy Razorpay Key (`Checkout.jsx:39`):**
   `key: 'rzp_test_dummykey123'` is hardcoded in frontend source instead of coming from config.

### High Severity
6. **Hardcoded JWT Tokens Committed in `ShopNest_Postman_Collection.json`:**
   Multiple static Bearer JWT strings (values intentionally omitted here) are committed inside the Postman collection JSON file, along with a local Windows file path. Even if expired, committing tokens is bad practice and exposes user/admin ObjectIds and `iat`/`exp` metadata.
7. **Null `req.user` Bypass Risk (`authMiddleware.js:10-11`):**
   If a user is deleted (or DB is re-seeded!) while their 30-day JWT is still valid, `User.findById(decoded.id)` returns `null`, yet `next()` is still called! Subsequent controllers throw `TypeError: Cannot read properties of null (reading '_id')`.
8. **Unvalidated File Uploads & Temp File Disk Leak (`productRoutes.js:6`, `productController.js:31-32`):**
   `multer({ dest: 'uploads/' })` enforces **no** `limits.fileSize` and **no** `fileFilter` (allows arbitrary executable/script uploads). Uploaded temp files in `backend/uploads/` are never removed via `fs.unlink`.
9. **XSS Token Exposure (`AuthContext.jsx`):**
   Storing a non-revocable 30-day JWT in `localStorage` means any XSS vulnerability allows permanent account takeover until expiry.
10. **Stock Integrity / Race Condition:**
    No stock validation or atomic `$inc` decrement on order placement allows overselling and negative effective stock.

### Medium Severity
11. **Missing HTTP Security Headers & Rate Limiting:** No `helmet`, no `express-rate-limit` (brute-force login/register allowed), no CSRF protection, no request logging/audit trail.
12. **Weak / Missing Input Validation:** No schema validation library (`zod`, `joi`, `express-validator`). `registerUser` does not validate email format, lowercase/trim email, or enforce password strength. `Product` schema allows negative `price` and `stock`.
13. **HTML Injection in Emails (`authController.js:28-33`, `orderController.js:20-27`):** `name`, `address.street`, and `address.city` are interpolated unescaped into HTML email bodies.
14. **Raw Error Exposure (`paymentController.js:21, 39`):** `res.status(500).send(error)` returns raw internal/Razorpay SDK errors to the client.
15. **Timing-Unsafe Signature Comparison (`paymentController.js:33`):** Uses `===` instead of `crypto.timingSafeEqual` for HMAC comparison.
16. **CORS Array Contains `undefined` (`server.js:14`):** If `FRONTEND_URL` is unset, `origin` array includes `undefined`.
17. **Incorrect HTTP Status Code (`adminMiddleware.js:5`):** Returns `401 Unauthorized` instead of `403 Forbidden` for authenticated non-admin users.
18. **Weak `Math.random()` OTP (`authController.js:24`):** Non-cryptographic PRNG used instead of `crypto.randomInt`.

### Low Severity
19. **No Password Reset / Account Lockout / Email Change Verification.**
20. **No `JSON.parse` Error Handling (`AuthContext.jsx:7`, `cartSlice.js:4`):** Corrupted `localStorage` crashes the app on load.
21. **Unprotected Error Messages:** `addOrderItems` and `productController` return raw Mongoose `error.message` directly to clients.
22. **No Environment Secret Check on Startup:** Server starts even if `JWT_SECRET` or `MONGO_URI` is missing (`connectDB` fails only when connecting; `JWT_SECRET` fails at first login/register).

---

## 3. Recommended Hardening Checklist (For Future Work — Not Yet Modified)

- Move price/total calculation strictly server-side from MongoDB `Product` docs.
- Add `protect` to `/api/payment/*`, verify Razorpay payment status/amount server-side, and link `razorpay_order_id` to a pending `Order` record inside MongoDB.
- Remove Student Bypass Mode before any real deployment.
- Add `helmet`, `express-rate-limit`, `zod`/`joi` validation, Multer MIME+size limits, and `fs.unlink` cleanup.
- Return `401` if `!req.user` in `authMiddleware.js` and `403` in `adminMiddleware.js`.
- Remove hardcoded JWT tokens from `ShopNest_Postman_Collection.json` and rotate `JWT_SECRET`.
- Use `crypto.timingSafeEqual` in `verifyPayment` and `crypto.randomInt` for real stored/expiring OTPs.
- Switch to short-lived access tokens + `HttpOnly` `SameSite` refresh cookies.
