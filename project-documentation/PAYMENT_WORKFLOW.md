# ShopNest — Payment Gateway Deep Dive (Razorpay)

## 1. Gateway Identified

- **Provider:** **Razorpay**
- **Backend SDK:** `razorpay ^2.9.6` ([paymentController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/paymentController.js))
- **Frontend Checkout Script:** `https://checkout.razorpay.com/v1/checkout.js` loaded in [index.html](file:///d:/Full%20stack/shopnest-ecommerce/frontend/public/index.html#L16)
- **Currency Configured:** `INR` (Indian Rupees, paise = `amount * 100`)

---

## 2. Actual End-to-End Payment Sequence

```mermaid
sequenceDiagram
    actor Buyer
    participant UI as Checkout.jsx
    participant RzpModal as Razorpay Checkout.js
    participant PayAPI as /api/payment (paymentController.js)
    participant RzpSrv as Razorpay Servers
    participant OrderAPI as /api/orders (orderController.js)
    participant DB as MongoDB (Order)
    participant Mail as Gmail SMTP

    Buyer->>UI: Fill shipping address & click "Pay Now"
    UI->>UI: Check `if (!user)` -> alert & /login
    UI->>PayAPI: POST /api/payment/order { amount: totalPrice } (NO Auth header)
    PayAPI->>RzpSrv: instance.orders.create({ amount: amount*100, currency: "INR" })

    alt Razorpay order creation fails (e.g. unconfigured keys)
        PayAPI-->>UI: 500 error
        UI->>Buyer: window.confirm("Use Student Bypass Mode?")
        Buyer->>UI: OK
        UI->>OrderAPI: POST /api/orders { paymentId: "bypass_txn_<timestamp>" }
        OrderAPI->>DB: Save Order
        OrderAPI->>Mail: Send Order Confirmation email ($)
        UI->>Buyer: clearCart() & navigate('/ordersuccess')
    else Razorpay order created
        RzpSrv-->>PayAPI: { id, amount, currency, ... }
        PayAPI-->>UI: 200 Order JSON
        UI->>RzpModal: new window.Razorpay({ key: 'rzp_test_dummykey123', ... }).open()
        Buyer->>RzpModal: Complete payment
        RzpModal-->>UI: handler({ razorpay_order_id, razorpay_payment_id, razorpay_signature })
        UI->>PayAPI: POST /api/payment/verify (NO Auth header)
        PayAPI->>PayAPI: HMAC-SHA256(order_id + "|" + payment_id, RAZORPAY_KEY_SECRET)
        PayAPI-->>UI: 200 { message: "Payment verified successfully" } (NO DB update)
        UI->>OrderAPI: POST /api/orders (with Bearer token, paymentId: razorpay_payment_id)
        OrderAPI->>DB: Save Order (does NOT re-verify payment or decrement stock)
        OrderAPI->>Mail: Send Order Confirmation email ($)
        OrderAPI-->>UI: 201 Created Order
        UI->>Buyer: clearCart() & navigate('/ordersuccess')
    end
```

---

## 3. Step-by-Step Breakdown of the 10 Required Questions

### 1. How a buyer initiates payment
In [Checkout.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/Checkout.jsx#L112-L120), submitting the shipping form calls `handleSubmit()`, checks `if (!user)` (alerts and redirects to `/login`), and invokes `handlePayment()`.

### 2. How the frontend communicates with the backend
Uses native `fetch()` calls (proxied to `http://localhost:5000` in dev):
1. `POST /api/payment/order` with `{ amount: totalPrice }` (**no JWT header**)
2. `POST /api/payment/verify` with the Razorpay callback `response` (**no JWT header**)
3. `POST /api/orders` with `{ items: cartItems, totalAmount: totalPrice, address, paymentId }` (**with `Authorization: Bearer <token>`**)

### 3. How payment orders are created
In [paymentController.js](file:///d:/Full%20stack/shopnest-ecommerce/backend/controllers/paymentController.js#L4-L23):
- Instantiates `new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET })` on each request.
- Passes `{ amount: req.body.amount * 100, currency: "INR" }`.
- **Bugs:**
  - Does **not** round `amount * 100` (floating point numbers like `299.99 * 100` can fail Razorpay's strict integer check).
  - Does **not** calculate `amount` from database product prices.
  - Does **not** set `receipt` or `notes`.
  - Does **not** persist the Razorpay order in MongoDB.

### 4. How the gateway processes payment
`Checkout.jsx` creates `new window.Razorpay(options)` and calls `rzp1.open()`.
- **CRITICAL Bug ([Checkout.jsx:39](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/Checkout.jsx#L39)):** `key: 'rzp_test_dummykey123'` is **hardcoded** in the frontend! Even if valid Razorpay test keys are placed in `backend/.env`, the Razorpay modal will fail because the frontend key does not match the backend's `RAZORPAY_KEY_ID`.
- **Hardcoded prefill contact:** `contact: '9999999999'`.

### 5. How payment verification works
`POST /api/payment/verify` computes:
```js
const sign = razorpay_order_id + "|" + razorpay_payment_id;
const expectedSign = crypto
  .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
  .update(sign.toString())
  .digest("hex");
```
If `razorpay_signature === expectedSign`, returns `200 { message: "Payment verified successfully" }`; otherwise `400 { message: "Invalid signature sent!" }`.
- **Security gaps:** Uses `===` instead of `crypto.timingSafeEqual`, does not check `razorpay_payment_id` against Razorpay's API for `captured` status or amount, and does not save the verified state to MongoDB.

### 6. How webhooks work
**NOT IMPLEMENTED.** There is no webhook route, no raw body signature check (`X-Razorpay-Signature`), and no webhook secret env variable.

### 7. How successful payments update orders
They **don't** update an existing order — instead, **only after** `verifyRes.ok` is true in the browser does the frontend send `POST /api/orders` to **create** the order for the first time with `paymentId: response.razorpay_payment_id`.
- **Risk:** If the buyer's browser closes/loses connection *after* Razorpay deducts money but *before* `POST /api/orders` completes, **the buyer is charged with NO order created in MongoDB!**

### 8. How failed payments are handled
- If `POST /api/payment/order` fails (`!orderRes.ok`): prompts the user to use **Student Bypass Mode** (`bypassPayment()`), or shows `alert("Payment failed to initialize")`.
- If `verifyRes` fails: shows `alert('Payment verification failed')`.
- If `saveOrderRes` fails: shows `alert('Order saving failed')` (even though payment already succeeded!).
- **Missing:** There is **no** `rzp1.on('payment.failed', ...)` listener, no `Failed` order status, and no retry flow.

### 9. How refunds are processed
**NOT IMPLEMENTED.** No Razorpay `payments.refund()` call, no backend route, no admin button, and no refund tracking schema — despite [ReturnPolicy.jsx](file:///d:/Full%20stack/shopnest-ecommerce/frontend/src/pages/ReturnPolicy.jsx#L31) describing a 5–7 business day Razorpay refund flow.

### 10. How sellers receive their earnings
**NOT IMPLEMENTED.** ShopNest is a single-vendor store with no sellers, no Razorpay Route / transfers, no commission split, and no payouts.

---

## 4. Implemented vs. Missing Payment Features

| Capability | Status |
| :--- | :--- |
| Razorpay SDK order creation (`INR`) | Implemented (unprotected, unrounded amount) |
| Razorpay Checkout.js modal integration | Broken (hardcoded dummy key in `Checkout.jsx`) |
| HMAC-SHA256 signature verification | Implemented (stateless, no DB persistence, `===` compare) |
| Student Bypass Mode (test fallback) | Implemented (insecure for production) |
| Order confirmation email after payment | Implemented (wrong `$` currency symbol) |
| Server-side amount calculation | **Missing** |
| Server-side `paymentId` verification on order save | **Missing** |
| Pre-payment `Pending`/`Unpaid` order record | **Missing** |
| Razorpay Webhooks | **Missing** |
| Payment failure event listener (`payment.failed`) | **Missing** |
| Payment records / transaction log collection | **Missing** |
| Refunds | **Missing** |
| Seller split / payouts | **Missing** |
