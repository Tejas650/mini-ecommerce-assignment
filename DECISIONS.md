# Technical Decisions and Specs

This document explains the technical choices made during the implementation of the mini e-commerce app.

## Resolving API Specification Gaps

The Fake Store API provides basic product information (id, title, price, description, category, image) but lacks e-commerce features like product variants, inventory/stock status, and brand names. Here is how they were implemented:

1. **Variants and Inventory**: 
   Since the API does not return color/size options or stock status, these are generated deterministically based on the product ID and title. Electronics get storage options (128GB, 256GB, etc.), jewelry gets ring sizes, and clothes get clothing sizes. Stock levels are simulated and persisted in `localStorage` under `mini_ecom_inventory` so that adding/updating items reduces the available stock. This allows testing low stock and sold out behaviors.

2. **Quick Add**:
   Since the product cards on the listing page don't have option selectors, the "Quick Add" button finds the first variant with stock > 0 and adds it to the cart. If all variant combinations are sold out, the button shows "Sold Out" and is disabled.

3. **Variant URL Params (Deep Linking)**:
   The selected color and size are mapped directly to URL query parameters (e.g., `/product/1?color=Space+Gray&size=256GB`). This makes the selected variant shareable and linkable. When the detail page mounts, it reads these query params or falls back to the first available in-stock variant if the params are missing or invalid.

## State Management

Instead of importing a heavy state management tool like Redux, React's Context API was used to build `CartContext` and `InventoryContext`. This is simpler and has fewer performance overheads for a small-scale app while keeping components cleanly separated.

## Future Scope / Room for Improvement

- **Better Images**: Currently, a single image is transformed or rotated to simulate other views of the item. Ideally, a backend would return specific images for each color.
- **Real Checkout Integration**: Checkout currently just shows an alert. Integrating with a mock API or real payment gateway would be the next step.
- **E2E Testing**: Adding Playwright or Cypress tests to run through the user checkout flow automatically.
