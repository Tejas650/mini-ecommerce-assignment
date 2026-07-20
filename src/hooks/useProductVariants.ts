import { useMemo } from 'react';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface GeneratedVariants {
  brand: string;
  colors: ProductColor[];
  sizes: string[];
  originalPrice?: number;
  salePrice: number;
}

const getDeterministicValue = (str: string, index: number, max: number): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash + index) % max;
};

export const useProductVariants = (product: {
  id: number;
  title: string;
  price: number;
  category: string;
}): GeneratedVariants => {
  return useMemo(() => {
    const { id, title, price, category } = product;

    const brands: Record<string, string[]> = {
      electronics: ['AuraTech', 'NovaStream', 'Quantum', 'Vortex', 'Synapse'],
      jewelery: ['Aurelia', 'Elysian', 'Lumina', 'Solstice', 'Vesper'],
      "men's clothing": ['Apex Atelier', 'Nomad Co.', 'Urban Iron', 'Iron & Oak', 'Rogue'],
      "women's clothing": ['Seraphina', 'Ivy & Rose', 'Aetheria', 'Vogue & Co.', 'Bella'],
    };

    const categoryBrands = brands[category] || ['Standard Co.', 'Essentials'];
    const brandIdx = getDeterministicValue(title, id, categoryBrands.length);
    const brand = categoryBrands[brandIdx];

    let colors: ProductColor[] = [];
    let sizes: string[] = [];

    if (category === 'electronics') {
      colors = [
        { name: 'Space Gray', hex: '#475569' },
        { name: 'Matte Black', hex: '#0f172a' },
        { name: 'Silver', hex: '#cbd5e1' },
      ];
      sizes = ['128GB', '256GB', '512GB'];
    } else if (category === 'jewelery') {
      colors = [
        { name: 'Gold', hex: '#d97706' },
        { name: 'Silver', hex: '#94a3b8' },
        { name: 'Rose Gold', hex: '#fda4af' },
      ];
      sizes = ['Ring Size 6', 'Ring Size 7', 'Ring Size 8', 'Ring Size 9'];
    } else {
      // Apparel categories
      colors = [
        { name: 'Charcoal', hex: '#334155' },
        { name: 'Navy Blue', hex: '#1e3a8a' },
        { name: 'Crimson Red', hex: '#991b1b' },
        { name: 'Forest Green', hex: '#166534' },
      ];
      sizes = ['S', 'M', 'L', 'XL'];
    }

    const isOnSale = getDeterministicValue(title, id + 5, 10) < 7;
    const originalPrice = isOnSale 
      ? parseFloat((price * 1.35).toFixed(2)) 
      : undefined;

    return {
      brand,
      colors,
      sizes,
      originalPrice,
      salePrice: price,
    };
  }, [product]);
};

export const getProductVariantsPure = (product: {
  id: number;
  title: string;
  price: number;
  category: string;
}): GeneratedVariants => {
  const { id, title, price, category } = product;
  const brands: Record<string, string[]> = {
    electronics: ['AuraTech', 'NovaStream', 'Quantum', 'Vortex', 'Synapse'],
    jewelery: ['Aurelia', 'Elysian', 'Lumina', 'Solstice', 'Vesper'],
    "men's clothing": ['Apex Atelier', 'Nomad Co.', 'Urban Iron', 'Iron & Oak', 'Rogue'],
    "women's clothing": ['Seraphina', 'Ivy & Rose', 'Aetheria', 'Vogue & Co.', 'Bella'],
  };
  const categoryBrands = brands[category] || ['Standard Co.', 'Essentials'];
  const brandIdx = getDeterministicValue(title, id, categoryBrands.length);
  const brand = categoryBrands[brandIdx];

  let colors: ProductColor[] = [];
  let sizes: string[] = [];

  if (category === 'electronics') {
    colors = [
      { name: 'Space Gray', hex: '#475569' },
      { name: 'Matte Black', hex: '#0f172a' },
      { name: 'Silver', hex: '#cbd5e1' },
    ];
    sizes = ['128GB', '256GB', '512GB'];
  } else if (category === 'jewelery') {
    colors = [
      { name: 'Gold', hex: '#d97706' },
      { name: 'Silver', hex: '#94a3b8' },
      { name: 'Rose Gold', hex: '#fda4af' },
    ];
    sizes = ['Ring Size 6', 'Ring Size 7', 'Ring Size 8', 'Ring Size 9'];
  } else {
    colors = [
      { name: 'Charcoal', hex: '#334155' },
      { name: 'Navy Blue', hex: '#1e3a8a' },
      { name: 'Crimson Red', hex: '#991b1b' },
      { name: 'Forest Green', hex: '#166534' },
    ];
    sizes = ['S', 'M', 'L', 'XL'];
  }

  const isOnSale = getDeterministicValue(title, id + 5, 10) < 7;
  const originalPrice = isOnSale 
    ? parseFloat((price * 1.35).toFixed(2)) 
    : undefined;

  return {
    brand,
    colors,
    sizes,
    originalPrice,
    salePrice: price,
  };
};
