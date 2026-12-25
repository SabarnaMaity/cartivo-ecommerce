# ShopNest — Project Overview

## 1. Executive Summary

**ShopNest** (`shopnest` v1.0.0, author: Shivansh Vasu) is a **single-vendor, full-stack MERN (MongoDB, Express.js, React.js, Node.js)** e-commerce web application built primarily as an educational / portfolio-style full-stack project.

Customers (Buyers) can browse products, search products by name, view product details, manage a client-side shopping cart, register/login, pay via Razorpay (or a built-in Student Bypass Mode fallback), place orders, and view order history on their profile page. Administrators can view high-level store metrics, create/edit/delete products (with Cloudinary image uploads via Multer), update order statuses, and view registered users.

> **Important Scope Clarification:** ShopNest is **NOT** a multi-vendor marketplace. It implements **only two database roles** (`user` and `admin`) plus unauthenticated guest browsing. There is **no Seller/Vendor role** and **no Super Admin role** in the codebase.

---

## 2. Technology Stack (Verified from Source Code)

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React (`react`, `react-dom`) | `^18.2.0` | Component-based SPA UI |
| **Build Tool** | Create React App (`react-scripts`) | `5.0.1` | Dev server, proxy, production bundle |
| **Routing** | React Router DOM (`react-router-dom`) | `^6.22.0` | Client-side routing |
| **Cart State** | Redux Toolkit (`@reduxjs/toolkit`, `react-redux`) | `^2.1.0` / `^9.1.0` | Global shopping cart state synced to `localStorage` |
| **Auth State** | React Context API (`AuthContext.jsx`) | Built-in | JWT user session synced to `localStorage` |
| **Styling** | Plain CSS + inline styles + Google Font `Outfit` | CSS3 | Dark theme UI with orange (`#f97316`) accent |
| **Backend Runtime** | Node.js (CommonJS) | Tested locally on `v24.19.0` | Server-side JavaScript runtime |
| **Backend Framework** | Express.js | `^5.2.1` | REST API server, middleware, static SPA serving |
| **Database** | MongoDB via Mongoose | `^9.4.1` | NoSQL document database and ODM |
| **Authentication** | `jsonwebtoken` + `bcryptjs` | `^9.0.3` / `^3.0.3` | Stateless JWT auth (30d expiry) + bcrypt hashing |
| **File Uploads** | Multer (`multer`) | `^2.1.1` | Multipart form-data file parsing to `uploads/` |
| **Image Storage** | Cloudinary (`cloudinary`) | `^2.9.0` | Cloud hosting for uploaded product images |
| **Payment Gateway** | Razorpay (`razorpay` + Checkout JS CDN) | `^2.9.6` | Order creation & HMAC-SHA256 verification |
| **Email Service** | Nodemailer (`nodemailer`) | `^8.0.5` | Gmail SMTP transactional emails |
| **CORS** | `cors` | `^2.8.6` | Cross-origin requests from frontend dev server |
| **Env Config** | `dotenv` | `^17.4.2` | Loads `backend/.env` into `process.env` |
| **Dev Orchestration** | `concurrently` / `nodemon` | `^8.2.1` / `^3.1.14` | Runs backend + frontend together in dev mode |

---

## 3. Repository Structure

```text
shopnest-ecommerce/
├── .gitignore                        # Ignores node_modules and .env
├── package.json                      # Root scripts (install-all, build, start, dev, seed)
├── README.md                         # Project README (contains a few discrepancies vs package.json)
├── ShopNest_Postman_Collection.json  # Postman API collection (contains hardcoded JWTs - see security doc)
├── backend/
│   ├── .env.example                  # Template of all 12 required backend environment variables
│   ├── package.json                  # Backend dependencies & scripts (start, dev, seed)
│   ├── server.js                     # Express entry point, CORS, routes, production SPA fallback
│   ├── seed.js                       # Database seeder (1 admin user + 4 Unsplash products)
│   ├── config/
│   │   ├── db.js                     # Mongoose MongoDB connection helper
│   │   └── cloudinary.js             # Cloudinary SDK initialization
│   ├── controllers/
│   │   ├── analyticsController.js    # Admin dashboard metrics (counts & total revenue)
│   │   ├── authController.js         # Register, login, list all users
│   │   ├── orderController.js        # Create order, my orders, all orders, update status
│   │   ├── paymentController.js      # Razorpay create order & HMAC signature verification
│   │   └── productController.js      # CRUD for products + Cloudinary upload
│   ├── middleware/
│   │   ├── authMiddleware.js         # `protect` JWT verification middleware
│   │   └── adminMiddleware.js        # `admin` role guard middleware
│   ├── models/
│   │   ├── Order.js                  # Order Mongoose schema
│   │   ├── Product.js                # Product Mongoose schema
│   │   ├── Review.js                 # Review Mongoose schema (UNUSED / ORPHANED)
│   │   └── User.js                   # User Mongoose schema
│   ├── routes/
│   │   ├── analyticsRoutes.js        # /api/analytics
│   │   ├── authRoutes.js             # /api/auth
│   │   ├── orderRoutes.js            # /api/orders
│   │   ├── paymentRoutes.js          # /api/payment
│   │   └── productRoutes.js          # /api/products
│   └── utils/
│       └── sendEmail.js              # Nodemailer Gmail SMTP wrapper
└── frontend/
    ├── .gitignore
    ├── package.json                  # React CRA dependencies & localhost:5000 proxy
    ├── README.md                     # Leftover generic React+Vite template README (inaccurate)
    ├── public/
    │   ├── index.html                # Root HTML shell + Razorpay checkout.js CDN script
    │   ├── ShopNestLogo.png          # Brand logo image
    │   └── dp.jpg                    # Author profile picture used on About page
    └── src/
        ├── index.js                  # React root rendering Redux Provider + AuthProvider + App
        ├── App.jsx                   # React Router route table (17 routes)
        ├── context/
        │   └── AuthContext.jsx       # User auth state persisted in localStorage
        ├── redux/
        │   ├── store.js              # Redux store configuring `cart` slice
        │   └── cartSlice.js          # addToCart, removeFromCart, clearCart persisted in localStorage
        ├── components/
        │   ├── Navbar.jsx            # Top navigation bar with cart count and auth links
        │   ├── Footer.jsx            # Footer with links to About, Return Policy, Disclaimer
        │   └── ProductCard.jsx       # Reusable product card component
        ├── pages/
        │   ├── Home.jsx              # Hero banner + first 4 featured products
        │   ├── Shop.jsx              # All products + client-side name search
        │   ├── ProductDetail.jsx     # Single product view + Add to Cart button
        │   ├── Cart.jsx              # Cart list, qty +/-, remove, checkout button
        │   ├── Checkout.jsx          # Shipping form, Razorpay flow, Student Bypass Mode
        │   ├── OrderSuccess.jsx      # Post-order confirmation page
        │   ├── Login.jsx             # Login form
        │   ├── Register.jsx          # Registration form
        │   ├── Profile.jsx           # User profile + order history
        │   ├── About.jsx             # Author profile and social links
        │   ├── Disclaimer.jsx        # Educational project legal disclaimer
        │   └── ReturnPolicy.jsx      # Static return/refund policy text
        ├── admin/
        │   ├── AdminDashboard.jsx    # Admin KPI cards + navigation buttons
        │   ├── AdminProducts.jsx     # Product table with edit/delete actions
        │   ├── AddProduct.jsx        # Multipart form to create product + image upload
        │   ├── EditProduct.jsx       # Multipart form to update product + optional image
        │   ├── AdminOrders.jsx       # Order table with inline status dropdown
        │   └── AdminUsers.jsx        # Read-only directory of all registered users
        └── styles/
            ├── global.css            # Base reset, Outfit font, dark theme, buttons
            ├── navbar.css            # Sticky glassmorphic navbar styles
            ├── product.css           # Hero banner, grid, cards, search bar, detail page
            ├── cart.css              # Cart layout, quantity controls, checkout form
            └── auth.css              # Login & Register card styles
```

---

## 4. Roles Implemented

| Role | Implemented? | Evidence |
| :--- | :--- | :--- |
| **Guest (Unauthenticated)** | **Yes** | Can access `/`, `/shop`, `/product/:id`, `/cart`, `/login`, `/register`, `/about`, `/disclaimer`, `/return`, and call public GET product endpoints |
| **Buyer / Customer (`user`)** | **Yes (Partial)** | `User.role` enum default `'user'`; can register, login, place orders, pay via Razorpay/bypass, and view order history |
| **Seller / Vendor** | **Not Found** | No role, model, route, controller, or frontend page exists |
| **Admin (`admin`)** | **Yes (Partial)** | `User.role === 'admin'`; manages products, orders (status only), views users and analytics |
| **Super Admin** | **Not Found** | No separate role, RBAC matrix, system settings, or admin-management endpoints exist |

---

## 5. Key Project Findings & Discrepancies

1. **Leftover `frontend/README.md`:** Describes a React + Vite setup, whereas `frontend/package.json` uses Create React App (`react-scripts: 5.0.1`).
2. **Root `README.md` script mismatches:** Instructs running `npm run render-build` (missing script; actual is `npm run build`) and omits `CLOUDINARY_*`, `GMAIL_*`, and `FRONTEND_URL` from its `.env` snippet.
3. **Orphaned `Review` model:** `backend/models/Review.js` exists but is never used anywhere in the backend or frontend.
4. **Currency mismatch:** UI displays `₹` (INR) and Razorpay charges `INR`, while order confirmation emails print `$` (USD).
5. **Security & data-integrity gaps:** Client-supplied prices/totals are trusted on order creation, payment routes are unauthenticated, stock is never decremented, Razorpay frontend key is hardcoded as `'rzp_test_dummykey123'`, and Postman JSON commits hardcoded JWTs. See [AUTHENTICATION_AND_SECURITY.md](AUTHENTICATION_AND_SECURITY.md) and [MISSING_FEATURES_AND_BUGS.md](MISSING_FEATURES_AND_BUGS.md).

---

## 6. Documentation Index

1. [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md) — This document
2. [COMPLETE_FEATURE_LIST.md](COMPLETE_FEATURE_LIST.md) — Full role-by-role feature matrix
3. [ARCHITECTURE.md](ARCHITECTURE.md) — System architecture & Mermaid diagrams
4. [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) — Mongoose models, relationships & ER diagram
5. [API_DOCUMENTATION.md](API_DOCUMENTATION.md) — Every real backend API endpoint
6. [AUTHENTICATION_AND_SECURITY.md](AUTHENTICATION_AND_SECURITY.md) — Auth flow & security audit
7. [PAYMENT_WORKFLOW.md](PAYMENT_WORKFLOW.md) — Razorpay deep dive & bypass mode
8. [BUYER_WORKFLOW.md](BUYER_WORKFLOW.md) — Guest & Buyer user journeys
9. [SELLER_WORKFLOW.md](SELLER_WORKFLOW.md) — Gap analysis (not implemented)
10. [ADMIN_WORKFLOW.md](ADMIN_WORKFLOW.md) — Admin workflows & UI/API trace
11. [SUPER_ADMIN_WORKFLOW.md](SUPER_ADMIN_WORKFLOW.md) — Gap analysis (not implemented)
12. [LOCAL_SETUP_GUIDE.md](LOCAL_SETUP_GUIDE.md) — Step-by-step local setup guide
13. [PROJECT_GLOSSARY.md](PROJECT_GLOSSARY.md) — Beginner-to-advanced terms mapped to this repo
14. [MISSING_FEATURES_AND_BUGS.md](MISSING_FEATURES_AND_BUGS.md) — Complete bug, gap & vulnerability register
