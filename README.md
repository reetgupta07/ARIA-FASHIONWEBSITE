# ARIA React Fashion Website

## Run the project
1. Extract this folder.
2. Open the folder in VS Code.
3. Start a local server (recommended: VS Code Live Server).
4. Open `index.html` through the local server. Do not open the pages as `file://` URLs.

The project uses React 18 and Babel from CDN for the React-powered homepage collection and shopping cart. An internet connection is required for those CDN scripts and remote product photos.

## React requirements implemented
- `useState`: homepage collection search/filter and cart state.
- `useRef`: homepage search input focus and cart heading/checkout focus.
- `useEffect`: asynchronous initial data load, persistence, badge sync, cleanup.
- Images through an array: `ARIA_PRODUCTS` and `STYLE_IMAGES`, rendered using `.map()`.
- Promises: homepage async collection load and cart load/save/checkout operations with `.then()`, `.catch()`, and `.finally()`.

## Main files
- `index.html`: homepage with React collection component.
- `cart.html` + `cart.jsx`: React shopping cart.
- `site.js`: shared cart, newsletter, contact form and navigation interactions.
- `wishlist.js`: saved wishlist persistence.
- `search.js`: existing site search.
- `western.js`: category filter and sorting for Western page.
- `style.css`: shared stylesheet for pages that referenced the missing stylesheet.

Cart and wishlist data are stored in browser localStorage under `ariaCart` and `ariaWishlist`. Checkout is a front-end demo and does not process payments or place a real order.


## Important: run with Live Server (not by double-clicking index.html)
1. Extract the ZIP.
2. Open the extracted `ARIA_React_Project` folder in VS Code.
3. Install the VS Code extension **Live Server**.
4. Right-click `index.html` and choose **Open with Live Server**.
5. Keep an internet connection enabled for React/Babel CDN and remote product images.

The shared `site.js` cart handler is included on all collection pages, so Add to Cart writes to `localStorage` using the `ariaCart` key. Open `cart.html` from the cart icon to review saved items.


## Important fixes and run instructions
- `wishlist.html` is included in this build. The earlier archive was missing this page, which caused `ERR_FILE_NOT_FOUND`.
- Do not open HTML by double-clicking it (`file:///...`). The React JSX files are loaded by Babel and should be served over HTTP.
- In VS Code, open this extracted project folder, right-click `index.html`, and choose **Open with Live Server**. The browser address should begin with `http://127.0.0.1:5500/` or `http://localhost:5500/`, not `file:///`.
- Use the cart and wishlist icons after launching through Live Server.


## Cart rendering recovery
The cart page now includes `cart-fallback.js`. It checks whether the React cart mounted; if React/Babel fails to load, it renders a functional cart from the same `localStorage` key (`ariaCart`) with quantity controls and remove buttons. The cart icon on the homepage now links to `cart.html`.
