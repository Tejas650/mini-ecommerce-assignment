import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { InventoryProvider, useInventory } from '../src/context/InventoryContext';
import { CartProvider, useCart } from '../src/context/CartContext';

const TestVariantPicker: React.FC<{ productId: number }> = ({ productId }) => {
  const { getStock, isVariantSoldOut } = useInventory();
  const { addToCart } = useCart();
  
  const [selectedColor, setSelectedColor] = React.useState('Red');
  const [selectedSize, setSelectedSize] = React.useState('M');
  const [quantity, setQuantity] = React.useState(1);

  const stock = getStock(productId, selectedColor, selectedSize);
  const isSoldOut = stock === 0;

  const handleAddToCart = () => {
    addToCart({ id: productId, title: 'Test Product', price: 10, image: '' }, selectedColor, selectedSize, quantity);
  };

  return (
    <div>
      <h3>Color: {selectedColor}</h3>
      <div data-testid="color-selector">
        <button onClick={() => setSelectedColor('Red')}>Red</button>
        <button onClick={() => setSelectedColor('Blue')}>Blue</button>
      </div>

      <h3>Size: {selectedSize}</h3>
      <div data-testid="size-selector">
        {['S', 'M', 'L'].map(size => {
          const sOut = getStock(productId, selectedColor, size) === 0;
          return (
            <button
              key={size}
              onClick={() => setSelectedSize(size)}
              disabled={sOut}
              data-testid={`size-${size}`}
            >
              {size} {sOut ? '(Sold Out)' : ''}
            </button>
          );
        })}
      </div>

      <div>
        <button 
          onClick={() => setQuantity(q => Math.max(1, q - 1))}
          data-testid="dec-btn"
        >
          -
        </button>
        <span data-testid="qty-val">{quantity}</span>
        <button 
          onClick={() => setQuantity(q => Math.min(stock, q + 1))}
          disabled={quantity >= stock || isSoldOut}
          data-testid="inc-btn"
        >
          +
        </button>
      </div>

      <p data-testid="stock-status">
        {isSoldOut ? 'Sold Out' : `Stock: ${stock}`}
      </p>

      <button
        onClick={handleAddToCart}
        disabled={isSoldOut}
        data-testid="add-btn"
      >
        {isSoldOut ? 'Sold Out' : 'Add to Cart'}
      </button>
    </div>
  );
};

describe('Variant Selector and Stock Constraints', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('correctly disables size buttons and add-to-cart button when stock is 0', () => {
    const inventoryMock = {
      '99_Red_S': 0,
      '99_Red_M': 5,
      '99_Red_L': 1,
    };
    localStorage.setItem('mini_ecom_inventory', JSON.stringify(inventoryMock));

    render(
      <InventoryProvider>
        <CartProvider>
          <TestVariantPicker productId={99} />
        </CartProvider>
      </InventoryProvider>
    );

    expect(screen.getByTestId('stock-status')).toHaveTextContent('Stock: 5');
    expect(screen.getByTestId('add-btn')).not.toBeDisabled();

    const sizeSButton = screen.getByTestId('size-S');
    expect(sizeSButton).toBeDisabled();
    expect(sizeSButton).toHaveTextContent('S (Sold Out)');
  });

  it('disables add to cart button when the selected variant combination is fully sold out', () => {
    const inventoryMock = {
      '99_Red_M': 0,
    };
    localStorage.setItem('mini_ecom_inventory', JSON.stringify(inventoryMock));

    render(
      <InventoryProvider>
        <CartProvider>
          <TestVariantPicker productId={99} />
        </CartProvider>
      </InventoryProvider>
    );

    expect(screen.getByTestId('stock-status')).toHaveTextContent('Sold Out');
    expect(screen.getByTestId('add-btn')).toBeDisabled();
    expect(screen.getByTestId('add-btn')).toHaveTextContent('Sold Out');
  });

  it('caps the quantity picker increment action at the variant stock limit', () => {
    const inventoryMock = {
      '99_Red_M': 2,
    };
    localStorage.setItem('mini_ecom_inventory', JSON.stringify(inventoryMock));

    render(
      <InventoryProvider>
        <CartProvider>
          <TestVariantPicker productId={99} />
        </CartProvider>
      </InventoryProvider>
    );

    const qtyVal = screen.getByTestId('qty-val');
    const incBtn = screen.getByTestId('inc-btn');

    expect(qtyVal).toHaveTextContent('1');
    expect(incBtn).not.toBeDisabled();

    fireEvent.click(incBtn);
    expect(qtyVal).toHaveTextContent('2');
    
    expect(incBtn).toBeDisabled();
  });
});
