import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import CartivoLogo from '../components/CartivoLogo';
import '../styles/admin.css';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }

    const fetchStats = async () => {
      try {
        const res = await fetch('/api/analytics', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        const data = await res.json();
        if (res.ok) {
          setStats(data);
        } else {
          if (res.status === 401) {
            navigate('/login');
          }
          setStats({ totalOrders: 0, totalProducts: 0, totalUsers: 0, totalRevenue: 0 });
        }
      } catch (error) {
        console.error(error);
      }
    };
    fetchStats();
  }, [user, navigate]);

  return (
    <div className="admin-dashboard-wrap">
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '6px' }}>
        <CartivoLogo size={40} showText={false} />
        <h2 style={{ margin: 0 }}>Cartivo Admin Dashboard</h2>
      </div>
      <p style={{ color: 'var(--text-muted)', marginBottom: '28px', fontSize: '1.05rem' }}>
        Welcome back, <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{user?.name}</span>
      </p>

      {stats ? (
        <div className="admin-stats-grid">
          <div className="admin-stat-card">
            <h4>Total Orders</h4>
            <div className="admin-stat-number">{stats.totalOrders}</div>
          </div>
          <div className="admin-stat-card">
            <h4>Total Products</h4>
            <div className="admin-stat-number">{stats.totalProducts}</div>
          </div>
          <div className="admin-stat-card">
            <h4>Total Users</h4>
            <div className="admin-stat-number">{stats.totalUsers}</div>
          </div>
          <div className="admin-stat-card">
            <h4>Total Revenue</h4>
            <div className="admin-stat-number">₹{stats.totalRevenue.toFixed(2)}</div>
          </div>
        </div>
      ) : null}

      <div className="admin-controls-box">
        <h3>Administrative Controls</h3>
        <div className="admin-controls-actions">
          <button type="button" className="btn" onClick={() => navigate('/admin/add-product')}>+ Add Product</button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/admin/products')}>Manage Products</button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/admin/orders')}>Manage Orders</button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/admin/users')}>Users Directory</button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
