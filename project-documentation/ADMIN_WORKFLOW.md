# ShopNest — Admin Workflow

## 1. Admin Role Overview

Administrators have `role: 'admin'` in the `User` collection ([User.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/models/User.js#L7)).

- **How an Admin is created:** Only via [seed.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/seed.js#L20-L25) (`admin@shopnest.com` / `password123`) or by manually modifying `role` in MongoDB. There is no registration option or admin UI to promote a user to admin.
- **How Admin accesses the panel:** After logging in via `/login`, [Navbar.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/components/Navbar.jsx#L31) renders an **`Admin`** link to `/admin`.

---

## 2. Admin Workflows Implemented

```mermaid
flowchart TD
    Login["Admin logs in at /login"] --> Nav["Navbar shows 'Admin' link"]
    Nav --> Dash["/admin (AdminDashboard.jsx)\nGET /api/analytics"]
    Dash --> KPI["4 KPI Cards:\nOrders | Products | Users | Revenue"]
    Dash --> AddP["/admin/add-product\nPOST /api/products (Multer + Cloudinary)"]
    Dash --> ListP["/admin/products\nGET /api/products | DELETE /api/products/:id"]
    ListP --> EditP["/admin/edit-product/:id\nPUT /api/products/:id"]
    Dash --> Orders["/admin/orders\nGET /api/orders | PUT /api/orders/:id/status"]
    Dash --> Users["/admin/users\nGET /api/auth/users (Read-only)"]
```

### 2.1 View Analytics Dashboard (`/admin`)
- **Component:** [AdminDashboard.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/admin/AdminDashboard.jsx)
- **API:** `GET /api/analytics` (`protect`, `admin`)
- **Controller:** [analyticsController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/analyticsController.js)
- **Displays:** `totalOrders`, `totalProducts`, `totalUsers` (counts `{ role: 'user' }` only), and `totalRevenue` (sum of all `Order.totalAmount` regardless of payment verification or status).
- **Bug:** On `401` response, redirects to `/login` without calling `logout()`.

### 2.2 Add New Product (`/admin/add-product`)
- **Component:** [AddProduct.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/admin/AddProduct.jsx)
- **API:** `POST /api/products` (`protect`, `admin`, `upload.single('image')`)
- **Flow:** Form builds `FormData` with `name`, `description`, `price`, `category`, `stock`, `image` → Multer writes temp file to `uploads/` → Cloudinary uploads file → stores `result.secure_url` as `Product.imageUrl` → navigates to `/shop`.
- **Bugs:** Calls `navigate('/')` directly inside render if non-admin; temp file in `uploads/` is never deleted; no image size/type validation.

### 2.3 Manage Products (`/admin/products` & `/admin/edit-product/:id`)
- **Components:** [AdminProducts.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/admin/AdminProducts.jsx), [EditProduct.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/admin/EditProduct.jsx)
- **APIs:** `GET /api/products`, `GET /api/products/:id`, `PUT /api/products/:id`, `DELETE /api/products/:id`
- **Bugs:**
  - Neither component checks `!user || user.role !== 'admin'` on the frontend (crashes with `TypeError` calling `user.token` on delete/edit when logged out).
  - Deleting or replacing a product does **not** delete the old image from Cloudinary.
  - `updateProduct` uses `||` fallback, which ignores falsy numeric values like `0`.

### 2.4 Manage Orders (`/admin/orders`)
- **Component:** [AdminOrders.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/admin/AdminOrders.jsx)
- **APIs:** `GET /api/orders`, `PUT /api/orders/:id/status`
- **Displays:** Order ID (first 8 chars), buyer name (or `'Deleted User'`), total (`₹`), date, and status dropdown (`Pending`, `Shipped`, `Delivered`).
- **Missing:**
  - Cannot view order line items, shipping address, or `paymentId`.
  - No frontend admin guard (crashes on load if logged out).
  - No status-change email sent to buyer.
  - No transition guards or `Cancelled`/`Refunded` status.

### 2.5 View Users Directory (`/admin/users`)
- **Component:** [AdminUsers.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/admin/AdminUsers.jsx)
- **API:** `GET /api/auth/users`
- **Displays:** ID (first 8 chars), name, email, role badge (`ADMIN` / `USER`), join date.
- **Missing:** Read-only! Cannot edit, delete, suspend/ban, or promote users; no frontend admin guard.

---

## 3. Requested Workflow 5 (Checklist Comparison)

> *Admin → Approves sellers → Approves products → Manages orders → Monitors revenue.*

| Step | Status |
| :--- | :--- |
| Approves sellers | **Not Found** (no sellers) |
| Approves products | **Not Found** (admin creates products directly as live) |
| Manages orders | **Partially Implemented** (status dropdown only) |
| Monitors revenue | **Partially Implemented** (single lifetime `totalRevenue` scalar) |
| Manages categories/brands/coupons/banners | **Not Found** |
| Manages returns/refunds/reviews | **Not Found** |
