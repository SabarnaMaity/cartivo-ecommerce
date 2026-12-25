<div align="center">
  <img src="./frontend/public/cartivo-icon.svg" alt="Cartivo Logo" width="76" />
  <h1>Cartivo</h1>
  <p><strong>Everything You Love, Just a Click Away.</strong></p>
  <p>A full-stack MERN e-commerce web application featuring a responsive storefront, light/dark theme system, Razorpay Test Mode checkout, Cloudinary image uploads, transactional Gmail emails, and an admin management dashboard.</p>
</div>

---

## Features

### Storefront & Buyer Experience
- **Modern Responsive UI:** Custom Cartivo vector branding, mobile navigation drawer, and **Light / Dark Mode** toggle persisted in `localStorage` (respects system preference with anti-flash loading).
- **Product Browsing & Search:** Featured homepage showcase, full catalog with real-time name search, and detailed product pages with stock status.
- **Shopping Cart:** Redux Toolkit cart state synced to `localStorage` with quantity updates and item removal.
- **Authentication:** JWT-based registration and login with `bcryptjs` password hashing.
- **Razorpay Checkout (Test Mode):** Server-side Razorpay order creation (rounded integer paise), public key delivery, HMAC-SHA256 verification using `crypto.timingSafeEqual`, `payment.failed` handling, and clear Order Success summary showing Order ID and Payment ID.
- **Order History:** Profile page displaying separate **Payment Status** (`Paid (Razorpay)` / `Test Bypass` / `Unpaid`) and **Delivery Status** (`Pending` / `Shipped` / `Delivered`) badges.
- **Custom Notifications:** Theme-aware toast notification system across auth, cart, checkout, and admin actions.
- **Transactional Emails (Nodemailer):** Styled Cartivo HTML emails with safe HTML escaping for Welcome OTP (demo), Order Confirmation (`₹` INR), and Order Status updates (`Shipped` / `Delivered`).

### Admin Dashboard (`/admin`)
- **Analytics Overview:** Total Orders, Total Products, Total Users, and Total Revenue metrics.
- **Product Management:** Create, edit, and delete products with **Multer + Cloudinary** image uploads.
- **Order Management:** View platform orders and update delivery statuses (triggers status update emails to buyers).
- **Users Directory:** Read-only listing of registered users and roles.

### Developer About Page (`/about`)
- Profile and services page featuring **Sabarna Maity** with direct contact links (Email, LinkedIn, Phone, WhatsApp, Portfolio, GitHub).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18 (CRA), React Router v6, Redux Toolkit, React Context API, Custom CSS Design System (CSS Variables) |
| **Backend** | Node.js, Express 5, REST API, Multer, JWT, `bcryptjs` |
| **Database** | MongoDB Atlas / Local MongoDB with Mongoose 9 |
| **Services** | Razorpay (Test Mode), Cloudinary, Nodemailer (Gmail SMTP) |

---

## Project Structure

```text
cartivo-ecommerce/
├── backend/
│   ├── config/          # MongoDB & Cloudinary configuration
│   ├── controllers/     # Auth, Products, Orders, Payments, Analytics
│   ├── middleware/      # JWT protect & Admin role middleware
│   ├── models/          # User, Product, Order, Review schemas
│   ├── routes/          # Express route definitions (/api/*)
│   ├── utils/           # Nodemailer Cartivo HTML email helper
│   ├── seed.js          # Database seed script (1 admin + 4 products)
│   └── server.js        # Express entry point & production SPA fallback
├── frontend/
│   ├── public/          # Cartivo SVG logo/favicon, index.html, assets
│   └── src/
│       ├── admin/       # Admin dashboard, products, orders, users views
│       ├── components/  # Navbar, Footer, CartivoLogo, ProductCard
│       ├── context/     # AuthContext, ThemeContext, ToastContext
│       ├── pages/       # Home, Shop, ProductDetail, Cart, Checkout, Profile, About, Policies
│       ├── redux/       # Redux store & cartSlice
│       └── styles/      # Light/Dark CSS variables & responsive stylesheets
└── project-documentation/ # Detailed architecture, API, DB & workflow docs
```

---

## Roles & API Endpoints

**Database Roles:** `user` (Buyer, default) and `admin` (Store Administrator), plus unauthenticated Guest browsing.

| Group | Endpoints |
| :--- | :--- |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/users` *(admin)* |
| **Products** | `GET /api/products`, `GET /api/products/:id`, `POST /api/products` *(admin)*, `PUT /api/products/:id` *(admin)*, `DELETE /api/products/:id` *(admin)* |
| **Orders** | `POST /api/orders` *(auth)*, `GET /api/orders/myorders` *(auth)*, `GET /api/orders` *(admin)*, `PUT /api/orders/:id/status` *(admin)* |
| **Payments** | `POST /api/payment/order` *(auth)*, `POST /api/payment/verify` *(auth)* |
| **Analytics** | `GET /api/analytics` *(admin)* |

---

## Local Setup Guide

### 1. Clone the Repository
```bash
git clone https://github.com/SabarnaMaity/cartivo-ecommerce.git
cd cartivo-ecommerce
```

### 2. Configure Backend Environment Variables
Copy `backend/.env.example` to `backend/.env` and fill in your credentials:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_random_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
RAZORPAY_KEY_ID=your_razorpay_test_key_id
RAZORPAY_KEY_SECRET=your_razorpay_test_key_secret
GMAIL_USER=your_gmail_address
GMAIL_PASS=your_gmail_app_password
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

> Never commit `backend/.env` to version control. For Gmail, use a 16-character **Google App Password** (with 2-Step Verification enabled).

### 3. Install Dependencies
```bash
npm run install-all
```
*(Or run `npm install` inside root, `backend/`, and `frontend/` separately. On Windows PowerShell if script execution is restricted, use `npm.cmd`.)*

### 4. Seed Sample Data (Optional)
```bash
npm run seed
```
This seeds 4 sample products and a demo admin account (defined in `backend/seed.js`).

### 5. Run Development Servers
```bash
npm run dev
```
- **Frontend:** `http://localhost:3000`
- **Backend API:** `http://localhost:5000`

*(Alternatively, run `npm run dev` in `backend/` and `npm start` in `frontend/` in two separate terminals.)*

---

## Deployment (Render Single-Service)

The backend serves the built React app when `NODE_ENV=production`:
- **Build Command:** `npm run install-all && npm run build`
- **Start Command:** `npm start`
- **Environment Variables:** Add all variables from `backend/.env.example` in the Render dashboard with `NODE_ENV=production` and `FRONTEND_URL` set to your deployed URL.

> **Note:** Cartivo is a demonstration/portfolio project using Razorpay Test Mode. Before accepting real production payments, add server-side price/stock validation, remove Student Bypass Mode, configure Razorpay webhooks, and enforce upload limits/cleanup.


---

## Developer

**Sabarna Maity** — Full Stack Developer & Game Developer  
Kolkata, West Bengal, India

- Portfolio: [sabarnamaity.vercel.app](https://sabarnamaity.vercel.app/)
- LinkedIn: [linkedin.com/in/sabarna-maity-0a1031241](https://www.linkedin.com/in/sabarna-maity-0a1031241/)
- GitHub: [github.com/SabarnaMaity](https://github.com/SabarnaMaity)
