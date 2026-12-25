# ShopNest — Buyer & Guest Workflows

## Workflow 1: Guest Visits Website → Registers → Logs In

```mermaid
flowchart LR
    A["Guest visits /"] --> B["Home.jsx fetches\nGET /api/products"]
    B --> C["Shows first 4 products\n(ProductCard.jsx)"]
    C --> D["Clicks 'Login' in Navbar\n-> /login -> /register"]
    D --> E["Register.jsx submits\nPOST /api/auth/register"]
    E --> F["authController.registerUser\nhashes pw, saves User,\nsends mock OTP email"]
    F --> G["Returns { _id, name, email,\nrole: 'user', token }"]
    G --> H["AuthContext.login()\nsaves to localStorage('userInfo')"]
    H --> I["Redirects to /"]
```

### Actual Code Trace
1. **Home Page ([Home.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/Home.jsx)):** Calls `fetch('/api/products')` and stores `data.slice(0, 4)`.
2. **Registration ([Register.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/Register.jsx)):** Sends `{ name, email, password }` to `POST /api/auth/register`.
3. **Backend ([authController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/authController.js)):**
   - Checks duplicate email (`User.findOne({ email })`).
   - Hashes password with `bcrypt.hash(password, salt)`.
   - Creates `User` with default `role: 'user'`.
   - Generates a random 6-digit mock OTP and awaits `sendEmail(...)` (silently logs error if Gmail SMTP is unconfigured).
   - **Immediately returns a 30-day JWT** — OTP is **never verified**.
4. **Frontend Session ([AuthContext.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/context/AuthContext.jsx)):** Calls `login(data)` storing user info and token in `localStorage`.
5. **Login ([Login.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/Login.jsx)):** Sends `{ email, password }` to `POST /api/auth/login`, compares hash with `bcrypt.compare`, and stores the returned user+JWT in `localStorage`.

### Missing Steps vs. Typical Production App
- No OTP verification screen or backend verification endpoint.
- No password confirmation field or strength indicator.
- No email format validation or case-insensitive email handling.
- No "Forgot Password / Reset Password" flow.

---

## Workflow 2: Buyer → Searches Product → Adds to Cart → Checkout → Pays → Receives Order

### Step-by-Step Trace
1. **Browse & Search ([Shop.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/Shop.jsx)):**
   - Calls `GET /api/products` once on mount.
   - Filters **in the browser** using `p.name.toLowerCase().includes(search.toLowerCase())`.
   - *Missing:* Category filter, price range, sorting, pagination, server-side search.
2. **View Product ([ProductDetail.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/ProductDetail.jsx)):**
   - Calls `GET /api/products/:id`.
   - Displays breadcrumb (`Home / Shop / category / name`), image, price (`₹`), description, and stock status.
   - *Missing:* Reviews, ratings, variant selector (size/color), quantity picker, stock-disabled button (button stays clickable even when `stock === 0`).
3. **Add to Cart ([cartSlice.js](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/redux/cartSlice.js)):**
   - Dispatches `addToCart({ productId, name, price, imageUrl, qty: 1 })`.
   - Persists array to `localStorage.getItem('cartItems')`.
   - *Bug:* If the product is already in the cart, `addToCart` **replaces** it with `action.payload` (`qty: 1`) instead of incrementing quantity!
4. **Apply Coupon:** **Not Found.** No coupon input, API, or discount calculation exists.
5. **Manage Cart ([Cart.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/Cart.jsx)):**
   - Adjust qty (`+`/`-`, minimum `1`, no max stock cap), remove items, view sum `item.price * item.qty`.
   - Clicks **"Proceed to Checkout"** → navigates to `/checkout` (even guests can navigate here before hitting Pay Now).
6. **Checkout & Payment ([Checkout.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/Checkout.jsx)):**
   - User types shipping address (`fullName`, `street`, `city`, `postalCode`, `country`). No saved addresses, no shipping option, no tax calculation.
   - On submit, checks `if (!user)` → alerts and redirects to `/login`.
   - Calls `POST /api/payment/order` → either opens Razorpay modal (bug: hardcoded `'rzp_test_dummykey123'`) **or** falls back to Student Bypass Mode if backend fails.
   - Calls `POST /api/payment/verify` (HMAC check only; no DB write).
   - Calls `POST /api/orders` with `{ items: cartItems, totalAmount: totalPrice, address, paymentId }` and `Authorization: Bearer <token>`.
7. **Order Save & Email ([orderController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/orderController.js)):**
   - Saves `Order` with `status: 'Pending'`.
   - **Does NOT** decrement `Product.stock`, **does NOT** recalculate prices, **does NOT** verify `paymentId`.
   - Sends Order Confirmation email (bug: formats total with `$` instead of `₹`).
8. **Success & History ([OrderSuccess.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/OrderSuccess.jsx), [Profile.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/Profile.jsx)):**
   - Dispatches `clearCart()` and navigates to `/ordersuccess`.
   - On `/profile`, fetches `GET /api/orders/myorders` and displays order ID, date, total (`₹`), and status badge (`Pending`, `Shipped`, `Delivered`).

---

## Workflow 3: Buyer Requests Cancellation / Return → Refund

**STATUS: NOT IMPLEMENTED.**

- **Cancellation:** No cancel button in `Profile.jsx`, no `Cancelled` status in `Order.js` enum, no cancel API route.
- **Returns:** Only a static text page exists at `/return` ([ReturnPolicy.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/ReturnPolicy.jsx)) promising 30-day returns and 5–7 day Razorpay refunds.
- **Refunds:** No refund model, Razorpay refund call, or admin processing UI exists.

---

## Workflow 4: Order Status Lifecycle (Actual)

```mermaid
stateDiagram-v2
    [*] --> Pending : POST /api/orders
    Pending --> Shipped : Admin PUT /api/orders/:id/status
    Shipped --> Delivered : Admin PUT /api/orders/:id/status
    Delivered --> Pending : Allowed (no transition guard!)
    Pending --> Delivered : Allowed (no transition guard!)
```

Note: `updateOrderStatus` in `orderController.js` performs **no state transition validation** — any status in `['Pending', 'Shipped', 'Delivered']` can be overwritten with any other status in the enum.
