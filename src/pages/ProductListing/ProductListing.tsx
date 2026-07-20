import React, { useState, useEffect } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import ProductCard from '../../components/ProductCard/ProductCard';
import styles from './ProductListing.module.scss';

interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
}

const ProductListing: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('default');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res = await fetch('https://fakestoreapi.com/products');
        if (!res.ok) {
          throw new Error('Failed to fetch product list. Please try again later.');
        }
        const data = await res.json();
        setProducts(data);
      } catch (err: any) {
        setError(err.message || 'An error occurred while fetching products.');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const categories = ['all', ...Array.from(new Set(products.map(p => p.category)))];

  const filteredProducts = products
    .filter(product => {
      const matchesSearch = product.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      return 0;
    });

  const skeletons = Array.from({ length: 8 });

  return (
    <div className="container">
      <div className={styles.heroBanner}>
        <div className={styles.heroText}>
          <h1 className={styles.heroTitle}>Premium Goods. Simplified.</h1>
          <p className={styles.heroSubtitle}>Explore our curated collection of electronics, jewelry, and fine clothing.</p>
        </div>
      </div>

      <div className={styles.controlsBar}>
        <div className={styles.searchWrapper}>
          <Search size={18} className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className={styles.searchInput}
          />
        </div>

        <div className={styles.filterControls}>
          <div className={styles.categoryTabs}>
            {loading ? (
              <div className="skeleton" style={{ width: '200px', height: '36px' }} />
            ) : (
              categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`${styles.tabBtn} ${selectedCategory === cat ? styles.activeTab : ''}`}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))
            )}
          </div>

          <div className={styles.sortWrapper}>
            <SlidersHorizontal size={16} className={styles.sortIcon} />
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className={styles.sortSelect}
              aria-label="Sort products"
            >
              <option value="default">Default Sort</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className={styles.errorState}>
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className={styles.retryBtn}>
            Retry Fetching
          </button>
        </div>
      )}

      {!error && (
        <div className={styles.grid}>
          {loading ? (
            skeletons.map((_, idx) => (
              <div key={idx} className={styles.skeletonCard}>
                <div className="skeleton" style={{ height: '220px', width: '100%' }} />
                <div className={styles.skeletonDetails}>
                  <div className="skeleton" style={{ height: '14px', width: '40%', marginBottom: '8px' }} />
                  <div className="skeleton" style={{ height: '18px', width: '90%', marginBottom: '12px' }} />
                  <div className="skeleton" style={{ height: '18px', width: '80%', marginBottom: '20px' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div className="skeleton" style={{ height: '22px', width: '30%' }} />
                    <div className="skeleton circle" style={{ height: '36px', width: '36px' }} />
                  </div>
                </div>
              </div>
            ))
          ) : filteredProducts.length === 0 ? (
            <div className={styles.noResults}>
              <h3>No products found</h3>
              <p>Try refining your query or resetting filters.</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setSortBy('default');
                }}
                className={styles.resetBtn}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default ProductListing;
