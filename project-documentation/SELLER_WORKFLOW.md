# ShopNest — Seller / Vendor Workflow (Gap Analysis)

## Status: NOT FOUND

After auditing every backend model, controller, route, middleware, and frontend component in `d:\Full stack\shopnest-ecommerce`, **there is no Seller / Vendor role or multi-vendor architecture in ShopNest.**

---

## Evidence from Actual Source Code

1. **`User` Role Enum ([User.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/models/User.js#L7)):**
   ```js
   role: { type: String, enum: ['user', 'admin'], default: 'user' }
   ```
   Only `'user'` and `'admin'` exist.
2. **`Product` Ownership ([Product.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/models/Product.js)):**
   No `sellerId`, `vendorId`, `storeId`, or `createdBy` field exists. Every product belongs globally to the single store and is managed exclusively by `'admin'`.
3. **`Order` Structure ([Order.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/models/Order.js)):**
   No `sellerId` on the order or inside `items[]`. There is no order splitting for multi-vendor checkouts.
4. **Routes & Middleware (`backend/routes/*.js`, `backend/middleware/*.js`):**
   Only `protect` and `admin` middleware exist. Zero seller routes or controllers.
5. **Frontend (`frontend/src/`):**
   Only `pages/` (buyer/guest) and `admin/` exist. Zero seller pages or navbar links.
6. **Payments ([paymentController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/paymentController.js)):**
   No Razorpay Route transfers, no commission deduction, no seller wallets, and no payout tracking.

---

## Requested Workflow 3 (From Audit Checklist)

> *Seller → Registers → Gets approved → Adds products → Receives orders → Ships products → Receives payout.*

| Step | Supported in ShopNest? |
| :--- | :--- |
| Seller registers | **Not Found** |
| Admin approves seller | **Not Found** |
| Seller logs into dashboard | **Not Found** |
| Seller adds/edits products | **Not Found** (Admin only) |
| Seller receives seller-scoped orders | **Not Found** |
| Seller ships products | **Not Found** (Admin only) |
| Commission calculated | **Not Found** |
| Seller receives payout | **Not Found** |

---

## What Would Be Needed to Add Multi-Vendor Support (Future Roadmap)

If you ever choose to evolve ShopNest into a multi-vendor marketplace:
1. Add `'seller'` to `User.role` enum and create a `SellerProfile` / `Store` model with `approvalStatus` (`pending`, `approved`, `rejected`) and bank/payout details.
2. Add `sellerId` (`ref: 'User'`) and `approvalStatus` to `Product`.
3. Create `sellerMiddleware.js` and scope product CRUD to `product.sellerId.equals(req.user._id)`.
4. Split orders into sub-orders per seller (or add `sellerId` + fulfillment `status` per `Order.items[]`).
5. Add `CommissionSetting` / `PlatformConfig`, `SellerLedger` / `Transaction`, and `Payout` models.
6. Build seller dashboard routes/pages under `frontend/src/seller/` and seller approval controls in `frontend/src/admin/`.
