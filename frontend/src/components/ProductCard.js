import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './ProductCard.css';

const StarRating = ({ rating }) => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <span key={i} className={`star ${i <= Math.round(rating) ? 'filled' : ''}`}>★</span>
    );
  }
  return <div className="stars">{stars}</div>;
};

const ProductCard = ({ product, onEdit, onDelete }) => {
  const { isAdmin } = useAuth();
  const [imgError, setImgError] = useState(false);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="product-card">
      <div className="product-img-wrap">
        {!imgError && product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            onError={() => setImgError(true)}
            className="product-img"
          />
        ) : (
          <div className="product-img-placeholder">
            <span>📦</span>
          </div>
        )}
        {product.category && (
          <span className="product-category-tag">{product.category}</span>
        )}
        {product.stock <= 5 && product.stock > 0 && (
          <span className="stock-warning">Only {product.stock} left!</span>
        )}
        {product.stock === 0 && (
          <span className="out-of-stock">Out of Stock</span>
        )}
      </div>

      <div className="product-body">
        <h3 className="product-name" title={product.name}>{product.name}</h3>

        <p className="product-desc">
          {product.description?.length > 80
            ? product.description.substring(0, 80) + '...'
            : product.description}
        </p>

        <div className="product-rating-row">
          <StarRating rating={product.rating || 0} />
          <span className="rating-val">{product.rating?.toFixed(1) || '0.0'}</span>
          <span className="review-count">({(product.reviewCount || 0).toLocaleString()})</span>
        </div>

        <div className="product-footer">
          <span className="product-price">{formatPrice(product.price)}</span>

          {isAdmin ? (
            <div className="admin-actions">
              <button className="btn btn-ghost btn-sm" onClick={() => onEdit(product)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                Edit
              </button>
              <button className="btn btn-danger btn-sm" onClick={() => onDelete(product.id)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
                </svg>
                Delete
              </button>
            </div>
          ) : (
            <button className="btn btn-primary btn-sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
