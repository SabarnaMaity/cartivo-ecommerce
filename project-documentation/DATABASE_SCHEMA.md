# ShopNest — Database Schema & Deep Dive

## 1. Database Overview

- **Database Engine:** MongoDB (NoSQL Document Database)
- **ODM:** Mongoose `^9.4.1`
- **Connection Module:** [db.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/config/db.js) using `process.env.MONGO_URI`
- **Total Models Defined:** 4 (`User`, `Product`, `Order`, `Review`)
- **Total Models Actually Used:** 3 (`User`, `Product`, `Order` — `Review` is orphaned)

---

## 2. Entity-Relationship (ER) Diagram

Based strictly on the Mongoose schema definitions (`backend/models/*.js`):

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        String name "required"
        String email "required, unique"
        String password "required (bcrypt hash)"
        String role "enum: user | admin, default: user"
        Date createdAt "timestamps"
        Date updatedAt "timestamps"
    }

    PRODUCT {
        ObjectId _id PK
        String name "required"
        String description "required"
        Number price "required"
        String category "required"
        Number stock "required"
        String imageUrl "required"
        Number ratings "default: 0"
        Number numReviews "default: 0"
        Date createdAt "timestamps"
        Date updatedAt "timestamps"
    }

    ORDER {
        ObjectId _id PK
        ObjectId userId FK "ref: User, required"
        Array items "embedded order line items"
        Number totalAmount "required"
        Object address "embedded shipping address"
        String paymentId "optional"
        String status "enum: Pending | Shipped | Delivered"
        Date createdAt "timestamps"
        Date updatedAt "timestamps"
    }

    ORDER_ITEM {
        ObjectId productId FK "ref: Product, required"
        Number qty "required"
        Number price "required"
    }

    REVIEW_UNUSED {
        ObjectId _id PK
        ObjectId productId FK "ref: Product, required"
        ObjectId userId FK "ref: User, required"
        String name "required"
        Number rating "required, min: 1, max: 5"
        String comment "required"
        Date createdAt "timestamps"
        Date updatedAt "timestamps"
    }

    USER ||--o{ ORDER : "places (userId)"
    ORDER ||--|{ ORDER_ITEM : "embeds (items[])"
    PRODUCT ||--o{ ORDER_ITEM : "referenced by (productId)"
    USER ||--o{ REVIEW_UNUSED : "writes (unused)"
    PRODUCT ||--o{ REVIEW_UNUSED : "receives (unused)"
```

---

## 3. Model-by-Model Breakdown

### 3.1 `User` — [User.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/models/User.js)
Collection name: `users` (Mongoose default pluralization).

| Field | Type | Required | Default | Constraints / Indexes | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Auto | Primary key index | Unique user identifier |
| `name` | `String` | Yes | — | None | Display name |
| `email` | `String` | Yes | — | `unique: true` (unique index) | Login identifier (case-sensitive; no lowercase transform!) |
| `password` | `String` | Yes | — | None | bcrypt hash (cost factor 10) |
| `role` | `String` | No | `'user'` | `enum: ['user', 'admin']` | Binary access control |
| `createdAt` | `Date` | Auto | Auto | `timestamps: true` | Account creation time |
| `updatedAt` | `Date` | Auto | Auto | `timestamps: true` | Last update time |

**Missing fields commonly expected in production e-commerce:** `phone`, `addresses[]`, `isVerified`, `otp`, `otpExpiresAt`, `resetPasswordToken`, `wishlist[]`, `cart[]`, `walletBalance`, `isActive`/`isBanned`.

---

### 3.2 `Product` — [Product.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/models/Product.js)
Collection name: `products`.

| Field | Type | Required | Default | Constraints / Indexes | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Auto | Primary key index | Unique product identifier |
| `name` | `String` | Yes | — | None (no text index) | Product title |
| `description` | `String` | Yes | — | None | Product description |
| `price` | `Number` | Yes | — | No `min: 0` constraint! | Selling price (displayed as `₹` in UI) |
| `category` | `String` | Yes | — | Free text (no ref/enum) | Category label |
| `stock` | `Number` | Yes | — | No `min: 0` constraint! | Available quantity (**never decremented on order**) |
| `imageUrl` | `String` | Yes | — | None | Cloudinary secure URL or Unsplash URL (seed) |
| `ratings` | `Number` | No | `0` | None | Average rating (seeded, never recalculated, never shown in UI) |
| `numReviews` | `Number` | No | `0` | None | Review count (seeded, never recalculated, never shown in UI) |
| `createdAt` | `Date` | Auto | Auto | `timestamps: true` | Creation timestamp |
| `updatedAt` | `Date` | Auto | Auto | `timestamps: true` | Update timestamp |

**Missing fields:** `sellerId`/`vendorId`, `sku`, `brand`, `variants`, `discountPrice`, `images[]` (only 1 image supported), `cloudinaryPublicId` (prevents deleting old images), `isApproved`/`isActive`, `slug`.

---

### 3.3 `Order` — [Order.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/models/Order.js)
Collection name: `orders`.

| Field | Type | Required | Default | Constraints / Indexes | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Auto | Primary key index | Unique order identifier |
| `userId` | `ObjectId` | Yes | — | `ref: 'User'` (no custom index) | Buyer who placed the order |
| `items` | `Array<Subdoc>` | No (defaults `[]`) | `[]` | Subdocument `_id` auto-added | Purchased items |
| `items[].productId` | `ObjectId` | Yes | — | `ref: 'Product'` | Product purchased |
| `items[].qty` | `Number` | Yes | — | No `min: 1` constraint! | Quantity ordered |
| `items[].price` | `Number` | Yes | — | No `min: 0` constraint! | Unit price (**copied from client request, not DB!**) |
| `totalAmount` | `Number` | Yes | — | No `min: 0` constraint! | Total paid (**copied from client request!**) |
| `address.fullName` | `String` | Yes | — | None | Recipient name |
| `address.street` | `String` | Yes | — | None | Street address |
| `address.city` | `String` | Yes | — | None | City |
| `address.postalCode` | `String` | Yes | — | None | Postal / ZIP code |
| `address.country` | `String` | Yes | — | None | Country |
| `paymentId` | `String` | No | — | Not unique, not required | Razorpay `pay_*` ID or `bypass_txn_*` |
| `status` | `String` | No | `'Pending'` | `enum: ['Pending', 'Shipped', 'Delivered']` | Fulfillment status (no `Cancelled` / `Returned` / `Refunded`) |
| `createdAt` | `Date` | Auto | Auto | `timestamps: true` | Order placement time |
| `updatedAt` | `Date` | Auto | Auto | `timestamps: true` | Last status update time |

**Missing fields:** `paymentStatus` (`Paid`/`Unpaid`/`Failed`/`Refunded`), `razorpayOrderId`, `paymentMethod`, `items[].name`, `items[].imageUrl` (needed to render history even if product is deleted), `taxAmount`, `shippingFee`, `discountAmount`, `couponCode`, `trackingNumber`, `deliveredAt`, `cancelledAt`, `refundId`.

---

### 3.4 `Review` (Orphaned / Unused) — [Review.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/models/Review.js)
Collection name: `reviews` (never created in practice unless inserted externally).

| Field | Type | Required | Default | Constraints / Indexes | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Auto | Auto | Primary key index | Unique review identifier |
| `productId` | `ObjectId` | Yes | — | `ref: 'Product'` | Product reviewed |
| `userId` | `ObjectId` | Yes | — | `ref: 'User'` | Reviewer |
| `name` | `String` | Yes | — | None | Reviewer display name |
| `rating` | `Number` | Yes | — | `min: 1, max: 5` | Star rating |
| `comment` | `String` | Yes | — | None | Review text |
| `createdAt` | `Date` | Auto | Auto | `timestamps: true` | Review timestamp |
| `updatedAt` | `Date` | Auto | Auto | `timestamps: true` | Update timestamp |

**Status:** Completely unused. No controller imports `Review`.

---

## 4. Missing Collections (Expected in Full/Multi-Vendor E-Commerce)

No schemas exist for: `Cart`, `Category`, `Brand`, `Coupon`, `Payment` / `Transaction`, `Refund`, `ReturnRequest`, `Seller` / `Vendor`, `Payout`, `Commission`, `Notification`, `Wishlist`, `Wallet`, `Address`, `AuditLog`, or `SiteConfig`.

---

## 5. Seed Data (`backend/seed.js`)

When `npm run seed` executes:
1. Deletes **all** documents in `User` and `Product` (`User.deleteMany()`, `Product.deleteMany()`).
   - **Caveat:** Does **NOT** delete `Order` or `Review`, so re-seeding leaves existing `Order` records pointing to deleted `userId` and `productId` values!
2. Inserts 1 Admin user:
   - `name`: `'Admin User'`
   - `email`: `'admin@shopnest.com'`
   - `password`: `'password123'` (bcrypt-hashed with salt rounds = 10)
   - `role`: `'admin'`
3. Inserts 4 sample products (using Unsplash URLs):
   - *Wireless Noise-Cancelling Headphones* — Electronics — `299.99` — Stock `15`
   - *Minimalist Modern Chair* — Furniture — `150.00` — Stock `30`
   - *Professional DSLR Camera* — Electronics — `1199.99` — Stock `8`
   - *Classic White Sneakers* — Clothing — `85.00` — Stock `50`

---

## 6. Indexing Summary

Only MongoDB's default `_id` indexes and `User.email` (`unique: true`) index exist. There are **no** custom indexes on `Order.userId`, `Order.status`, `Order.createdAt`, `Product.category`, `Product.name` (text search), or `Review.productId`. For large datasets, `getMyOrders` (`Order.find({ userId })`) and `getAdminStats` (`Order.find({})` loaded entirely into Node memory) would degrade significantly.
