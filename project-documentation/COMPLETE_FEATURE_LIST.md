# Complete Feature Analysis & Status Matrix

Every feature below was verified directly against the backend, frontend, and database source code.

**Status Legend:**
- **Implemented** — Works end-to-end across frontend, backend, and database (with caveats noted).
- **Partially Implemented** — Exists in code, but missing important validation, persistence, or real workflow steps.
- **UI Only** — Text/UI exists without backing API or database logic.
- **Backend Only** — Schema/code exists in backend with no API or frontend exposure.
- **Broken** — Implemented with a bug that prevents it from working as intended.
- **Not Found** — No code exists anywhere in the repository.

---

## A. Guest User (Unauthenticated)

| Feature | Status | Evidence / Notes |
| :--- | :--- | :--- |
| Homepage access | Implemented | `Home.jsx` fetches `GET /api/products` and displays first 4 items (`data.slice(0, 4)`) |
| Product browsing | Implemented | `Shop.jsx` fetches all products from `GET /api/products` |
| Product search | Partially Implemented | `Shop.jsx` filters client-side by `p.name.toLowerCase().includes(search.toLowerCase())` only; no backend query param, no description/category search |
| Category browsing | Not Found | No category filter UI, page, or API endpoint; category is only shown in `ProductDetail.jsx` breadcrumb and `AdminProducts.jsx` table |
| Product filtering and sorting | Not Found | No price filter, rating filter, or sort dropdown |
| Product details | Implemented | `ProductDetail.jsx` fetches `GET /api/products/:id` (note: does not display ratings/reviews or check `res.ok`) |
| Registration | Implemented | `Register.jsx` -> `POST /api/auth/register` -> logs in immediately |
| Login | Implemented | `Login.jsx` -> `POST /api/auth/login` -> stores user + JWT in `localStorage` |
| Wishlist availability | Not Found | No wishlist UI, Redux state, API, or DB model |
| Cart availability | Implemented | Redux `cartSlice.js` + `localStorage` works for guests without logging in |

---

## B. Buyer / Customer (`role: 'user'`)

| Feature | Status | Evidence / Notes |
| :--- | :--- | :--- |
| Registration and login | Implemented | `Register.jsx`, `Login.jsx`, `authController.js`, `AuthContext.jsx` |
| Email/OTP verification | Partially Implemented | `registerUser` generates a random 6-digit OTP and emails it via `sendEmail`, **but never stores it in DB, never verifies it, and immediately grants a JWT** |
| Profile management | Partially Implemented | `Profile.jsx` displays `name`, `email`, and `role` from `localStorage`. **No edit profile, password change, or profile fetch API** |
| Address management | Not Found | No saved addresses in `User` model or profile page; shipping address is typed fresh on every `Checkout.jsx` submission |
| Product browsing | Implemented | Same as Guest (`Home.jsx`, `Shop.jsx`, `ProductDetail.jsx`) |
| Search and filters | Partially Implemented | Client-side name search only in `Shop.jsx`; no filters or sorting |
| Shopping cart | Implemented | `cartSlice.js` + `Cart.jsx` (client-side only; NOT persisted in MongoDB) |
| Wishlist | Not Found | No code found |
| Add/remove/update cart items | Partially Implemented | `Cart.jsx` supports `+`/`-` qty and Remove. Bug: clicking "Add to Shopping Cart" again on `ProductDetail.jsx` **overwrites** item with `qty: 1` instead of incrementing. No stock limit enforcement |
| Coupon and discount application | Not Found | No coupon model, UI, or discount logic |
| Checkout | Partially Implemented | `Checkout.jsx` collects shipping address and triggers Razorpay or bypass mode. Missing empty-cart guard and stock verification |
| Shipping selection | Not Found | No shipping method/tier selection or shipping fee calculation |
| Tax calculation | Not Found | `totalPrice` is strictly sum of `item.price * item.qty` |
| Payment methods | Partially Implemented | Razorpay online payment + Student Bypass Mode fallback; **no COD, UPI selector, cards saved, or wallet** |
| Order placement | Implemented (Insecure) | `POST /api/orders` creates `Order` in MongoDB and sends email, **but trusts client-supplied `items`, `price`, `totalAmount`, and `paymentId`, and does not decrement stock** |
| Order history | Partially Implemented | `Profile.jsx` -> `GET /api/orders/myorders`. Displays only ID, date, total, and status — **not items, address, or paymentId** |
| Order tracking | Partially Implemented | Shows current status badge (`Pending`, `Shipped`, `Delivered`); no tracking number, timeline, or courier integration |
| Order cancellation | Not Found | No cancel endpoint or button |
| Return requests | UI Only | `ReturnPolicy.jsx` describes a 30-day return & 5–7 day Razorpay refund policy, **but zero code implements returns** |
| Refund tracking | Not Found | No refund model, API, or Razorpay refund call |
| Product reviews and ratings | Backend Only (Orphaned) | `backend/models/Review.js` exists and `Product` has `ratings`/`numReviews`, **but no controller, route, or UI reads or writes reviews** |
| Notifications | Partially Implemented | Transactional emails sent on registration (mock OTP) and order creation (`sendEmail.js`). No in-app notification center and no email on status updates |
| Wallet | Not Found | No wallet balance, model, or transaction history |
| Loyalty points | Not Found | No loyalty system |
| Invoice generation | Not Found | No PDF/HTML invoice download or view |

---

## C. Seller / Vendor

| Feature | Status | Evidence / Notes |
| :--- | :--- | :--- |
| Seller registration | Not Found | `User.role` enum only allows `['user', 'admin']` |
| Seller verification and approval | Not Found | No seller entity or approval workflow |
| Seller dashboard | Not Found | No seller UI or routes |
| Store profile management | Not Found | No store/vendor model |
| Product creation | Not Found | Only `admin` can create products |
| Product editing and deletion | Not Found | Only `admin` can edit/delete products |
| Product images | Not Found | No seller ownership |
| Product categories | Not Found | Not linked to sellers |
| Product variants | Not Found | No variant/size/color schema |
| SKU management | Not Found | No SKU field on `Product` |
| Inventory and stock management | Not Found | No seller inventory |
| Pricing and discounts | Not Found | No seller pricing or sale price |
| Product approval | Not Found | No approval status on `Product` |
| Order management | Not Found | No seller-scoped orders |
| Order processing | Not Found | No seller fulfillment |
| Shipping management | Not Found | No seller shipping |
| Returns and refunds | Not Found | No return/refund workflow |
| Seller earnings | Not Found | No earnings ledger |
| Commission calculation | Not Found | No commission config or math |
| Payout management | Not Found | No payout requests or transfers |
| Sales reports | Not Found | No seller reports |
| Analytics | Not Found | No seller analytics |
| Customer reviews | Not Found | No review endpoints/UI |
| Seller notifications | Not Found | No seller notifications |

---

## D. Admin (`role: 'admin'`)

| Feature | Status | Evidence / Notes |
| :--- | :--- | :--- |
| Admin dashboard | Implemented | `AdminDashboard.jsx` -> `GET /api/analytics` (4 KPI cards + 4 navigation buttons) |
| User management | Partially Implemented | `AdminUsers.jsx` -> `GET /api/auth/users` is **read-only**. Cannot edit, ban, delete, or change user roles |
| Buyer management | Partially Implemented | Listed alongside admins in `AdminUsers.jsx`; `totalUsers` in analytics counts `{ role: 'user' }` only |
| Seller management | Not Found | No sellers exist |
| Seller approval/rejection | Not Found | No sellers exist |
| Product management | Implemented | `AdminProducts.jsx`, `AddProduct.jsx`, `EditProduct.jsx` -> `POST/PUT/DELETE /api/products` |
| Product approval/rejection | Not Found | All created products are immediately live |
| Category management | Not Found | `category` is a free-text `String` on `Product`; no `Category` collection or CRUD |
| Brand management | Not Found | No `brand` field or `Brand` model |
| Order management | Partially Implemented | `AdminOrders.jsx` -> `GET /api/orders` + `PUT /api/orders/:id/status` (`Pending`, `Shipped`, `Delivered`). Cannot inspect order items, shipping address, or `paymentId` in UI |
| Payment monitoring | Not Found | `paymentId` is stored on `Order` (optional) but not displayed in `AdminOrders.jsx` and no payment log table exists |
| Refund management | Not Found | No refund API or UI |
| Coupon management | Not Found | No coupon model, API, or UI |
| Banner management | Not Found | Hero banner in `Home.jsx` is hardcoded text/CSS |
| Commission settings | Not Found | Single-vendor app; no commission logic |
| Reports and analytics | Partially Implemented | `GET /api/analytics` returns 4 lifetime totals (`totalOrders`, `totalProducts`, `totalUsers`, `totalRevenue`). No charts, date ranges, or CSV export |
| Reviews moderation | Not Found | No review API/UI |
| Notifications | Not Found | No admin alerts on new orders |
| Website configuration | Not Found | No settings collection or UI |

---

## E. Super Admin

Is Super Admin a separate role or another Admin permission level?
**Neither.** There is **only one** privileged role string in the entire codebase: `'admin'` (`backend/models/User.js`).

| Feature | Status | Evidence / Notes |
| :--- | :--- | :--- |
| Super Admin dashboard | Not Found | No route, role, or page |
| Admin account management | Not Found | Only `seed.js` creates an admin account; no UI/API to promote/demote/delete admins |
| Role and permission management | Not Found | Hardcoded `'user'` / `'admin'` enum |
| RBAC | Not Found | Only binary `adminMiddleware.js` check (`req.user.role === 'admin'`) |
| System-wide settings | Not Found | No settings model |
| Seller commission configuration | Not Found | No multi-vendor or commission system |
| Platform revenue | Not Found | `totalRevenue` sums all `Order.totalAmount` (even unpaid/bypass/unfiltered status orders) |
| Payment configurations | Not Found | Configured only via `.env` (and hardcoded dummy key in `Checkout.jsx`) |
| Global reports | Not Found | Only 4 scalar counts in `/api/analytics` |
| Security settings | Not Found | No security configuration UI |
| Audit logs | Not Found | No audit log model or middleware |
| System configuration | Not Found | Only static environment variables |

---

## F. Additional Static / Informational Pages Found

| Page | Route | File | Status |
| :--- | :--- | :--- | :--- |
| About Us | `/about` | `frontend/src/pages/About.jsx` | Implemented (author bio + social links) |
| Disclaimer | `/disclaimer` | `frontend/src/pages/Disclaimer.jsx` | Implemented (educational/sandbox disclaimer) |
| Return Policy | `/return` | `frontend/src/pages/ReturnPolicy.jsx` | UI Only (policy text not backed by code) |
| Order Success | `/ordersuccess` | `frontend/src/pages/OrderSuccess.jsx` | Implemented (static success message; accessible directly without placing an order) |
