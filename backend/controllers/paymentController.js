const Razorpay = require('razorpay');
const crypto = require('crypto');

const isConfigured = (value) => Boolean(value && !value.startsWith('your_'));

const createOrder = async (req, res) => {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!isConfigured(keyId) || !isConfigured(keySecret)) {
      return res.status(503).json({
        message: 'Razorpay test keys are not configured in backend/.env'
      });
    }

    const amountInRupees = Number(req.body.amount);
    if (!Number.isFinite(amountInRupees) || amountInRupees <= 0) {
      return res.status(400).json({ message: 'Invalid payment amount' });
    }

    const instance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    // Razorpay accepts integer amount in paise (1 INR = 100 paise)
    const options = {
      amount: Math.round(amountInRupees * 100),
      currency: 'INR',
      receipt: `shopnest_${Date.now()}`
    };

    const order = await instance.orders.create(options);
    if (!order) {
      return res.status(500).json({ message: 'Failed to create Razorpay order' });
    }

    // Return public Key ID only (never return KEY_SECRET)
    res.json({ ...order, keyId });
  } catch (error) {
    console.error('Razorpay createOrder error:', error?.error?.description || error.message);
    res.status(500).json({
      message: error?.error?.description || 'Failed to initialize Razorpay order'
    });
  }
};

const verifyPayment = async (req, res) => {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!isConfigured(keySecret)) {
      return res.status(503).json({
        message: 'Razorpay test secret is not configured in backend/.env'
      });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Missing Razorpay verification parameters' });
    }

    const sign = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSign = crypto
      .createHmac('sha256', keySecret)
      .update(sign)
      .digest('hex');

    const expectedBuf = Buffer.from(expectedSign, 'hex');
    const receivedBuf = Buffer.from(String(razorpay_signature), 'hex');
    const isValid =
      expectedBuf.length === receivedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, receivedBuf);

    if (isValid) {
      return res.status(200).json({ message: 'Payment verified successfully' });
    }

    return res.status(400).json({ message: 'Invalid signature sent!' });
  } catch (error) {
    console.error('Razorpay verifyPayment error:', error.message);
    res.status(500).json({ message: 'Payment verification failed' });
  }
};

module.exports = { createOrder, verifyPayment };
