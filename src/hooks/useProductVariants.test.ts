import { describe, it, expect } from 'vitest';
import { getProductVariantsPure } from './useProductVariants';

describe('getProductVariantsPure', () => {
  const dummyApparel = {
    id: 1,
    title: 'Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops',
    price: 109.95,
    category: "men's clothing",
    image: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg',
  };

  const dummyElectronics = {
    id: 2,
    title: 'SanDisk SSD PLUS 1TB Internal SSD - SATA III 6 Gb/s',
    price: 109,
    category: 'electronics',
    image: 'https://fakestoreapi.com/img/61U7T1koQqL._AC_SX679_.jpg',
  };

  it('generates deterministic apparel attributes', () => {
    const result1 = getProductVariantsPure(dummyApparel);
    const result2 = getProductVariantsPure(dummyApparel);

    expect(result1).toEqual(result2);

    expect(result1.sizes).toEqual(['S', 'M', 'L', 'XL']);
    expect(result1.colors.length).toBeGreaterThan(0);
    expect(result1.brand).toBeDefined();
    
    expect(typeof result1.brand).toBe('string');
  });

  it('generates deterministic electronics attributes', () => {
    const result = getProductVariantsPure(dummyElectronics);
    
    expect(result.sizes).toEqual(['128GB', '256GB', '512GB']);
    expect(result.colors[0].name).toBe('Space Gray');
  });

  it('calculates a markup original price if on sale', () => {
    const result = getProductVariantsPure(dummyApparel);
    
    if (result.originalPrice) {
      expect(result.originalPrice).toBeGreaterThan(result.salePrice);
      expect(result.originalPrice).toBe(parseFloat((dummyApparel.price * 1.35).toFixed(2)));
    } else {
      expect(result.originalPrice).toBeUndefined();
    }
  });
});
