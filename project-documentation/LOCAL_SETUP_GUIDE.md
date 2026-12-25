# ShopNest — Local Setup Guide (Windows / PowerShell)

> **Important:** No configuration files or source code were modified during analysis. Follow the steps below to run ShopNest safely on your local machine.

---

## 1. Current Local Environment Status (Checked Directly)

| Requirement | Detected Status | Notes |
| :--- | :--- | :--- |
| **Node.js** | `v24.19.0` installed | Note: `react-scripts 5.0.1` is older; **Node 18 LTS or 20 LTS** is recommended if you hit Webpack/OpenSSL errors |
| **npm** | `11.17.0` (`npm.cmd`) | PowerShell execution policy currently blocks `npm.ps1` — use **`npm.cmd`** in PowerShell or use Command Prompt (`cmd.exe`) |
| **MongoDB** | Not found in `C:\Program Files\MongoDB` | Install MongoDB Community Server locally **or** use a free MongoDB Atlas connection string |
| **`backend/.env`** | Missing (`False`) | Must be created from `backend/.env.example` |
| **`frontend/.env`** | Missing (`False`) | Not required by current code |
| **`node_modules`** | Not installed yet (`False` in root, `backend/`, `frontend/`) | Must run install commands below |

---

## 2. Software & Accounts Required

1. **Node.js** (18 LTS or 20 LTS recommended; v24.19.0 is currently installed) + `npm`
2. **MongoDB** (either local MongoDB Community Server on port `27017`, or free MongoDB Atlas cluster URI)
3. **Optional external accounts** (depending on which features you want to test):
   - **Cloudinary** account — required to upload new product images in Admin (`POST/PUT /api/products`). Seeded products use Unsplash URLs and work without Cloudinary!
   - **Razorpay** test account — required for real Razorpay modal checkout. **Note:** Even with valid backend keys, [Checkout.jsx:39](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/Checkout.jsx#L39) currently has `'rzp_test_dummykey123'` hardcoded (see Troubleshooting below). Without Razorpay keys, the UI offers Student Bypass Mode.
   - **Gmail account + App Password** — optional for Welcome OTP & Order Confirmation emails via Nodemailer. If omitted, emails fail silently in backend logs and the app still works!

---

## 3. Step 1 — Configure Backend Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in your own values (never commit `backend/.env` — it is listed in `.gitignore`):

```powershell
Copy-Item backend\.env.example backend\.env
```

Exact variables expected (from [backend/.env.example](file:///d:/Full%20stack/shopnest-ecommerce/backend/.env.example)):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/shopnest
JWT_SECRET=<replace_with_a_strong_random_secret>
CLOUDINARY_CLOUD_NAME=<your_cloud_name>
CLOUDINARY_API_KEY=<your_api_key>
CLOUDINARY_API_SECRET=<your_api_secret>
RAZORPAY_KEY_ID=<your_razorpay_test_key_id>
RAZORPAY_KEY_SECRET=<your_razorpay_test_key_secret>
GMAIL_USER=<your_email@gmail.com>
GMAIL_PASS=<your_gmail_app_password>
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

> **Security Tip:** Generate a strong `JWT_SECRET` locally with:
> ```powershell
> node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
> ```
> Never reuse example or hardcoded secrets in production.

---

## 4. Step 2 — Install Dependencies

> **Note:** The root `README.md` tells you to run `npm run build` for local install, which is **incorrect** — `npm run build` only installs/builds `frontend/` and skips root and `backend/`. Use `npm run install-all` (or install each folder explicitly) instead!

In **PowerShell** (using `npm.cmd` because `npm.ps1` is blocked by execution policy):

```powershell
npm.cmd install
npm.cmd --prefix backend install
npm.cmd --prefix frontend install
```

*(Or in `cmd.exe`, simply run `npm run install-all`.)*

---

## 5. Step 3 — Start MongoDB & Seed Sample Data

Make sure MongoDB is running (local `mongod` service or Atlas URI in `backend/.env`).

Then seed the database using [backend/seed.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/seed.js):

```powershell
npm.cmd --prefix backend run seed
```

Expected output:
```text
MongoDB Connected: ...
✅ Data Imported Successfully!
```

> **Warning:** `seed.js` runs `User.deleteMany()` and `Product.deleteMany()` before inserting sample data. It does **NOT** clear `Order` or `Review`, so avoid re-seeding a database containing orders you want to keep.

### Default Seeded Test Account (From `backend/seed.js`)
- **Role:** `admin`
- **Email:** `admin@shopnest.com`
- **Password:** `password123`

*(There is **no** seeded regular buyer account — register one via `/register`!)*

---

## 6. Step 4 — Start Backend & Frontend

**Option A — Two separate terminals (recommended in PowerShell so you see clean logs and avoid `npm.ps1` errors inside `concurrently`):**

Terminal 1 (Backend — port `5000`):
```powershell
npm.cmd --prefix backend run dev
```

Terminal 2 (Frontend — port `3000`):
```powershell
npm.cmd --prefix frontend start
```

**Option B — Single command (in `cmd.exe`, or PowerShell after adjusting execution policy):**
```cmd
npm run dev
```

---

## 7. Localhost URLs

| Service | URL |
| :--- | :--- |
| **Frontend (React App)** | `http://localhost:3000` |
| **Backend API Root (dev)** | `http://localhost:5000/` |
| **Products API** | `http://localhost:5000/api/products` |
| **Admin Dashboard** | `http://localhost:3000/admin` (sign in as admin first) |
| **Proxy Behavior** | Frontend calls `/api/*` → CRA dev proxy forwards to `http://localhost:5000` |

---

## 8. Common Errors & Solutions

| Error / Symptom | Likely Cause | Fix |
| :--- | :--- | :--- |
| `npm.ps1 cannot be loaded because running scripts is disabled` | Windows PowerShell ExecutionPolicy | Use `npm.cmd` instead of `npm`, or run in `cmd.exe` |
| `MongooseServerSelectionError` / `ECONNREFUSED 127.0.0.1:27017` | MongoDB is not running or `MONGO_URI` is missing/wrong | Start MongoDB service or switch `MONGO_URI` to MongoDB Atlas |
| `secretOrPrivateKey must have a value` on login/register | `JWT_SECRET` missing in `backend/.env` | Add `JWT_SECRET` to `backend/.env` and restart backend |
| `Error: Invalid login` from Nodemailer | Gmail SMTP credentials missing or using regular password | Create a Gmail **App Password** for `GMAIL_PASS` (or ignore — errors are caught and logged) |
| Razorpay modal fails or says invalid key | `backend/.env` Razorpay keys missing **OR** mismatch with hardcoded `'rzp_test_dummykey123'` in `Checkout.jsx` | Use Student Bypass Mode for local demo, or (after approving code edits) configure `REACT_APP_RAZORPAY_KEY_ID` |
| Product upload returns `500` | Cloudinary keys missing in `backend/.env`, or no image file attached | Add valid `CLOUDINARY_*` keys to `backend/.env` and select an image file |
| `ERR_OSSL_EVP_UNSUPPORTED` on frontend start | Newer Node version with `react-scripts 5.0.1` | Use Node 18/20 LTS, or run with `$env:NODE_OPTIONS="--openssl-legacy-provider"` |
| `Proxy error: Could not proxy request /api/...` | Backend is not running on port `5000` | Start backend first and verify `PORT=5000` in `backend/.env` |
| Postman `PUT /api/orders/:id/status` fails | Postman collection sends `"shipped"` (lowercase) | Change body to `"Shipped"` (capital S) |
| Production deploy fails on Render | `README.md` says `npm run render-build` and `npm run build` skips `backend` install | Use `npm run install-all && npm run build` as the build command |
