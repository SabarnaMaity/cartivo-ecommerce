# ShopNest — Complete Register of Bugs, Security Issues & Missing Features

Every item below was verified directly in the actual repository source code.

---

## 1. Critical Bugs & Security Vulnerabilities

| ID | Category | File & Location | Issue Description | Impact |
| :--- | :--- | :--- | :--- | :--- |
| C1 | Security | [orderController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/orderController.js#L6-L17) | Trusts client-supplied `items[].price` and `totalAmount` from `req.body` | Buyer can forge orders for `₹0.01` or negative amounts |
| C2 | Security | [orderController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/orderController.js#L6-L17) | Accepts arbitrary/fake `paymentId` without verifying payment status or uniqueness | Any logged-in user can place fake paid orders |
| C3 | Security | [paymentRoutes.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/routes/paymentRoutes.js#L6-L7) | `POST /api/payment/order` and `POST /api/payment/verify` have NO `protect` middleware | Anonymous callers can create Razorpay orders |
| C4 | Bug / Security | [Checkout.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/Checkout.jsx#L39) | Hardcoded `key: 'rzp_test_dummykey123'` in Razorpay options | Real Razorpay test/live mode fails key mismatch |
| C5 | Security | [Checkout.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/Checkout.jsx#L30-L35) | Student Bypass Mode creates real DB orders when `/api/payment/order` fails | Free orders can be placed if payment API errors |

---

## 2. High-Severity Bugs & Issues

| ID | Category | File & Location | Issue Description |
| :--- | :--- | :--- | :--- |
| H1 | Data Integrity | [orderController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/orderController.js#L4-L39) | `Product.stock` is **never checked or decremented** when orders are placed |
| H2 | Security | [ShopNest_Postman_Collection.json](file:///d:/Full%20stack/shopnest-ecommerce/ShopNest_Postman_Collection.json) | Static Bearer JWT tokens (and a personal local path) are committed inside the repo |
| H3 | Bug / Security | [authMiddleware.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/middleware/authMiddleware.js#L10-L11) | Does not check if `req.user` is `null` (e.g., deleted user or re-seeded DB with old JWT) |
| H4 | Security / Leak | [productRoutes.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/routes/productRoutes.js#L6), [productController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/productController.js#L31-L58) | Multer has no size limit or MIME filter, and temp files in `backend/uploads/` are never deleted |
| H5 | Bug | [paymentController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/paymentController.js#L13) | `req.body.amount * 100` is not rounded (`Math.round()`), risking floating-point errors in Razorpay |
| H6 | Payment Flow | [paymentController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/paymentController.js#L25-L41), [Checkout.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/Checkout.jsx#L46-L75) | Orders are only created *after* client calls `/verify` + `/orders` — network drop after payment charges buyer with NO order record |
| H7 | Security | [AuthContext.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/context/AuthContext.jsx) | Non-revocable 30-day JWT stored in `localStorage` (exposed to XSS; no refresh token) |
| H8 | Security | [server.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/server.js) | Missing `helmet`, `express-rate-limit`, centralized error handler, and request validation |

---

## 3. Medium-Severity Bugs & Discrepancies

| ID | File & Location | Issue Description |
| :--- | :--- | :--- |
| M1 | [orderController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/orderController.js#L24) | Email prints `$${totalAmount.toFixed(2)}` (USD) while UI & Razorpay use `₹` / `INR` |
| M2 | [authController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/authController.js#L23-L39) | Mock 6-digit OTP uses `Math.random()`, is never stored or verified, and user gets JWT immediately |
| M3 | [AdminProducts.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/admin/AdminProducts.jsx), [EditProduct.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/admin/EditProduct.jsx), [AdminOrders.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/admin/AdminOrders.jsx), [AdminUsers.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/admin/AdminUsers.jsx) | Missing frontend admin/auth guards — crash accessing `user.token` when logged out |
| M4 | [AddProduct.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/admin/AddProduct.jsx#L15-L18) | Calls `navigate('/')` synchronously during render instead of inside `useEffect` |
| M5 | [AdminDashboard.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/admin/AdminDashboard.jsx#L24-L26) | On `401`, navigates to `/login` without calling `logout()` (leaves stale token) |
| M6 | [productController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/productController.js#L50-L54) | `updateProduct` uses `||` fallback, failing silently if numeric `0` is passed via JSON |
| M7 | [productController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/productController.js#L29-L38) | Missing image on `POST /api/products` returns `500` instead of `400`; deleting/updating product doesn't delete old Cloudinary image |
| M8 | [orderController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/orderController.js#L7) | Empty-cart check `if (items && items.length === 0)` skips when `items` is missing/undefined |
| M9 | [Checkout.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/Checkout.jsx) | No empty-cart check before submitting checkout form |
| M10 | [ProductDetail.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/ProductDetail.jsx#L16-L18) | Does not check `res.ok` — error JSON sets truthy `product` and crashes on `product.price.toFixed(2)` |
| M11 | [Home.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/Home.jsx#L12-L13), [Shop.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/Shop.jsx#L14) | No `Array.isArray(data)` check — error response crashes `.slice()` / `.filter()` |
| M12 | [paymentController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/paymentController.js#L21,L33,L39) | Raw error sent with `res.status(500).send(error)`; HMAC compared with `===` instead of `crypto.timingSafeEqual` |
| M13 | [adminMiddleware.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/middleware/adminMiddleware.js#L5) | Returns `401` instead of `403` for authenticated non-admin users |
| M14 | [authController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/authController.js#L28-L33), [orderController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/orderController.js#L20-L27) | Unescaped user fields interpolated into HTML email bodies (HTML injection risk) |
| M15 | [README.md](file:///d:/Full%20stack/shopnest-ecommerce/README.md) | References nonexistent `npm run render-build`; misuses `npm run build` for local install; omits Cloudinary/Gmail/FRONTEND_URL from `.env` block |
| M16 | [frontend/README.md](file:///d:/Full%20stack/shopnest-ecommerce/frontend/README.md) | Wrong README — leftover React + Vite template on a Create React App project |
| M17 | [ShopNest_Postman_Collection.json](file:///d:/Full%20stack/shopnest-ecommerce/ShopNest_Postman_Collection.json) | Sends lowercase `"status": "shipped"` which violates Mongoose enum `['Pending','Shipped','Delivered']` |
| M18 | [seed.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/seed.js#L14-L15) | Deletes `User` & `Product` without clearing `Order` / `Review`, leaving orphaned references |

---

## 4. Low-Severity Bugs & Code Quality Issues

| ID | File & Location | Issue Description |
| :--- | :--- | :--- |
| L1 | [cartSlice.js](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/redux/cartSlice.js#L14-L18) | `addToCart` overwrites existing cart item with `payload` (`qty: 1`) instead of incrementing quantity |
| L2 | [AuthContext.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/context/AuthContext.jsx#L7), [cartSlice.js](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/redux/cartSlice.js#L4) | `JSON.parse` on `localStorage` lacks `try/catch` |
| L3 | [server.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/server.js#L14) | `origin` array includes `undefined` when `FRONTEND_URL` is unset |
| L4 | [productController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/productController.js#L15-L24) | Invalid MongoDB ObjectId returns `500` instead of `400` |
| L5 | [sendEmail.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/utils/sendEmail.js#L5) | Creates a new Nodemailer transporter per email call; awaited synchronously on signup & order creation |
| L6 | [Profile.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/Profile.jsx#L39) | Missing `logout` in `useEffect` deps; hides order items, address, and `paymentId` |
| L7 | [AdminOrders.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/admin/AdminOrders.jsx) | Hides order items, shipping address, and `paymentId` |
| L8 | [App.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/App.jsx) | No catch-all 404 `<Route path="*" />` |
| L9 | [ProductDetail.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/ProductDetail.jsx) | "Add to Shopping Cart" remains enabled even when `stock === 0`; ratings/numReviews never rendered |
| L10 | [Review.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/models/Review.js) | Orphaned Mongoose schema — never imported anywhere |
| L11 | [Order.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/models/Order.js) | No `min: 0`/`min: 1` validation; no order status transition validation; no snapshot of item `name`/`imageUrl` |
| L12 | [Product.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/models/Product.js) | No `min: 0` validation on `price` or `stock` |

---

## 5. Entirely Missing Features (Verified Not Found)

- **Multi-vendor / Seller system:** roles, registration, approval, seller dashboard, store profiles, commissions, payouts.
- **Super Admin / RBAC:** admin account CRUD, permission matrix, audit logs, platform config UI.
- **Buyer features:** real OTP verification, profile editing, password reset, saved addresses, server-side cart, wishlist, coupons/discounts, tax & shipping fees, Cash on Delivery, order cancellation, return requests, refunds, reviews/ratings API & UI, wallet, loyalty points, invoices, in-app notifications.
- **Catalog features:** Category/Brand collections & CRUD, backend search/filter/sort/pagination, product variants/SKU, multiple images per product, product approval workflow.
- **Admin features:** user edit/ban/delete, payment log monitoring, refund processing, coupon/banner management, charts/date-range analytics, CSV exports, review moderation.
- **Engineering quality:** automated tests (unit/integration/E2E — `backend/package.json` test script exits with error), request logging, CI/CD config, TypeScript, Dockerfile.
