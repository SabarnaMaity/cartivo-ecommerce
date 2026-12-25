import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartivoAI from './components/CartivoAI';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import OrderSuccess from './pages/OrderSuccess';
import About from './pages/About';
import Disclaimer from './pages/Disclaimer';
import ReturnPolicy from './pages/ReturnPolicy';
import AdminDashboard from './admin/AdminDashboard';
import AddProduct from './admin/AddProduct';
import AdminProducts from './admin/AdminProducts';
import EditProduct from './admin/EditProduct';
import AdminOrders from './admin/AdminOrders';
import AdminUsers from './admin/AdminUsers';

const PAGE_TITLES = {
  '/': 'Cartivo — Everything You Love, Just a Click Away',
  '/shop': 'Shop | Cartivo',
  '/cart': 'Shopping Cart | Cartivo',
  '/checkout': 'Checkout | Cartivo',
  '/login': 'Login | Cartivo',
  '/register': 'Create Account | Cartivo',
  '/profile': 'My Profile | Cartivo',
  '/ordersuccess': 'Order Confirmed | Cartivo',
  '/about': 'About Us — Sabarna Maity | Cartivo',
  '/disclaimer': 'Disclaimer | Cartivo',
  '/return': 'Return Policy | Cartivo',
  '/admin': 'Admin Dashboard | Cartivo',
  '/admin/add-product': 'Add Product | Cartivo Admin',
  '/admin/products': 'Manage Products | Cartivo Admin',
  '/admin/orders': 'Manage Orders | Cartivo Admin',
  '/admin/users': 'User Directory | Cartivo Admin'
};

const PageTitleManager = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    if (PAGE_TITLES[pathname]) {
      document.title = PAGE_TITLES[pathname];
    } else if (pathname.startsWith('/product/')) {
      document.title = 'Product Details | Cartivo';
    } else if (pathname.startsWith('/admin/edit-product/')) {
      document.title = 'Edit Product | Cartivo Admin';
    } else {
      document.title = 'Cartivo — Everything You Love, Just a Click Away';
    }
  }, [pathname]);

  return null;
};

function App() {
  return (
    <Router>
      <PageTitleManager />
      <Navbar />
      <div className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/ordersuccess" element={<OrderSuccess />} />
          <Route path="/about" element={<About />} />
          <Route path="/disclaimer" element={<Disclaimer />} />
          <Route path="/return" element={<ReturnPolicy />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/add-product" element={<AddProduct />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/edit-product/:id" element={<EditProduct />} />
          <Route path="/admin/orders" element={<AdminOrders />} />
          <Route path="/admin/users" element={<AdminUsers />} />
        </Routes>
      </div>
      <Footer />
      <CartivoAI />
    </Router>
  );
}

export default App;
