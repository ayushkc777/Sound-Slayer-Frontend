# SoundSlayer Nepal

React + Vite UX e-commerce website for musical instruments and audio gear in Nepal.

## Setup Commands

Frontend:

```bash
cd "/Users/ayush_mac/Documents/userexperience "
npm install
npm run dev
```

Backend API:

```bash
cd "/Users/ayush_mac/Documents/soundslayer-nepal-backend"
npm install
npm run dev
```

Open the frontend local URL shown by Vite, usually:

```text
http://localhost:5173/
```

The backend API runs at:

```text
http://127.0.0.1:4000
```

## Environment Variables

Frontend env file:

```text
/Users/ayush_mac/Documents/userexperience /.env
```

It should only contain the backend API URL:

```env
VITE_API_URL=http://127.0.0.1:4000/api
```

MongoDB connection strings belong only in the backend `.env`, never in React.

## Current Status

- React + Vite project files are created.
- Tailwind CSS is configured with the Vite plugin.
- React Router routes are created.
- Lucide React icons are used in the UI.
- Reusable components are created: `Navbar`, `Footer`, `Layout`, `Button`, `SearchBar`, `ProductCard`, `RatingStars`, and `PriceFormat`.
- Product seed data is in `src/data/products.js`; real app actions connect to the separate backend API.
- Pages follow the provided SoundSlayer Nepal Figma screens with local realistic product and store imagery.

## Pages

- Home
- Product Listing / Electric Guitars
- Search & Filter
- Product Details
- Compare Instruments
- Wishlist
- Cart
- Login / Register / Continue as Guest
- Checkout Shipping
- Checkout Payment
- Checkout Review
- Order Success
- Track Order
- Write Review
- Review Submitted

## User Flow

Home → Search / Categories → Product Listing → Compare or Product Detail → Wishlist or Cart → Login / Register / Guest → Shipping → Payment → Review Order → Order Success → Track Order → Write Review → Review Submitted

The backend is a separate Express API project at:

```text
/Users/ayush_mac/Documents/soundslayer-nepal-backend
```
