# ShopNest — System Architecture

## 1. High-Level Architectural Style

ShopNest uses a classic **3-tier decoupled MERN architecture** in development (two servers connected via CRA dev proxy) that collapses into a **single-node monolith deployment** in production (`backend/server.js` serves `frontend/build` when `NODE_ENV === 'production'`).

- **Presentation Tier:** React 18 SPA (`frontend/`) with React Router v6, Redux Toolkit (cart), and Context API (auth).
- **Application / API Tier:** Express 5 REST API (`backend/`) structured with MVC-like separation (`routes/` → `middleware/` → `controllers/` → `models/`).
- **Data & External Services Tier:** MongoDB (Mongoose 9), Cloudinary (image CDN), Razorpay (payments), and Gmail SMTP via Nodemailer (emails).

---

## 2. Complete Architecture Diagram

```mermaid
flowchart LR
    subgraph Client["Frontend (React 18 SPA - Port 3000)"]
        UI["Pages & Admin Views\n(src/pages/*, src/admin/*)"]
        Router["React Router v6\n(src/App.jsx)"]
        AuthCtx["AuthContext\n(localStorage: userInfo)"]
        Redux["Redux Toolkit Store\n(cartSlice -> localStorage: cartItems)"]
        RzpJS["Razorpay Checkout.js\n(CDN in index.html)"]
        UI --> Router
        UI --> AuthCtx
        UI --> Redux
        UI --> RzpJS
    end

    subgraph Backend["Backend (Node.js + Express 5 - Port 5000)"]
        Server["server.js\n(CORS, JSON parser, SPA static)"]
        MW["Middleware\n(protect JWT, admin role, multer)"]
        AuthR["/api/auth\n(authRoutes/Controller)"]
        ProdR["/api/products\n(productRoutes/Controller)"]
        OrderR["/api/orders\n(orderRoutes/Controller)"]
        PayR["/api/payment\n(paymentRoutes/Controller)"]
        AnalR["/api/analytics\n(analyticsRoutes/Controller)"]
        EmailUtil["utils/sendEmail.js\n(Nodemailer)"]
        CloudCfg["config/cloudinary.js"]
        DBCfg["config/db.js"]

        Server --> AuthR
        Server --> ProdR
        Server --> OrderR
        Server --> PayR
        Server --> AnalR
        AuthR --> MW
        ProdR --> MW
        OrderR --> MW
        AnalR --> MW
        AuthR --> EmailUtil
        OrderR --> EmailUtil
        ProdR --> CloudCfg
        Server --> DBCfg
    end

    subgraph External["Database & External Services"]
        Mongo[("MongoDB\n(User, Product, Order, Review*)")]
        Cloud["Cloudinary CDN\n(Product Images)"]
        RzpAPI["Razorpay API\n(Orders & HMAC Verify)"]
        Gmail["Gmail SMTP\n(Welcome OTP & Order Email)"]
    end

    Client -- "fetch('/api/*') via CRA Proxy (dev)\nor Same Origin (prod)" --> Server
    RzpJS -- "Payment Modal" --> RzpAPI
    DBCfg --> Mongo
    CloudCfg --> Cloud
    PayR --> RzpAPI
    EmailUtil --> Gmail
```

*\*Note: `Review` collection schema exists in `backend/models/Review.js` but is never read or written by any route or controller.*

---

## 3. Frontend Architecture (`frontend/`)

### Entry & Providers (`frontend/src/index.js`)
```text
<Provider store={store}>        <-- Redux Toolkit (Cart state)
  <AuthProvider>                <-- Context API (User + JWT state)
    <App />                     <-- BrowserRouter + Navbar + Routes + Footer
  </AuthProvider>
</Provider>
```

### Routing Table (`frontend/src/App.jsx`)
There is **no** `<ProtectedRoute>` or `<AdminRoute>` wrapper component, and **no** 404 catch-all (`*`) route.

| Path | Component | Folder | Intended Access | Actual Frontend Guard |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `Home` | `pages/` | Public | None |
| `/shop` | `Shop` | `pages/` | Public | None |
| `/product/:id` | `ProductDetail` | `pages/` | Public | None |
| `/cart` | `Cart` | `pages/` | Public | None |
| `/checkout` | `Checkout` | `pages/` | Authenticated | Alert + redirect on form submit only |
| `/login` | `Login` | `pages/` | Public | None |
| `/register` | `Register` | `pages/` | Public | None |
| `/profile` | `Profile` | `pages/` | Authenticated | Redirects in `useEffect` if `!user` |
| `/ordersuccess` | `OrderSuccess` | `pages/` | Post-checkout | None |
| `/about` | `About` | `pages/` | Public | None |
| `/disclaimer` | `Disclaimer` | `pages/` | Public | None |
| `/return` | `ReturnPolicy` | `pages/` | Public | None |
| `/admin` | `AdminDashboard` | `admin/` | Admin | Redirects in `useEffect` if `!user \|\| role !== 'admin'` |
| `/admin/add-product` | `AddProduct` | `admin/` | Admin | Calls `navigate('/')` inside render (anti-pattern) |
| `/admin/products` | `AdminProducts` | `admin/` | Admin | **None** (crashes on delete if logged out) |
| `/admin/edit-product/:id` | `EditProduct` | `admin/` | Admin | **None** (crashes on submit if logged out) |
| `/admin/orders` | `AdminOrders` | `admin/` | Admin | **None** (crashes on load if logged out) |
| `/admin/users` | `AdminUsers` | `admin/` | Admin | **None** (crashes on load if logged out) |

### State Management Strategy
- **Auth State (`AuthContext.jsx`):** Holds `user` object `{ _id, name, email, role, token }`, hydrated synchronously from `localStorage.getItem('userInfo')`. No token refresh or expiry validation on startup.
- **Cart State (`redux/cartSlice.js`):** Holds `cartItems` array `[{ productId, name, price, imageUrl, qty }]`, hydrated synchronously from `localStorage.getItem('cartItems')`. Cart is **never stored on the server**.
- **Server / Page Data:** Local React `useState` + `useEffect` with native `fetch()` inside each page component (no Axios, no React Query, no API client abstraction).

### Styling Architecture (`frontend/src/styles/`)
- 5 CSS files (`global.css`, `navbar.css`, `product.css`, `cart.css`, `auth.css`) plus extensive inline style objects in newer pages (`Profile.jsx`, `Admin*.jsx`, `About.jsx`, `Disclaimer.jsx`, `ReturnPolicy.jsx`, `OrderSuccess.jsx`, `Footer.jsx`).
- Theme: dark charcoal `#09090b` / `#18181b` with orange gradient `#f97316` → `#ea580c`.

---

## 4. Backend Architecture (`backend/`)

### Request Lifecycle (`backend/server.js`)
1. `dotenv.config()` loads `backend/.env` (relative to CWD).
2. `connectDB()` connects Mongoose to `process.env.MONGO_URI` (calls `process.exit(1)` on failure).
3. `cors(...)` allows `['http://localhost:3000', 'http://127.0.0.1:3000', process.env.FRONTEND_URL]` with `credentials: true`.
4. `express.json()` parses JSON request bodies (no body size override, no raw-body handler for webhooks).
5. Five route modules mounted under `/api/*`.
6. Production fallback: if `NODE_ENV === 'production'`, serves `../frontend/build` and responds to unmatched paths with `index.html`. Otherwise `GET /` returns a dev status string.
7. `app.listen(PORT || 5000)`.

### Layered Responsibility
| Layer | Folder | Responsibility |
| :--- | :--- | :--- |
| Routes | `backend/routes/` | Maps HTTP verbs + paths to middleware chains and controller functions |
| Middleware | `backend/middleware/` | `protect` (JWT verify + user lookup), `admin` (role check); `multer` instantiated directly in `productRoutes.js` |
| Controllers | `backend/controllers/` | Request handling, DB queries, external API calls, response formatting (no separate service layer) |
| Models | `backend/models/` | Mongoose schemas & MongoDB collection mappings |
| Config | `backend/config/` | Database connection and Cloudinary SDK setup |
| Utils | `backend/utils/` | Nodemailer Gmail email helper |

### Note on Express 5 Compatibility
`backend/package.json` uses **Express `^5.2.1`**. In Express 5:
- Async errors automatically forward to error handling (though every controller wraps code in `try/catch`).
- The SPA fallback uses `app.use((req, res) => ...)` instead of `app.get('*', ...)`, avoiding Express 5's strict `path-to-regexp` wildcard breaking change.

---

## 5. Environment Variables & Configuration

Source: `backend/.env.example` (no `.env` file exists in the repo).

| Variable | Used In | Purpose |
| :--- | :--- | :--- |
| `PORT` | `backend/server.js` | HTTP port (default `5000`) |
| `MONGO_URI` | `backend/config/db.js` | MongoDB connection string |
| `JWT_SECRET` | `authController.js`, `authMiddleware.js` | HMAC signing/verification secret for JWTs |
| `CLOUDINARY_CLOUD_NAME` | `backend/config/cloudinary.js` | Cloudinary account cloud name |
| `CLOUDINARY_API_KEY` | `backend/config/cloudinary.js` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | `backend/config/cloudinary.js` | Cloudinary API secret |
| `RAZORPAY_KEY_ID` | `backend/controllers/paymentController.js` | Razorpay API Key ID |
| `RAZORPAY_KEY_SECRET` | `backend/controllers/paymentController.js` | Razorpay API Key Secret (also HMAC key) |
| `GMAIL_USER` | `backend/utils/sendEmail.js` | Gmail address for Nodemailer SMTP |
| `GMAIL_PASS` | `backend/utils/sendEmail.js` | Gmail App Password for SMTP auth |
| `FRONTEND_URL` | `backend/server.js` | Additional allowed CORS origin |
| `NODE_ENV` | `backend/server.js` | `'production'` enables static `frontend/build` serving |

No `frontend/.env` variables are read anywhere in `frontend/src/`.

---

## 6. Deployment Architecture

Designed for **single-service deployment** (e.g., Render Web Service per `README.md`):
- Build frontend into `frontend/build/` (`npm run build` at root — note `README.md` mistakenly writes `npm run render-build`).
- Start Express backend (`npm start` at root runs `cd backend && npm start`).
- Set `NODE_ENV=production` so Express serves both `/api/*` and React's static build from one origin/port.
- **Note for ephemeral hosts (like Render):** Multer writes temporary files to `uploads/` and **never deletes them**, which fills ephemeral storage over time (though files disappear on restart).
- **Note for `backend` dependencies on Render:** `npm run build` in root `package.json` only runs `cd frontend && npm install && npm run build` — it does **not** run `cd backend && npm install`! Deploying with `npm run build` alone would fail unless `backend` packages are installed (use `npm run install-all && npm run build` instead).
