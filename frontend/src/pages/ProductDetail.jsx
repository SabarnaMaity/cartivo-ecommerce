import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../redux/cartSlice';
import { useToast } from '../context/ToastContext';
import '../styles/product.css';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();
  const toast = useToast();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`/api/products/${id}`);
        const data = await res.json();
        setProduct(res.ok ? data : null);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (product) {
      dispatch(addToCart({
        productId: product._id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        qty: 1
      }));
      toast.success(`${product.name} added to your cart!`, { title: 'Added to Cart' });
    }
  };

  if (loading) return null;
  if (!product) {
    return (
      <div className="empty-state-box" style={{ maxWidth: '520px', margin: '60px auto' }}>
        <p style={{ color: 'var(--danger)', fontWeight: 600, marginBottom: '16px' }}>Product Not Found</p>
        <Link to="/shop" className="btn">Back to Shop</Link>
      </div>
    );
  }

  return (
    <div className="product-detail-wrapper">
      <div className="breadcrumb-nav">
        <Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / {product.category} / <span>{product.name}</span>
      </div>

      <div className="product-detail">
        <div className="detail-image-container">
          <img src={product.imageUrl} alt={product.name} className="detail-image" />
        </div>

        <div className="detail-info">
          <span className="product-category-tag">{product.category}</span>
          <h2>{product.name}</h2>

          <p className="detail-price">₹{Number(product.price).toFixed(2)}</p>

          <div>
            <h4 className="detail-description-title">Product Description</h4>
            <p>{product.description}</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button onClick={handleAddToCart} className="btn" style={{ flexGrow: 1, padding: '16px', fontSize: '1.05rem' }}>
              Add to Shopping Cart
            </button>
          </div>

          <p className={`stock-status ${product.stock > 0 ? 'in-stock' : 'out-stock'}`}>
            {product.stock > 0 ? `● In Stock (${product.stock} units available)` : '● Temporarily Out of Stock'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
