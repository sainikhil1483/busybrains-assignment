import React, { useState, useEffect, useCallback } from 'react';
import { productsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import ProductModal from '../components/ProductModal';
import toast from 'react-hot-toast';
import './Dashboard.css';

const Dashboard = () => {
  const { isAdmin, user } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (search.trim()) params.search = search.trim();
      else if (activeCategory) params.category = activeCategory;
      const res = await productsAPI.getAll(params);
      setProducts(res.data);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [search, activeCategory]);

  useEffect(() => {
    productsAPI.getCategories().then(r => setCategories(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(fetchProducts, search ? 400 : 0);
    return () => clearTimeout(timer);
  }, [fetchProducts, search]);

  const handleCategoryClick = (cat) => {
    setActiveCategory(cat === activeCategory ? '' : cat);
    setSearch('');
  };

  const handleEdit = (product) => {
    setEditProduct(product);
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await productsAPI.delete(id);
      toast.success('Product deleted');
      fetchProducts();
    } catch {
      toast.error('Failed to delete product');
    }
  };

  const handleSave = async (data) => {
    try {
      if (editProduct?.id) {
        await productsAPI.update(editProduct.id, data);
        toast.success('Product updated! ✅');
      } else {
        await productsAPI.create(data);
        toast.success('Product added! 🎉');
      }
      setModalOpen(false);
      setEditProduct(null);
      fetchProducts();
    } catch (err) {
      throw err;
    }
  };

  return (
    <div className="dashboard">
      {/* Hero Banner */}
      <div className="dashboard-hero">
        <div className="container">
          <div className="hero-content">
            <div>
              <p className="hero-greeting">
                Welcome back, <strong>{user?.fullName || user?.username}</strong>
                <span className={`badge ${isAdmin ? 'badge-admin' : 'badge-user'}`} style={{ marginLeft: 8 }}>
                  {isAdmin ? 'Admin' : 'User'}
                </span>
              </p>
              <h1 className="hero-title">
                {isAdmin ? 'Manage Your Catalog' : 'Discover Products'}
              </h1>
              <p className="hero-sub">
                {isAdmin
                  ? 'Add, edit, and manage your product inventory.'
                  : 'Browse our curated collection of top products.'}
              </p>
            </div>
            {isAdmin && (
              <button className="btn btn-primary" onClick={() => { setEditProduct(null); setModalOpen(true); }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                Add Product
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="container">
        {/* Search + Filter bar */}
        <div className="filter-bar">
          <div className="search-wrap">
            <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              className="search-input"
              placeholder="Search products…"
              value={search}
              onChange={e => { setSearch(e.target.value); setActiveCategory(''); }}
            />
            {search && (
              <button className="search-clear" onClick={() => setSearch('')}>✕</button>
            )}
          </div>

          <div className="category-chips">
            <button
              className={`chip ${!activeCategory ? 'active' : ''}`}
              onClick={() => handleCategoryClick('')}
            >All</button>
            {categories.map(cat => (
              <button
                key={cat}
                className={`chip ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => handleCategoryClick(cat)}
              >{cat}</button>
            ))}
          </div>
        </div>

        {/* Stats row */}
        <div className="stats-row">
          <span className="results-count">
            {loading ? 'Loading…' : `${products.length} product${products.length !== 1 ? 's' : ''}`}
            {activeCategory && ` in "${activeCategory}"`}
            {search && ` for "${search}"`}
          </span>
        </div>

        {/* Products grid */}
        {loading ? (
          <div className="page-loading"><div className="spinner" /></div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🔍</span>
            <h3>No products found</h3>
            <p>Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="products-grid">
            {products.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <ProductModal
          product={editProduct}
          onClose={() => { setModalOpen(false); setEditProduct(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default Dashboard;
