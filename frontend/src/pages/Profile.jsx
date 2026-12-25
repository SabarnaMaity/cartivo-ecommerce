import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Profile = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    const fetchMyOrders = async () => {
      try {
        const res = await fetch('/api/orders/myorders', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        const data = await res.json();
        if (res.ok) {
          setOrders(Array.isArray(data) ? data : []);
        } else {
          if (res.status === 401) {
            logout();
            navigate('/login');
          }
          setOrders([]);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchMyOrders();
  }, [user, navigate, logout]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div>
          <h2 style={{ marginBottom: '10px' }}>My Profile</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.08rem', marginBottom: '5px' }}>
            <strong>Name:</strong> {user.name}
          </p>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.08rem', marginBottom: '6px' }}>
            <strong>Email:</strong> {user.email}
          </p>
          <span className="profile-role-badge">Account Type: {user.role.toUpperCase()}</span>
        </div>
        <button type="button" onClick={handleLogout} className="btn btn-danger">Logout</button>
      </div>

      <h3 style={{ color: 'var(--accent)', marginBottom: '20px', fontSize: '1.45rem' }}>Order History</h3>
      {loading ? null : orders.length === 0 ? (
        <div className="profile-empty-box">
          <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>You haven't placed any orders yet.</p>
          <Link to="/shop" className="btn">Start Shopping</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '18px' }}>
          {orders.map((order) => {
            const pid = order.paymentId || '';
            const isBypass = pid.startsWith('bypass_txn_');
            const isRazorpay = pid.startsWith('pay_');
            const isPaid = Boolean(pid) && !isBypass;

            const payLabel = isRazorpay
              ? 'Paid (Razorpay)'
              : isBypass
                ? 'Test Bypass'
                : isPaid
                  ? 'Paid'
                  : 'Unpaid';

            const payBg = isPaid
              ? 'var(--success-soft)'
              : isBypass
                ? 'var(--accent-soft)'
                : 'var(--danger-soft)';

            const payColor = isPaid
              ? 'var(--success)'
              : isBypass
                ? 'var(--accent)'
                : 'var(--danger)';

            const deliveryBg = order.status === 'Delivered'
              ? 'var(--success-soft)'
              : order.status === 'Shipped'
                ? 'var(--info-soft)'
                : 'var(--warning-soft)';

            const deliveryColor = order.status === 'Delivered'
              ? 'var(--success)'
              : order.status === 'Shipped'
                ? 'var(--info)'
                : 'var(--warning)';

            return (
              <div key={order._id} className="profile-order-card">
                <div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '5px' }}>
                    Order ID: <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{order._id}</span>
                  </p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '5px' }}>
                    Placed On: <span style={{ color: 'var(--text-primary)' }}>{new Date(order.createdAt).toLocaleDateString()}</span>
                  </p>
                  {order.paymentId && (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '5px' }}>
                      Payment ID: <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{order.paymentId}</span>
                    </p>
                  )}
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    Total: <strong style={{ color: 'var(--success)' }}>₹{order.totalAmount.toFixed(2)}</strong>
                  </p>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                  <span style={{ background: payBg, color: payColor, padding: '7px 14px', borderRadius: '999px', fontWeight: 700, fontSize: '0.86rem' }}>
                    {payLabel}
                  </span>
                  <span style={{ background: deliveryBg, color: deliveryColor, padding: '7px 14px', borderRadius: '999px', fontWeight: 700, fontSize: '0.86rem' }}>
                    Delivery: {order.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Profile;
