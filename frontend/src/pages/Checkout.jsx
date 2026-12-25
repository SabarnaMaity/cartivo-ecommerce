import React, { useState, useContext } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { clearCart } from '../redux/cartSlice';

const Checkout = () => {
  const { user } = useContext(AuthContext);
  const toast = useToast();
  const cartItems = useSelector((state) => state.cart.cartItems);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    fullName: '', street: '', city: '', postalCode: '', country: ''
  });
  const [loading, setLoading] = useState(false);

  const totalPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);

  const saveOrder = async (paymentId) => {
    const saveOrderRes = await fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user.token}`
      },
      body: JSON.stringify({
        items: cartItems,
        totalAmount: totalPrice,
        address,
        paymentId
      })
    });
    const savedOrder = await saveOrderRes.json().catch(() => ({}));

    if (saveOrderRes.ok) {
      dispatch(clearCart());
      toast.success('Order placed successfully!', { title: 'Order Confirmed' });
      navigate('/ordersuccess', {
        state: {
          orderId: savedOrder._id,
          paymentId,
          totalAmount: totalPrice
        }
      });
    } else {
      toast.error(savedOrder.message || 'Order saving failed', { title: 'Order Error' });
    }
  };

  const handlePayment = async () => {
    setLoading(true);
    try {
      const orderRes = await fetch('/api/payment/order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`
        },
        body: JSON.stringify({ amount: totalPrice })
      });
      const orderData = await orderRes.json().catch(() => ({}));

      if (!orderRes.ok) {
        if (orderRes.status === 401) {
          toast.warning('Session expired. Please login again.', { title: 'Session Expired' });
          navigate('/login');
          return;
        }

        if (orderRes.status === 503) {
          const fallback = window.confirm(
            'Razorpay test keys are not configured in backend/.env. Use Student Bypass Mode to place a test order?'
          );
          if (fallback) {
            await bypassPayment();
          }
          return;
        }

        toast.error(orderData.message || 'Payment failed to initialize', { title: 'Payment Error' });
        return;
      }

      const razorpayKey = orderData.keyId || process.env.REACT_APP_RAZORPAY_KEY_ID;
      if (!razorpayKey) {
        toast.error('Razorpay Key ID is missing.', { title: 'Configuration Error' });
        return;
      }

      if (!window.Razorpay) {
        toast.error('Razorpay Checkout script failed to load. Please check your internet connection.', { title: 'Payment Unavailable' });
        return;
      }

      const options = {
        key: razorpayKey,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Cartivo',
        description: 'Cartivo Test Mode Order',
        order_id: orderData.id,
        handler: async function (response) {
          try {
            const verifyRes = await fetch('/api/payment/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${user.token}`
              },
              body: JSON.stringify(response)
            });
            const verifyData = await verifyRes.json().catch(() => ({}));

            if (verifyRes.ok) {
              await saveOrder(response.razorpay_payment_id);
            } else {
              toast.error(verifyData.message || 'Payment verification failed', { title: 'Verification Failed' });
            }
          } catch (err) {
            console.error(err);
            toast.error('Error verifying payment. Please try again.', { title: 'Verification Error' });
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          }
        },
        prefill: {
          name: address.fullName,
          email: user?.email,
          contact: '9999999999'
        },
        theme: {
          color: '#f97316'
        }
      };

      const rzp1 = new window.Razorpay(options);
      rzp1.on('payment.failed', function (response) {
        setLoading(false);
        const reason = response?.error?.description || 'Payment was declined or cancelled.';
        toast.error(reason, { title: 'Payment Failed', duration: 5500 });
      });
      rzp1.open();
      return;
    } catch (error) {
      console.error(error);
      toast.error('Network error while connecting to payment server.', { title: 'Connection Error' });
    } finally {
      setLoading(false);
    }
  };

  const bypassPayment = async () => {
    await saveOrder('bypass_txn_' + Date.now());
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!user) {
      toast.warning('Please login first to complete checkout.', { title: 'Login Required' });
      navigate('/login');
      return;
    }
    if (cartItems.length === 0 || totalPrice <= 0) {
      toast.warning('Your cart is empty. Add a product before checking out.', { title: 'Empty Cart' });
      navigate('/shop');
      return;
    }
    handlePayment();
  };

  return (
    <div className="checkout-container">
      <h2>Checkout</h2>
      <div className="checkout-content">
        <form onSubmit={handleSubmit} className="shipping-form">
          <h3>Shipping Address</h3>
          <input type="text" placeholder="Full Name" required value={address.fullName} onChange={(e) => setAddress({...address, fullName: e.target.value})} />
          <input type="text" placeholder="Street" required value={address.street} onChange={(e) => setAddress({...address, street: e.target.value})} />
          <input type="text" placeholder="City" required value={address.city} onChange={(e) => setAddress({...address, city: e.target.value})} />
          <input type="text" placeholder="Postal Code" required value={address.postalCode} onChange={(e) => setAddress({...address, postalCode: e.target.value})} />
          <input type="text" placeholder="Country" required value={address.country} onChange={(e) => setAddress({...address, country: e.target.value})} />
          <div className="checkout-summary">
            <h4>Total to Pay: ₹{totalPrice.toFixed(2)}</h4>
            <button type="submit" className="btn" disabled={loading}>
              {loading ? 'Opening Payment...' : 'Pay Now'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
