import React, { createContext, useContext, useState, useEffect } from 'react';

interface InventoryMap {
  [variantKey: string]: number;
}

interface InventoryContextType {
  getStock: (productId: number, color: string, size: string) => number;
  adjustStock: (productId: number, color: string, size: string, amount: number) => void;
  isVariantSoldOut: (productId: number, color: string, size: string) => boolean;
  isVariantLowStock: (productId: number, color: string, size: string) => boolean;
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'mini_ecom_inventory';

export const InventoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [inventory, setInventory] = useState<InventoryMap>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(inventory));
  }, [inventory]);

  const getStock = (productId: number, color: string, size: string): number => {
    const key = `${productId}_${color}_${size}`;
    if (inventory[key] !== undefined) {
      return inventory[key];
    }

    const seed = `${productId}_${color}_${size}`;
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    }
    hash = Math.abs(hash);

    const roll = hash % 100;
    let initialStock = 5;
    if (roll < 15) {
      initialStock = 0;
    } else if (roll < 40) {
      initialStock = 1 + (hash % 2);
    } else {
      initialStock = 3 + (hash % 6);
    }

    return initialStock;
  };

  const adjustStock = (productId: number, color: string, size: string, amount: number) => {
    const key = `${productId}_${color}_${size}`;
    setInventory(prev => {
      const currentStock = prev[key] !== undefined ? prev[key] : getStock(productId, color, size);
      const newStock = Math.max(0, currentStock + amount);
      return {
        ...prev,
        [key]: newStock
      };
    });
  };

  const isVariantSoldOut = (productId: number, color: string, size: string): boolean => {
    return getStock(productId, color, size) === 0;
  };

  const isVariantLowStock = (productId: number, color: string, size: string): boolean => {
    const stock = getStock(productId, color, size);
    return stock > 0 && stock <= 2;
  };

  return (
    <InventoryContext.Provider value={{ getStock, adjustStock, isVariantSoldOut, isVariantLowStock }}>
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};
