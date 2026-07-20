import React, { useRef, useEffect } from 'react';
import { X, Plus, Minus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useInventory } from '../../context/InventoryContext';
import styles from './CartDrawer.module.scss';

const CartDrawer: React.FC = () => {
  const {
    cartItems,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    subtotal,
    shipping,
    grandTotal,
  } = useCart();

  const { getStock } = useInventory();
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCartOpen) {
        closeCart();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCartOpen, closeCart]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (drawerRef.current && !drawerRef.current.contains(e.target as Node)) {
      closeCart();
    }
  };

  const freeShippingThreshold = 75;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progressPercent = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  return (
    <div 
      className={`${styles.backdrop} ${isCartOpen ? styles.open : ''}`} 
      onClick={handleBackdropClick}
      aria-hidden={!isCartOpen}
    >
      <div 
        ref={drawerRef} 
        className={`${styles.drawer} ${isCartOpen ? styles.slideIn : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
      >
        <div className={styles.header}>
          <h2 id="cart-title" className={styles.title}>
            Shopping Cart <span className={styles.count}>({cartItems.length})</span>
          </h2>
          <button 
            onClick={closeCart} 
            className={styles.closeButton}
            aria-label="Close Cart"
          >
            <X size={20} />
          </button>
        </div>

        {cartItems.length > 0 && (
          <div className={styles.shippingBar}>
            <p className={styles.shippingText}>
              {remainingForFreeShipping > 0 ? (
                <> Add <strong>${remainingForFreeShipping.toFixed(2)}</strong> more for <strong>FREE shipping!</strong> </>
              ) : (
                <strong>🎉 You unlocked FREE shipping!</strong>
              )}
            </p>
            <div className={styles.progressBar}>
              <div 
                className={styles.progressFill} 
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        <div className={styles.content}>
          {cartItems.length === 0 ? (
            <div className={styles.emptyCart}>
              <div className={styles.emptyIconWrapper}>
                <ShoppingBag size={32} className={styles.emptyIcon} />
              </div>
              <h3>Your cart is empty</h3>
              <p>Add some premium goods to get started.</p>
              <button onClick={closeCart} className={styles.continueButton}>
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className={styles.itemList}>
              {cartItems.map(item => {
                const maxStock = getStock(item.id, item.color, item.size);
                const isMaxReached = item.quantity >= maxStock;

                return (
                  <div key={item.variantId} className={styles.cartItem}>
                    <div className={styles.imageContainer}>
                      <img src={item.image} alt={item.title} className={styles.thumbnail} />
                    </div>
                    <div className={styles.details}>
                      <h4 className={styles.itemName}>{item.title}</h4>
                      <p className={styles.itemVariant}>
                        Color: <span className={styles.variantVal}>{item.color}</span> &bull; Size: <span className={styles.variantVal}>{item.size}</span>
                      </p>
                      <div className={styles.priceAndQty}>
                        <div className={styles.quantityPicker}>
                          <button
                            onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                            className={styles.qtyBtn}
                            disabled={item.quantity <= 1}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={14} />
                          </button>
                          <span className={styles.qtyVal}>{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                            className={styles.qtyBtn}
                            disabled={isMaxReached}
                            aria-label="Increase quantity"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <span className={styles.itemPrice}>
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                      {isMaxReached && (
                        <span className={styles.stockLimitLabel}>
                          Max stock reached ({maxStock} available)
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => removeFromCart(item.variantId)}
                      className={styles.removeBtn}
                      aria-label="Remove item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className={styles.footer}>
            <div className={styles.summaryLine}>
              <span>Subtotal</span>
              <span className={styles.summaryVal}>${subtotal.toFixed(2)}</span>
            </div>
            <div className={styles.summaryLine}>
              <span>Shipping</span>
              <span className={styles.summaryVal}>
                {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
              </span>
            </div>
            <div className={`${styles.summaryLine} ${styles.totalLine}`}>
              <span>Grand Total</span>
              <span className={styles.totalVal}>${grandTotal.toFixed(2)}</span>
            </div>

            <button 
              onClick={() => alert('Proceeding to checkout! Thank you for testing SwiftCart.')}
              className={styles.checkoutBtn}
            >
              Checkout Now
              <ArrowRight size={16} className={styles.btnIcon} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
