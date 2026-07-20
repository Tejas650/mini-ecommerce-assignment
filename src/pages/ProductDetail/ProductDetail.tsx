import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, Plus, Minus, Check } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useInventory } from '../../context/InventoryContext';
import { useProductVariants } from '../../hooks/useProductVariants';
import styles from './ProductDetail.module.scss';

interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
}

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();
  const { getStock } = useInventory();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeThumbIdx, setActiveThumbIdx] = useState(0);

  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await fetch(`https://fakestoreapi.com/products/${id}`);
        if (!res.ok) {
          throw new Error('Product not found or API error.');
        }
        const data = await res.json();
        if (!data) {
          throw new Error('Product not found.');
        }
        setProduct(data);
      } catch (err: any) {
        setError(err.message || 'Error loading product details.');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    }
  }, [id]);

  const mockProduct = product || { id: 0, title: '', price: 0, category: '' };
  const { brand, colors, sizes, originalPrice } = useProductVariants(mockProduct);

  const selectedColor = searchParams.get('color');
  const selectedSize = searchParams.get('size');

  useEffect(() => {
    if (!product || colors.length === 0 || sizes.length === 0) return;

    const isColorValid = colors.some(c => c.name === selectedColor);
    const isSizeValid = sizes.some(s => s === selectedSize);

    if (!isColorValid || !isSizeValid) {
      let fallbackColor = colors[0].name;
      let fallbackSize = sizes[0];
      let found = false;

      for (const color of colors) {
        for (const size of sizes) {
          if (getStock(product.id, color.name, size) > 0) {
            fallbackColor = color.name;
            fallbackSize = size;
            found = true;
            break;
          }
        }
        if (found) break;
      }

      setSearchParams(
        { color: fallbackColor, size: fallbackSize },
        { replace: true }
      );
    }
  }, [product, colors, sizes, selectedColor, selectedSize, getStock, setSearchParams]);

  useEffect(() => {
    if (!product || !selectedColor || !selectedSize) return;
    const maxStock = getStock(product.id, selectedColor, selectedSize);
    
    if (quantity > maxStock) {
      setQuantity(Math.max(1, maxStock));
    }
  }, [selectedColor, selectedSize, getStock, product, quantity]);

  if (loading) {
    return (
      <div className="container">
        <div className={styles.loadingSkeleton}>
          <div className="skeleton" style={{ height: '40px', width: '200px', marginBottom: '24px' }} />
          <div className={styles.grid}>
            <div className="skeleton" style={{ height: '450px', width: '100%' }} />
            <div>
              <div className="skeleton" style={{ height: '24px', width: '30%', marginBottom: '16px' }} />
              <div className="skeleton" style={{ height: '36px', width: '80%', marginBottom: '16px' }} />
              <div className="skeleton" style={{ height: '24px', width: '40%', marginBottom: '24px' }} />
              <div className="skeleton" style={{ height: '80px', width: '100%', marginBottom: '24px' }} />
              <div className="skeleton" style={{ height: '40px', width: '60%', marginBottom: '16px' }} />
              <div className="skeleton" style={{ height: '50px', width: '100%', marginTop: '30px' }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container">
        <div className={styles.errorContainer}>
          <h2>Product Loading Failed</h2>
          <p>{error || 'The requested product could not be loaded.'}</p>
          <Link to="/" className={styles.backBtn}>
            <ArrowLeft size={16} /> Return to Listing
          </Link>
        </div>
      </div>
    );
  }

  const currentStock = selectedColor && selectedSize ? getStock(product.id, selectedColor, selectedSize) : 0;
  const isSoldOut = currentStock === 0;
  const isLowStock = currentStock > 0 && currentStock <= 2;

  const thumbnails = [
    { name: 'Front View', style: {} },
    { name: 'Detail Close-up', style: { transform: 'scale(1.4)' } },
    { name: 'Studio Tilt', style: { transform: 'rotate(-8deg) scale(0.95)' } },
    { name: 'Atmosphere Tint', style: { filter: 'hue-rotate(60deg) saturate(1.1)' } },
  ];

  const handleColorSelect = (colorName: string) => {
    if (selectedSize) {
      setSearchParams({ color: colorName, size: selectedSize }, { replace: true });
    }
  };

  const handleSizeSelect = (sizeName: string) => {
    if (selectedColor) {
      setSearchParams({ color: selectedColor, size: sizeName }, { replace: true });
    }
  };

  const handleAddToCart = () => {
    if (selectedColor && selectedSize && !isSoldOut) {
      addToCart(product, selectedColor, selectedSize, quantity);
    }
  };

  return (
    <div className="container">
      <Link to="/" className={styles.backToShopLink}>
        <ArrowLeft size={16} />
        <span>Back to collection</span>
      </Link>

      <div className={styles.grid}>
        <div className={styles.galleryColumn}>
          <div className={styles.primaryImageContainer}>
            <div className={styles.primaryImageWrapper}>
              <img 
                src={product.image} 
                alt={product.title} 
                className={styles.primaryImage}
                style={thumbnails[activeThumbIdx].style} 
              />
            </div>
            {isSoldOut && <div className={styles.gallerySoldOut}>Sold Out</div>}
          </div>

          <div className={styles.thumbnailsRow}>
            {thumbnails.map((thumb, idx) => (
              <button
                key={idx}
                onClick={() => setActiveThumbIdx(idx)}
                className={`${styles.thumbnailBtn} ${activeThumbIdx === idx ? styles.activeThumb : ''}`}
                aria-label={`View ${thumb.name}`}
              >
                <div className={styles.thumbImageWrapper}>
                  <img 
                    src={product.image} 
                    alt="" 
                    className={styles.thumbImage}
                    style={thumb.style} 
                  />
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className={styles.detailsColumn}>
          <span className={styles.brandName}>{brand}</span>
          <h1 className={styles.productTitle}>{product.title}</h1>

          <div className={styles.priceContainer}>
            {originalPrice ? (
              <div className={styles.salePriceRow}>
                <span className={styles.priceSale}>${product.price.toFixed(2)}</span>
                <span className={styles.priceOriginal}>${originalPrice.toFixed(2)}</span>
                <span className={styles.priceDiscountBadge}>
                  Save {Math.round((1 - product.price / originalPrice) * 100)}%
                </span>
              </div>
            ) : (
              <span className={styles.priceMain}>${product.price.toFixed(2)}</span>
            )}
          </div>

          <p className={styles.description}>{product.description}</p>

          <hr className={styles.divider} />

          <div className={styles.variantSection}>
            <h3 className={styles.sectionTitle}>
              Color: <span className={styles.sectionSelectionName}>{selectedColor}</span>
            </h3>
            <div className={styles.colorSwatches}>
              {colors.map(color => {
                const isSelected = selectedColor === color.name;
                return (
                  <button
                    key={color.name}
                    onClick={() => handleColorSelect(color.name)}
                    className={`${styles.swatchBtn} ${isSelected ? styles.activeSwatch : ''}`}
                    style={{ '--swatch-color': color.hex } as React.CSSProperties}
                    aria-label={`Select Color ${color.name}`}
                    title={color.name}
                  >
                    {isSelected && <Check size={14} className={styles.checkIcon} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.variantSection}>
            <h3 className={styles.sectionTitle}>Size</h3>
            <div className={styles.sizesRow}>
              {sizes.map(size => {
                const isSelected = selectedSize === size;
                const sizeStock = selectedColor ? getStock(product.id, selectedColor, size) : 0;
                const isSizeSoldOut = sizeStock === 0;
                const isSizeLowStock = sizeStock > 0 && sizeStock <= 2;

                let sizeClass = styles.sizeBtn;
                if (isSelected) sizeClass += ` ${styles.activeSize}`;
                if (isSizeSoldOut) sizeClass += ` ${styles.soldOutSize}`;
                if (isSizeLowStock) sizeClass += ` ${styles.lowStockSize}`;

                return (
                  <button
                    key={size}
                    onClick={() => !isSizeSoldOut && handleSizeSelect(size)}
                    disabled={isSizeSoldOut}
                    className={sizeClass}
                    aria-label={`Select Size ${size}`}
                  >
                    <span className={styles.sizeText}>{size}</span>
                    {isSizeSoldOut ? (
                      <span className={styles.stockStatusBadge}>Out</span>
                    ) : isSizeLowStock ? (
                      <span className={styles.stockStatusBadge}>{sizeStock} left</span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.stockAlertContainer}>
            {isSoldOut ? (
              <div className={`${styles.stockAlert} ${styles.alertSoldOut}`}>
                <span>This variant combination is currently <strong>sold out</strong>. Please check other colors or sizes.</span>
              </div>
            ) : isLowStock ? (
              <div className={`${styles.stockAlert} ${styles.alertLowStock}`}>
                <span>Hurry! Only <strong>{currentStock} items left</strong> in stock for this variant.</span>
              </div>
            ) : (
              <div className={`${styles.stockAlert} ${styles.alertInStock}`}>
                <span>In Stock &bull; Ready to ship in 24 hours.</span>
              </div>
            )}
          </div>

          <div className={styles.actionsRow}>
            <div className={styles.quantityContainer}>
              <button
                onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                disabled={quantity <= 1 || isSoldOut}
                className={styles.quantityBtn}
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>
              <span className={styles.quantityValue}>{isSoldOut ? 0 : quantity}</span>
              <button
                onClick={() => setQuantity(prev => Math.min(currentStock, prev + 1))}
                disabled={quantity >= currentStock || isSoldOut}
                className={styles.quantityBtn}
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={isSoldOut}
              className={styles.addToCartBtn}
            >
              <ShoppingBag size={18} />
              <span>{isSoldOut ? 'Sold Out' : 'Add to Cart'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
