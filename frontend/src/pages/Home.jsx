import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/products');
        const data = await res.json();
        setProducts(Array.isArray(data) ? data.slice(0, 4) : []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  return (
    <div className="home-container">
      <div className="hero-banner">
        <span className="hero-badge">Modern Marketplace Experience</span>
        <h1>Welcome to <span>Cartivo</span></h1>
        <p>Everything You Love, Just a Click Away.</p>
        <div className="hero-actions">
          <Link to="/shop" className="btn">Start Shopping</Link>
          <Link to="/about" className="btn btn-outline">Meet the Developer</Link>
        </div>
      </div>

      <div className="section-header-row">
        <h2>Featured Products</h2>
        <Link to="/shop" className="btn btn-secondary">View All Products</Link>
      </div>

      {loading ? null : products.length === 0 ? (
        <div className="empty-state-box">No featured products available right now.</div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
