import React, { createContext, useContext, useState, useEffect } from 'react';
import { useInventory } from './InventoryContext';

export interface CartItem {
  id: number;
  variantId: string;
  title: string;
  price: number;
  image: string;
  color: string;
  size: string;
  quantity: number;
}

interface ToastState {
  show: boolean;
  message: string;
}

interface CartContextType {
  cartItems: CartItem[];
  isCartOpen: boolean;
  toast: ToastState;
  addToCart: (product: any, color: string, size: string, quantity: number) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeFromCart: (variantId: string) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  cartCount: number;
  subtotal: number;
  shipping: number;
  grandTotal: number;
  showToast: (message: string) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'mini_ecom_cart';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { getStock } = useInventory();
  
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toast, setToast] = useState<ToastState>({ show: false, message: '' });

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  const showToast = (message: string) => {
    setToast({ show: true, message });
    setTimeout(() => {
      setToast(prev => (prev.message === message ? { show: false, message: '' } : prev));
    }, 3000);
  };

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  const addToCart = (product: any, color: string, size: string, quantity: number) => {
    const variantId = `${product.id}_${color}_${size}`;
    const maxStock = getStock(product.id, color, size);
    
    setCartItems(prevItems => {
      const existingItemIndex = prevItems.findIndex(item => item.variantId === variantId);
      
      if (existingItemIndex > -1) {
        const existingItem = prevItems[existingItemIndex];
        const newQuantity = Math.min(maxStock, existingItem.quantity + quantity);
        
        if (newQuantity === existingItem.quantity) {
          showToast(`Already reached maximum stock limit (${maxStock}) for ${product.title} (${color} - ${size})`);
          return prevItems;
        }

        const updatedItems = [...prevItems];
        updatedItems[existingItemIndex] = {
          ...existingItem,
          quantity: newQuantity,
        };
        showToast(`Updated quantity in cart for ${product.title} (${color} - ${size})`);
        return updatedItems;
      } else {
        const newQuantity = Math.min(maxStock, quantity);
        if (newQuantity <= 0) {
          showToast(`Sorry, ${product.title} (${color} - ${size}) is out of stock!`);
          return prevItems;
        }
        
        showToast(`Added ${product.title} (${color} - ${size}) to cart!`);
        return [
          ...prevItems,
          {
            id: product.id,
            variantId,
            title: product.title,
            price: product.price,
            image: product.image,
            color,
            size,
            quantity: newQuantity,
          },
        ];
      }
    });

    setIsCartOpen(true);
  };

  const updateQuantity = (variantId: string, quantity: number) => {
    const [idStr, color, size] = variantId.split('_');
    const id = parseInt(idStr);
    const maxStock = getStock(id, color, size);

    setCartItems(prevItems =>
      prevItems.map(item => {
        if (item.variantId === variantId) {
          const newQty = Math.min(maxStock, Math.max(1, quantity));
          return { ...item, quantity: newQty };
        }
        return item;
      })
    );
  };

  const removeFromCart = (variantId: string) => {
    setCartItems(prevItems => {
      const item = prevItems.find(i => i.variantId === variantId);
      if (item) {
        showToast(`Removed ${item.title} (${item.color} - ${item.size}) from cart`);
      }
      return prevItems.filter(i => i.variantId !== variantId);
    });
  };

  const clearCart = () => {
    setCartItems([]);
    showToast('Cart cleared');
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = parseFloat(cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0).toFixed(2));
  
  const shipping = subtotal > 0 && subtotal < 75 ? 10.00 : 0.00;
  const grandTotal = parseFloat((subtotal + shipping).toFixed(2));

  return (
    <CartContext.Provider
      value={{
        cartItems,
        isCartOpen,
        toast,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        openCart,
        closeCart,
        cartCount,
        subtotal,
        shipping,
        grandTotal,
        showToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
