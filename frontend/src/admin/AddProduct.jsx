import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';
import '../styles/admin.css';

const AddProduct = () => {
  const { user } = useContext(AuthContext);
  const toast = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '', description: '', price: '', category: '', stock: ''
  });
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!user || user.role !== 'admin') {
    navigate('/');
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image) {
      toast.warning('Please select a product image.', { title: 'Image Required' });
      return;
    }

    setLoading(true);
    const data = new FormData();
    data.append('name', formData.name);
    data.append('description', formData.description);
    data.append('price', formData.price);
    data.append('category', formData.category);
    data.append('stock', formData.stock);
    data.append('image', image);

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { Authorization: `Bearer ${user.token}` },
        body: data
      });
      const responseData = await res.json();

      if (res.ok) {
        toast.success('Product created successfully!', { title: 'Product Published' });
        navigate('/shop');
      } else {
        toast.error(responseData.message || 'Error creating product', { title: 'Upload Failed' });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-form-card">
      <h2 style={{ background: 'none', WebkitTextFillColor: 'var(--accent)', color: 'var(--accent)', marginBottom: '20px' }}>
        Add New Product
      </h2>
      <form onSubmit={handleSubmit} className="admin-form">
        <input
          type="text"
          placeholder="Product Name"
          required
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="admin-input"
        />
        <textarea
          placeholder="Description"
          required
          rows="4"
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="admin-input"
        />
        <input
          type="number"
          placeholder="Price"
          required
          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
          className="admin-input"
        />
        <input
          type="text"
          placeholder="Category"
          required
          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          className="admin-input"
        />
        <input
          type="number"
          placeholder="Stock Quantity"
          required
          onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
          className="admin-input"
        />

        <div className="admin-upload-box">
          <label>Upload Product Image (Cloudinary)</label>
          <input
            type="file"
            accept="image/*"
            required
            onChange={(e) => setImage(e.target.files[0])}
          />
        </div>

        <button type="submit" disabled={loading} className="btn" style={{ marginTop: '8px' }}>
          {loading ? 'Uploading & Creating...' : 'Publish Product'}
        </button>
      </form>
    </div>
  );
};

export default AddProduct;
