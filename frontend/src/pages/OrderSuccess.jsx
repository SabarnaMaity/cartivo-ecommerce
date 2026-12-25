import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import CartivoLogo from '../components/CartivoLogo';

const OrderSuccess = () => {
  const { state } = useLocation();

  return (
    <div className="order-success-card">
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
        <CartivoLogo size={42} showText={false} />
      </div>
      <h2 style={{ fontSize: '2.2rem', marginBottom: '14px', background: 'none', WebkitTextFillColor: 'var(--success)', color: 'var(--success)' }}>
        Payment Successful!
      </h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: '1.08rem', marginBottom: '26px', lineHeight: '1.6' }}>
        Thank you for shopping with Cartivo. We have received your order and will process it shortly.
      </p>
      {state && (state.orderId || state.paymentId) && (
        <div className="order-success-details">
          {state.orderId && (
            <p>Order ID: <strong style={{ color: 'var(--text-primary)' }}>{state.orderId}</strong></p>
          )}
          {state.paymentId && (
            <p>Payment ID: <strong style={{ color: 'var(--accent)' }}>{state.paymentId}</strong></p>
          )}
          {typeof state.totalAmount === 'number' && (
            <p>Amount Paid: <strong style={{ color: 'var(--success)' }}>₹{state.totalAmount.toFixed(2)}</strong></p>
          )}
        </div>
      )}
      <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link to="/profile" className="btn btn-secondary">View Orders</Link>
        <Link to="/shop" className="btn">Continue Shopping</Link>
      </div>
    </div>
  );
};

export default OrderSuccess;
