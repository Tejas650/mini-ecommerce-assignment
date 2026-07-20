import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import styles from './Navbar.module.scss';

const Navbar: React.FC = () => {
  const { openCart, cartCount } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}>
      <div className={`container ${styles.navContainer}`}>
        <Link to="/" className={styles.logo}>
          <span className={styles.logoIcon}>🛍️</span>
          <span className={styles.logoText}>SwiftCart</span>
        </Link>

        <button 
          onClick={openCart} 
          className={styles.cartButton}
          aria-label="Open Shopping Cart"
        >
          <div className={styles.iconWrapper}>
            <ShoppingBag className={styles.cartIcon} strokeWidth={2} />
            {cartCount > 0 && (
              <span className={styles.badge} key={cartCount}>
                {cartCount}
              </span>
            )}
          </div>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
