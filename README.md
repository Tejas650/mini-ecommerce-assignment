# Mini E-Commerce Application

A mini e-commerce web application built with React, TypeScript, and Vite. It integrates with the Fake Store API and implements custom variant selections and persistent shopping cart/stock management.

## Getting Started

### Prerequisites
Ensure you have Node.js (version 18 or above) installed.

### Installation
1. Clone this repository.
2. Install dependencies:
   ```bash
   npm install
   ```

### Run Locally
To start the Vite development server:
```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

### Running Tests
To run unit tests (Vitest):
```bash
npm run test
```

### Build for Production
To build the production bundle:
```bash
npm run build
```

## Features

- **Product Listing**: Fetches and lists items from the Fake Store API. Includes search, category filters, and sorting by price.
- **Product Details**: Shows descriptions, pricing, and variant selectors.
- **Variant Selector**: Allows choosing different colors and sizes. Selected variants are linked directly in the URL query string.
- **Cart System**: A slide-out cart drawer showing order summaries, quantity controls, and free shipping progress. Syncs to `localStorage`.
- **Inventory/Stock Simulation**: Simulates stock count for variant combinations. Caps inputs based on available stock.

## Design Decisions & Trade-offs

A full write-up is available in [DECISIONS.md](DECISIONS.md). Here is a quick summary:
- **State Management**: Used React Context API (`CartContext` and `InventoryContext`) instead of Redux. It is lightweight, keeps state logic modular, and avoids third-party library overhead.
- **Variant Generation**: Since the Fake Store API does not provide option or inventory metadata, variants (e.g., sizes/colors) and stock counts are generated deterministically based on product ID and title.
- **Deep Linking**: Syncs selected color/size variants to URL query parameters so that specific variant pages are shareable.

## Live URL
Live URL: [https://mini-ecommerce-assignment-omega.vercel.app](https://mini-ecommerce-assignment-omega.vercel.app)

