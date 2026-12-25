# ShopNest — Project Glossary (Beginner to Advanced)

Every term below is mapped directly to an actual file or feature in ShopNest.

| Term | Simple Explanation | Where It Appears in ShopNest |
| :--- | :--- | :--- |
| **MERN Stack** | MongoDB (DB), Express (backend API), React (UI), Node.js (JS runtime). | Entire repo (`backend/` + `frontend/`) |
| **SPA (Single Page Application)** | Browser loads one `index.html`, and JavaScript swaps views without full page reloads. | `frontend/public/index.html`, `frontend/src/App.jsx` |
| **CRA (Create React App)** | Build toolchain (`react-scripts`) bundling React code and proxying `/api` in dev. | `frontend/package.json` (`"proxy": "http://localhost:5000"`) |
| **REST API** | HTTP endpoints (`GET`, `POST`, `PUT`, `DELETE`) returning JSON data. | `backend/routes/*.js` |
| **Middleware** | Function that runs *between* receiving a request and sending a response (auth check, file parsing, CORS). | `authMiddleware.js`, `adminMiddleware.js`, `cors()`, `express.json()`, `multer` |
| **JWT (JSON Web Token)** | Signed token proving a user is logged in without storing sessions in server RAM. | Generated in `authController.js`, checked in `authMiddleware.js` |
| **bcrypt / Hashing** | One-way scrambling of passwords with a random salt so plain passwords are never stored. | `bcryptjs` in `authController.js` and `seed.js` |
| **RBAC / Role Guard** | Restricting routes based on user role (`'user'` vs `'admin'`). | `User.role` enum + `adminMiddleware.js` |
| **ODM (Mongoose)** | Library that gives MongoDB documents a structured schema, validation, and JS query methods. | `backend/models/*.js` |
| **Ref / `.populate()`** | Linking one MongoDB collection to another via `ObjectId` and fetching the referenced document. | `Order.userId` populated in `orderController.getOrders` |
| **Redux Toolkit Slice** | Centralized global state container for data shared across pages (cart count in Navbar, Cart, Checkout). | `frontend/src/redux/cartSlice.js`, `store.js` |
| **React Context API** | React's built-in way to share state (logged-in user) across the component tree without prop drilling. | `frontend/src/context/AuthContext.jsx` |
| **`localStorage`** | Persistent browser key-value storage that survives page refreshes. | Stores `'userInfo'` (AuthContext) and `'cartItems'` (cartSlice) |
| **CORS** | Browser security rule controlling which origins (ports/domains) can call the backend API. | `backend/server.js` `cors({...})` |
| **Multer** | Express middleware for handling `multipart/form-data` file uploads (product images). | `backend/routes/productRoutes.js` (`upload.single('image')`) |
| **Cloudinary** | Cloud media storage CDN that hosts uploaded images and returns HTTPS URLs. | `backend/config/cloudinary.js`, `productController.js` |
| **HMAC-SHA256** | Cryptographic signature using a shared secret (`RAZORPAY_KEY_SECRET`) to prove a payment response wasn't forged. | `backend/controllers/paymentController.js` |
| **Paise** | Smallest unit of INR (`1 INR = 100 paise`). Razorpay requires integer amounts in paise. | `paymentController.js` (`amount: req.body.amount * 100`) |
| **Webhook** | Server-to-server HTTP callback from a payment gateway confirming payment status even if the browser closes. | **Not implemented** in ShopNest |
| **SMTP / Nodemailer** | Email protocol and Node library used to send transactional emails via Gmail. | `backend/utils/sendEmail.js` |
| **Seed Script** | One-off script that populates a fresh database with sample admin & products. | `backend/seed.js` |
| **Idempotency / Timing-Safe Compare** | Preventing duplicate charges/orders and preventing secret timing leaks (`crypto.timingSafeEqual`). | **Missing** in ShopNest |
| **Single-Vendor vs Multi-Vendor** | Single-vendor: one store owner (`admin`) sells everything. Multi-vendor: multiple independent sellers share a marketplace. | ShopNest is **single-vendor** |
| **XSS / CSRF** | XSS: malicious JS injected into a page (can steal `localStorage` tokens). CSRF: tricked cross-site request using browser cookies. | `localStorage` JWT is exposed to XSS |
