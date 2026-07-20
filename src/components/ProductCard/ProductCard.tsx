import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, ShoppingCart } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useInventory } from '../../context/InventoryContext';
import { useProductVariants } from '../../hooks/useProductVariants';
import styles from './ProductCard.module.scss';

interface ProductCardProps {
  product: {
    id: number;
    title: string;
    price: number;
    description: string;
    category: string;
    image: string;
  };
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { getStock } = useInventory();
  const { brand, colors, sizes, originalPrice } = useProductVariants(product);

  const findFirstAvailableVariant = () => {
    for (const color of colors) {
      for (const size of sizes) {
        if (getStock(product.id, color.name, size) > 0) {
          return { color: color.name, size };
        }
      }
    }
    return null;
  };

  const availableVariant = findFirstAvailableVariant();
  const isSoldOut = !availableVariant;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (availableVariant) {
      addToCart(product, availableVariant.color, availableVariant.size, 1);
    }
  };

  return (
    <div className={styles.card}>
      <Link to={`/product/${product.id}`} className={styles.linkWrapper}>
        <div className={styles.imageWrapper}>
          <img src={product.image} alt={product.title} className={styles.image} />
          {isSoldOut && (
            <div className={styles.soldOutBadge}>
              Sold Out
            </div>
          )}
          {originalPrice && !isSoldOut && (
            <div className={styles.saleBadge}>
              Sale
            </div>
          )}
        </div>

        <div className={styles.details}>
          <span className={styles.brand}>{brand}</span>
          <h3 className={styles.title}>{product.title}</h3>
          
          <div className={styles.priceRow}>
            <div className={styles.prices}>
              {originalPrice ? (
                <>
                  <span className={styles.salePrice}>${product.price.toFixed(2)}</span>
                  <span className={styles.originalPrice}>${originalPrice.toFixed(2)}</span>
                </>
              ) : (
                <span className={styles.price}>${product.price.toFixed(2)}</span>
              )}
            </div>
            
            <button
              onClick={handleQuickAdd}
              disabled={isSoldOut}
              className={styles.quickAddBtn}
              aria-label={isSoldOut ? "Sold Out" : "Quick Add to Cart"}
            >
              {isSoldOut ? (
                <span className={styles.btnTextSmall}>Sold Out</span>
              ) : (
                <>
                  <Plus size={16} className={styles.addIcon} />
                  <ShoppingCart size={14} className={styles.cartIcon} />
                </>
              )}
            </button>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;
