const Order = require('../models/Order');
const sendEmail = require('../utils/sendEmail');
const { escapeHtml, buildCartivoEmail } = sendEmail;

const addOrderItems = async (req, res) => {
  try {
    const { items, totalAmount, address, paymentId } = req.body;
    if (items && items.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    } else {
      const order = new Order({
        userId: req.user._id,
        items,
        totalAmount,
        address,
        paymentId
      });
      const createdOrder = await order.save();

      // Send Order Confirmation Email
      const totalFormatted = Number(totalAmount).toFixed(2);
      const paymentRow = paymentId
        ? `<p style="margin:6px 0;"><strong>Payment ID:</strong> <span style="color:#ea580c;">${escapeHtml(paymentId)}</span></p>`
        : '';

      const message = buildCartivoEmail({
        title: 'Order Confirmed!',
        subtitle: 'Thank you for shopping with Cartivo.',
        bodyHtml: `
          <p style="margin:0 0 16px;">Hello <strong>${escapeHtml(req.user.name)}</strong>,</p>
          <p style="margin:0 0 18px;">Your order has been placed successfully and is now being prepared.</p>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:18px 20px;margin:0 0 18px;">
            <p style="margin:6px 0;"><strong>Order ID:</strong> ${escapeHtml(createdOrder._id)}</p>
            ${paymentRow}
            <p style="margin:6px 0;"><strong>Total Paid:</strong> <span style="color:#059669;font-weight:700;">₹${totalFormatted}</span></p>
            <p style="margin:6px 0;"><strong>Delivery Status:</strong> Pending</p>
            <p style="margin:6px 0;"><strong>Shipping Address:</strong> ${escapeHtml(address.fullName)}, ${escapeHtml(address.street)}, ${escapeHtml(address.city)} - ${escapeHtml(address.postalCode)}, ${escapeHtml(address.country)}</p>
          </div>
          <p style="margin:0;color:#64748b;font-size:14px;">We will email you again as soon as your order status updates.</p>
        `
      });

      await sendEmail({
        email: req.user.email,
        subject: 'Cartivo — Order Confirmation',
        message
      });

      res.status(201).json(createdOrder);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).populate('userId', 'id name');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('userId', 'name email');
    if (order) {
      const previousStatus = order.status;
      const nextStatus = req.body.status || order.status;
      order.status = nextStatus;
      const updatedOrder = await order.save();

      if (nextStatus !== previousStatus && order.userId && order.userId.email) {
        const isDelivered = nextStatus === 'Delivered';
        const isShipped = nextStatus === 'Shipped';
        const badgeColor = isDelivered ? '#059669' : isShipped ? '#2563eb' : '#d97706';
        const badgeBg = isDelivered ? '#ecfdf5' : isShipped ? '#eff6ff' : '#fffbeb';
        const subject = isDelivered
          ? 'Cartivo — Your Order Has Been Delivered!'
          : isShipped
            ? 'Cartivo — Your Order Has Shipped!'
            : `Cartivo — Order Status Updated to ${nextStatus}`;
        const statusLead = isDelivered
          ? 'Great news! Your order has been delivered. We hope you love your purchase!'
          : isShipped
            ? 'Your order is on the way! It has been shipped to your delivery address.'
            : `Your order status has been updated to ${nextStatus}.`;

        const statusMessage = buildCartivoEmail({
          title: isDelivered ? 'Order Delivered!' : isShipped ? 'Order Shipped!' : 'Order Status Updated',
          subtitle: `Order #${String(order._id).slice(-8)}`,
          bodyHtml: `
            <p style="margin:0 0 16px;">Hello <strong>${escapeHtml(order.userId.name)}</strong>,</p>
            <p style="margin:0 0 18px;">${escapeHtml(statusLead)}</p>
            <div style="background:${badgeBg};border:1px solid ${badgeColor}33;border-radius:12px;padding:16px 20px;text-align:center;margin:0 0 18px;">
              <div style="font-size:12px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;color:#64748b;margin-bottom:4px;">Current Status</div>
              <div style="font-size:20px;font-weight:800;color:${badgeColor};">${escapeHtml(nextStatus)}</div>
            </div>
            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 18px;margin:0 0 18px;">
              <p style="margin:5px 0;"><strong>Order ID:</strong> ${escapeHtml(order._id)}</p>
              <p style="margin:5px 0;"><strong>Total:</strong> ₹${Number(order.totalAmount).toFixed(2)}</p>
              <p style="margin:5px 0;"><strong>Shipping To:</strong> ${escapeHtml(order.address.street)}, ${escapeHtml(order.address.city)}, ${escapeHtml(order.address.country)}</p>
            </div>
            <p style="margin:0;color:#64748b;font-size:14px;">Thank you for shopping with Cartivo!</p>
          `
        });

        await sendEmail({
          email: order.userId.email,
          subject,
          message: statusMessage
        });
      }

      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addOrderItems, getMyOrders, getOrders, updateOrderStatus };
