import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar';
import CartDrawer from './components/CartDrawer/CartDrawer';
import ProductListing from './pages/ProductListing/ProductListing';
import ProductDetail from './pages/ProductDetail/ProductDetail';
import { useCart } from './context/CartContext';
import styles from './App.module.scss';

const App: React.FC = () => {
  const { isCartOpen, toast } = useCart();

  useEffect(() => {
    if (isCartOpen) {
      document.body.classList.add('no-scroll');
    } else {
      document.body.classList.remove('no-scroll');
    }
    return () => {
      document.body.classList.remove('no-scroll');
    };
  }, [isCartOpen]);

  return (
    <div className={styles.appContainer}>
      <Navbar />
      <CartDrawer />
      
      {toast.show && (
        <div className={styles.toast}>
          <span>{toast.message}</span>
        </div>
      )}

      <main className={styles.mainContent}>
        <Routes>
          <Route path="/" element={<ProductListing />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="*" element={
            <div className={styles.notFound}>
              <h2>Page Not Found</h2>
              <p>The page you are looking for does not exist.</p>
              <a href="/" className={styles.backHome}>Back to Shop</a>
            </div>
          } />
        </Routes>
      </main>

      <footer className={styles.footer}>
        <div className="container">
          <div className={styles.footerContent}>
            <p>&copy; {new Date().getFullYear()} Mini-Ecom Store. All rights reserved.</p>
            <p className={styles.disclaimer}>Designed for Frontend Assessment. Powered by Fake Store API.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
