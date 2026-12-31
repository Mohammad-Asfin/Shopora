# Shopora — Full Stack E-Commerce Platform

> **Shop Smart. Live Better.**  
> A modern e-commerce storefront and administrator console built with **React 18**, **Vite**, and **Tailwind CSS**, paired with a **Spring Boot 3 (Java 21)** REST API backend in `backend/`.

- **Production URL**: https://shopora-rouge.vercel.app/
- **GitHub Repository**: https://github.com/Mohammad-Asfin/Shopora.git
- **Project Status**: Frontend storefront and Admin Console are live in default standalone mock-data mode (`VITE_DATA_SOURCE=mock`) on Vercel; full dual-mode API integration (`VITE_DATA_SOURCE=api`) connects cleanly to the **Spring Boot 3.3.4 + MySQL** backend in `backend/`.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Screenshots and UI Preview](#2-screenshots-and-ui-preview)
3. [Technology Stack](#3-technology-stack)
4. [System Architecture](#4-system-architecture)
5. [Complete Project Folder Structure](#5-complete-project-folder-structure)
6. [Application Features in Detail](#6-application-features-in-detail)
7. [Authentication and Authorization](#7-authentication-and-authorization)
8. [Admin Dashboard Documentation](#8-admin-dashboard-documentation)
9. [State Management and Data Persistence](#9-state-management-and-data-persistence)
10. [Backend Documentation](#10-backend-documentation)
11. [Prerequisites](#11-prerequisites)
12. [Installation and Setup](#12-installation-and-setup)
13. [Environment Variables](#13-environment-variables)
14. [Available npm Scripts](#14-available-npm-scripts)
15. [Data Verification and Asset Generation](#15-data-verification-and-asset-generation)
16. [Application Routes](#16-application-routes)
17. [Testing and Quality Assurance](#17-testing-and-quality-assurance)
18. [Deployment](#18-deployment)
19. [Troubleshooting](#19-troubleshooting)
20. [Security Considerations](#20-security-considerations)
21. [Future Improvements](#21-future-improvements)
22. [Contributing](#22-contributing)
23. [License](#23-license)
24. [Project Links](#24-project-links)

---

## 1. Project Overview

**Shopora** is designed for two primary user groups—**customers** browsing and purchasing products, and **administrators** monitoring store performance and catalog inventory.

### Customer Experience (Working Stateful Mock Operations)
- **Homepage & Discovery**: Hero banner, category strip, featured deals, top-rated products, and trust badges.
- **Product Catalog & Search**: Keyword search, category filtering, price range filtering, rating filter, stock filter, sorting, and pagination.
- **Product Details**: Image gallery, variant selection (color/storage), stock-aware quantity selector, Add to Cart, and Buy Now flow.
- **Shopping Cart & Wishlist**: Persistent cart and wishlist items, variant-keyed cart rows, stock-capped quantity updates, and promo coupon application.
- **Checkout & Shipping Addresses**: Multi-step checkout with saved shipping address selection/creation, delivery method selection (standard vs. express), mock payment method selection, and order placement.
- **Order Confirmation & History**: Order success summary, order history (`My Orders`), and expandable order details.
- **Customer Authentication**: Dedicated Customer Login (`/login`) and Registration (`/register`) with client-side validation and PBKDF2 mock credential hashing.

### Administrator Experience (Dashboard & Analytics)
- **Dedicated Admin Portal**: Separate `/admin/login` portal and route-guarded `/admin` console (`AdminGuard`).
- **Dashboard Overview**: KPI cards, interactive `SalesOverviewChart` line chart, custom date-range picker (`7D`, `30D`, `90D`, `All`, or custom start/end dates), recent orders table, and low-stock alerts.
- **Catalog & Sales Views**: Sidebar navigation across 7 sections (`Dashboard`, `Products`, `Categories`, `Low Stock`, `Orders`, `Users`, `Analytics`), global search, notifications popover, theme toggle, and admin profile menu.
- **Mock-Data Scope**: Because `src/config/dataMode.js` is currently set to `'mock'`, catalog mutations, real payment processing, and server-side persistence are simulated locally rather than persisted to MySQL.

---

## 2. Screenshots and UI Preview

Repository visual assets committed in the codebase:
- **UI Design Reference**: [Shopora E-Commerce UI Design.png](Shopora%20E-Commerce%20UI%20Design.png)
- **Brand Mark**: [public/images/brand/shopora-mark.svg](public/images/brand/shopora-mark.svg)
- **Storefront Hero Banner**: [public/images/home/hero-banner.png](public/images/home/hero-banner.png)

---

## 3. Technology Stack

### Frontend (Repository Root)
- **UI Library**: React `^18.3.1`, React DOM `^18.3.1`
- **Build Tool**: Vite `^6.1.0` with `@vitejs/plugin-react` `^4.3.4`
- **Language**: JavaScript (ES Modules, JSX)
- **Routing**: `react-router-dom` `^6.28.2`
- **Styling**: Tailwind CSS `^3.4.17`, PostCSS `^8.4.49`, Autoprefixer `^10.4.20`
- **Icons**: `lucide-react` `^0.475.0`
- **HTTP Client (installed for future API integration)**: `axios` `^1.7.9`
- **State & Persistence**: React Context API (`StoreContext`), browser `localStorage`
- **Client Mock Auth**: Web Crypto API (`crypto.subtle` PBKDF2 with SHA-256)
- **Asset Tooling**: `sharp` `^0.35.5` (used by `scripts/generate-assets.js`)

### Backend (`backend/` — Standalone Spring Boot API)
- **Language**: Java 21 LTS
- **Framework**: Spring Boot `3.3.4` (`spring-boot-starter-web`, `data-jpa`, `security`, `validation`)
- **Build System**: Maven (`pom.xml`)
- **Database & ORM**: MySQL (`mysql-connector-j`), Spring Data JPA / Hibernate
- **Authentication**: Stateless JWT via `jjwt` `0.12.6` (`jjwt-api`, `jjwt-impl`, `jjwt-jackson`) and `BCryptPasswordEncoder`
- **API Docs**: Springdoc OpenAPI / Swagger UI `2.6.0`
- **Testing**: `spring-boot-starter-test`, `spring-security-test`, H2 in-memory database (`com.h2database:h2`)

> **Dual-Mode Integration**: Shopora permanently supports **both** `mock` mode (standalone offline `localStorage`, zero backend needed) and `api` mode (Spring Boot 3.3.4 + MySQL REST API via `src/services/api/*`). Switch anytime using `VITE_DATA_SOURCE=mock|api` or the footer mode switcher without deleting or overwriting local mock data.

---

## 4. System Architecture

```mermaid
flowchart LR
    U["Browser (Customer / Admin)"] --> R["React 18 + React Router (src/App.jsx)"]
    R --> C["StoreContext (src/context/StoreContext.jsx)"]
    C --> LS["Browser localStorage (shopora_*)"]
    C --> M["Mock Data & Services (src/data/*, src/services/mockDataService.js)"]
    C --> A["Mock Auth (src/utils/mockAuth.js - Web Crypto PBKDF2)"]

    subgraph Future["Backend API (backend/ - Not Yet Connected to Frontend)"]
        SB["Spring Boot 3.3.4 REST Controllers"] --> SEC["Spring Security + JWT Filter"]
        SB --> SRV["Service Layer (@Transactional)"]
        SRV --> JPA["Spring Data JPA Repositories"]
        JPA --> DB[("MySQL (ecom_db)")]
    end

    M -. "Planned API mode (src/config/dataMode.js)" .-> SB
```

- **Frontend Architecture**: Single-page application (`index.html` → `src/main.jsx` → `src/App.jsx`) with `StoreProvider` wrapping the router. UI layout uses `Navbar` (hidden in the admin shell on `/admin` for admins and on `/admin/login`), page components in `src/pages/`, and `Footer`.
- **Backend Architecture**: Layered Spring Boot REST API (`controller` → `service` → `repository` → `entity`) using DTO request/response models, `GlobalExceptionHandler`, and stateless JWT authentication.

---

## 5. Complete Project Folder Structure

```text
Shopora/
├── .gitignore                          # Git ignore rules (node_modules, dist, .env*, logs, .vite)
├── README.md                           # Project documentation
├── Shopora E-Commerce UI Design.png    # UI design reference image
├── index.html                          # Vite HTML entry point
├── package.json                        # Frontend dependencies and npm scripts
├── package-lock.json                   # Locked npm dependency tree
├── postcss.config.js                   # PostCSS configuration
├── tailwind.config.js                  # Tailwind CSS configuration (darkMode: class)
├── vercel.json                         # Vercel SPA rewrite rules
├── vite.config.js                      # Vite configuration (port 5173, host: true)
├── public/
│   ├── favicon.svg
│   └── images/
│       ├── brand/                      # shopora-mark.svg
│       ├── categories/                 # 13 category SVG icons
│       ├── home/                       # hero-banner.png and trust-*.svg badges
│       ├── products/                   # Product PNG images
│       └── users/                      # User avatar images
├── scripts/
│   ├── generate-assets.js              # Generates SVG/PNG placeholder assets using sharp
│   └── verify-data.js                  # Validates mock data counts and public/ asset paths
├── src/
│   ├── App.jsx                         # Route definitions and AdminGuard
│   ├── main.jsx                        # React root mount with BrowserRouter & StoreProvider
│   ├── index.css                       # Tailwind directives and global styles
│   ├── config/
│   │   └── dataMode.js                 # DATA_SOURCE ('mock' | 'api') and apiBaseUrl
│   ├── context/
│   │   └── StoreContext.jsx            # Global cart, wishlist, auth, orders, addresses, theme state
│   ├── data/
│   │   ├── addresses.js                # Initial mock shipping addresses
│   │   ├── categories.js               # 13 product categories
│   │   ├── orders.js                   # Initial mock orders
│   │   ├── products.js                 # 13 catalog products with specs/variants
│   │   └── users.js                    # Mock customer/admin user definitions
│   ├── services/
│   │   └── mockDataService.js          # Query helpers for products, categories, deals, low-stock
│   ├── utils/
│   │   ├── addressValidation.js        # Shipping address form validation
│   │   ├── mockAuth.js                 # Web Crypto PBKDF2 salt/hash & constant-time verification
│   │   └── pricing.js                  # INR formatting, delivery fees, and coupon math
│   ├── components/
│   │   ├── admin/                      # SalesOverviewChart.jsx
│   │   ├── auth/                       # AuthIllustration.jsx (shared split-screen visual)
│   │   ├── cart/                       # CartItemRow.jsx, CartSummary.jsx
│   │   ├── checkout/                   # PaymentMethodSection.jsx, ShippingAddressSection.jsx
│   │   ├── layout/                     # Navbar.jsx, Footer.jsx
│   │   ├── orders/                     # OrderDetailsPanel.jsx
│   │   └── product/                    # ProductCard, ProductFilters, ProductImageGallery, etc.
│   └── pages/
│       ├── HomePage.jsx
│       ├── ProductListingPage.jsx
│       ├── ProductDetailsPage.jsx
│       ├── CartPage.jsx
│       ├── CheckoutPage.jsx
│       ├── OrderSuccessPage.jsx
│       ├── MyOrdersPage.jsx
│       ├── WishlistPage.jsx
│       ├── AddressBookPage.jsx
│       ├── LoginPage.jsx
│       ├── RegisterPage.jsx
│       ├── AccountPage.jsx             # My Account hub (/account)
│       ├── InfoPages.jsx               # ContactPage, TermsPage, PrivacyPage, NotFoundPage
│       ├── AdminLoginPage.jsx
│       └── AdminDashboardPage.jsx
└── backend/
    ├── Dockerfile                      # Multi-stage Maven + Eclipse Temurin 21 JRE build
    ├── .dockerignore
    ├── pom.xml                         # Spring Boot 3.3.4 Maven build
    └── src/
        ├── main/java/com/shopora/
        │   ├── ShoporaApplication.java
        │   ├── config/                 # DataInitializer, OpenApiConfig
        │   ├── controller/             # 10 REST controllers
        │   ├── dto/                    # Request/Response DTOs
        │   ├── entity/                 # JPA entities & enums
        │   ├── exception/              # GlobalExceptionHandler & custom exceptions
        │   ├── repository/             # Spring Data JPA repositories
        │   ├── security/               # SecurityConfig, JwtTokenProvider, JwtAuthenticationFilter
        │   └── service/                # Business services
        ├── main/resources/
        │   ├── application.properties
        │   └── application-local.properties.example
        └── test/
            ├── java/com/shopora/       # 5 JUnit test classes
            └── resources/application-test.properties
```

---

## 6. Application Features in Detail

- **Product Discovery & Filtering (`HomePage.jsx`, `ProductListingPage.jsx`, `ProductFilters.jsx`, `ProductListingToolbar.jsx`, `ProductPagination.jsx`)**:
  - Category links, search queries (`/products?q=...`), deals (`/products?deals=true`), sorting (`/products?sort=newest|bestsellers`), and URL-driven filter state.
- **Product Details & Variants (`ProductDetailsPage.jsx`, `ProductImageGallery.jsx`, `ProductInformation.jsx`, `ProductQuantitySelector.jsx`)**:
  - Displays multi-image gallery, pricing/discount percentage, color/storage variant selection, stock-bounded quantity picker, Add to Cart, and isolated Buy Now checkout (`buyNowItem` in `StoreContext`).
- **Cart & Coupon Calculation (`CartPage.jsx`, `CartItemRow.jsx`, `CartSummary.jsx`, `src/utils/pricing.js`)**:
  - Cart items are keyed by `productId::selectedColor::selectedStorage` and clamped to `maxStock`.
  - Free delivery applies at subtotal `>= ₹499` (otherwise `₹49` standard or `₹99` express).
  - Mock coupons supported in `MOCK_COUPONS`: `SHOPORA10` (10% off up to ₹5,000 on ₹1,000+) and `SAVE500` (₹500 off on ₹2,000+).
- **Checkout & Addresses (`CheckoutPage.jsx`, `ShippingAddressSection.jsx`, `PaymentMethodSection.jsx`, `AddressBookPage.jsx`)**:
  - Validated shipping address selection/creation (`addressValidation.js`), delivery speed selection, mock payment method selection, order creation into `StoreContext`, and navigation to `/order-success`.
- **Orders & Wishlist (`MyOrdersPage.jsx`, `OrderDetailsPanel.jsx`, `OrderSuccessPage.jsx`, `WishlistPage.jsx`)**:
  - Wishlist toggles persist across sessions; `MyOrdersPage` displays placed and mock orders with expandable details.
- **Dark Mode & Responsive Navigation (`Navbar.jsx`, `StoreContext.jsx`)**:
  - `darkMode` toggles the `dark` class on `document.documentElement`; `Navbar` includes desktop search, category bar, and an accessible mobile slide-out drawer.

---

## 7. Authentication and Authorization

Shopora separates customer and administrator authentication into dedicated portals:

| Portal | Route | Purpose |
|---|---|---|
| Customer Login | `/login` | Customer sign-in (`requiredRole: 'customer'`) |
| Customer Registration | `/register` | Customer account registration |
| Admin Login | `/admin/login` | Administrator sign-in (`requiredRole: 'admin'`) |
| Admin Dashboard | `/admin` | Protected Admin Console (`AdminGuard`) |

- **Role Separation**:
  - `LoginPage.jsx` enforces `requiredRole: 'customer'` and rejects admin credentials on the customer form. If an admin is already signed in and visits `/login`, it shows `You're Signed In` with a `Go to Admin Console` link and `Sign out to switch accounts` button.
  - `AdminLoginPage.jsx` enforces `requiredRole: 'admin'` and rejects customer credentials. If a customer is already signed in and visits `/admin/login`, it displays `Customer Session Active` without exposing the admin sign-in form.
- **Route Protection (`AdminGuard` in `src/App.jsx`)**:
  - Unauthenticated visits to `/admin` redirect to `/admin/login`.
  - Authenticated non-admin users receive `AdminAccessDenied`.
- **PBKDF2 Mock Credential Handling (`src/utils/mockAuth.js`)**:
  - Uses Web Crypto `PBKDF2` (`SHA-256`, `100,000` iterations, `16`-byte random salt, `256`-bit derived hash) with constant-time byte comparison (`constantTimeEqual`).
  - Plaintext passwords are never stored in `localStorage`; `sanitizeUser` strips `passwordSalt` and `passwordHash` before storing `shopora_current_user`.
- **Accessibility & Session**:
  - Password fields include accessible show/hide toggles (`aria-label`, `aria-pressed`), inline field alerts, and `Sign Out` clears `currentUser` while preserving cart, wishlist, addresses, and orders.

> **Important Security Notice**: Frontend mock authentication in `src/utils/mockAuth.js` is strictly for standalone client-side simulation and is **not** a replacement for production server-side authentication.

---

## 8. Admin Dashboard Documentation

Located in `src/pages/AdminDashboardPage.jsx`:
- **Sidebar Navigation (7 Sections)**: `Dashboard`, `Products`, `Categories`, `Low Stock`, `Orders`, `Users`, and `Analytics`.
- **KPI Cards & Revenue Calculation**: Displays computed store metrics, order counts, and revenue based on the active date-range filter.
- **Sales Overview Line Chart (`src/components/admin/SalesOverviewChart.jsx`)**: Interactive SVG/chart visualization paired with date presets (`7D`, `30D`, `90D`, `All`) and a custom start/end date-range picker.
- **Operational Tables & Controls**: Recent Orders table, Low Stock Products urgency indicators (`LOW_STOCK_THRESHOLD = 5`), top-bar search, notifications popover, light/dark mode toggle, and bottom/header admin profile menu with `Back to Storefront` and `Sign Out`.
- **Limitations**: Data comes from `mockDataService.js` and `StoreContext` mock orders/users; changes are not synced to a live backend database.

---

## 9. State Management and Data Persistence

All client state is managed in `src/context/StoreContext.jsx` and persisted to `localStorage`:

| Storage Key | Managed By | Purpose |
|---|---|---|
| `shopora_cart` | `StoreContext` | Cart items (`productId`, `quantity`, variants) |
| `shopora_wishlist` | `StoreContext` | Saved wishlist product IDs |
| `shopora_dark_mode` | `StoreContext` | Light/dark theme boolean |
| `shopora_current_user` | `StoreContext` | Sanitized active user session (`null` when signed out) |
| `shopora_registered_users` | `StoreContext` | Registered customer records (`passwordSalt`, `passwordHash`) |
| `shopora_coupon` | `StoreContext` | Applied coupon code |
| `shopora_addresses` | `StoreContext` | Saved shipping addresses |
| `shopora_orders` | `StoreContext` | Customer/mock order history |
| `shopora_last_order` | `StoreContext` | Most recent order for `/order-success` |
| `shopora_remember_email` | `LoginPage` | Optional remembered login email |

- `buyNowItem` is stored in React state only (not persisted to `localStorage`) to isolate direct purchases from the main cart.
- `logout()` resets `currentUser` to `null` while preserving cart, wishlist, addresses, and orders.

---

## 10. Backend Documentation

The `backend/` directory contains a standalone **Spring Boot 3.3.4** (Java 21) REST API configured for MySQL (`ecom_db`) with stateless JWT security and Swagger UI (`/swagger-ui/index.html`).

### Verified Backend Controllers & Endpoints

| Controller | Base Path | Verified Endpoints | Access |
|---|---|---|---|
| `HealthController` | `/api` | `GET /health` | Public |
| `AuthController` | `/api/auth` | `POST /register`, `POST /login`, `GET /me`, `PUT /profile`, `PUT /password` | Public (`register`, `login` rate-limited), Authenticated (`me`, `profile`, `password`) |
| `ProductController` | `/api` | `GET /products`, `GET /products/all`, `GET /products/{id}`, `GET /products/slug/{slug}`, `GET /products/{id}/image`, `GET /products/search`, `GET /products/deals`, `GET /products/featured`, `GET /products/brands`, `POST /products`, `POST /products/json`, `PUT /products/{id}`, `PUT /products/{id}/json`, `PATCH /products/{id}/stock`, `DELETE /products/{id}` | Public (`GET`), `ROLE_ADMIN` (`POST`, `PUT`, `PATCH`, `DELETE`) |
| `CategoryController` | `/api/categories` | `GET /`, `GET /{id}`, `GET /slug/{slug}`, `POST /`, `PUT /{id}`, `DELETE /{id}?reassignToId=...` | Public (`GET`), `ROLE_ADMIN` (`POST`, `PUT`, `DELETE`) |
| `CartController` | `/api/cart` | `GET /?couponCode=...`, `POST /items`, `PUT /items/{itemId}`, `DELETE /items/{itemId}`, `DELETE /` | Authenticated (variant-aware, aggregated stock validation) |
| `OrderController` | `/api/orders` | `POST /checkout`, `GET /`, `GET /my-orders`, `GET /{id}`, `GET /track/{orderNumber}`, `POST /{id}/cancel` | Authenticated (authoritative pricing, pessimistic locks, honest `paymentStatus`) |
| `AddressController` | `/api/addresses` | `GET /`, `POST /`, `PUT /{id}`, `DELETE /{id}`, `PUT /{id}/default` | Authenticated (owner-isolated) |
| `WishlistController` | `/api/wishlist` | `GET /`, `POST /{productId}`, `DELETE /{productId}`, `GET /check/{productId}` | Authenticated |
| `AdminController` | `/api/admin` | `GET /dashboard?startDate=...&endDate=...`, `GET /orders`, `PUT /orders/{id}/status`, `GET /low-stock`, `GET /users`, `PUT /users/{id}/status` | `ROLE_ADMIN` |

- **Security (`SecurityConfig.java`, `AuthRateLimitFilter.java`)**: Stateless JWT sessions, `BCryptPasswordEncoder`, `JwtAuthenticationFilter` (rejects disabled accounts), `AuthRateLimitFilter` (30 req/60s per IP on `/api/auth/login` and `/api/auth/register`), `JwtAuthEntryPoint`, and CORS configured via `shopora.cors.allowed-origins`.
- **Pricing & Checkout Reliability (`PricingRules.java`, `OrderService.java`)**: Authoritative server-side delivery fee (`₹0` ≥ ₹499, `₹49` standard, `₹99` express) and coupons (`SHOPORA10`, `SAVE500`), pessimistic write locks (`findByIdForUpdate`) sorted by product ID to prevent overselling, collision-checked order numbers, historical `OrderItem` snapshot preservation on product deletion, status transition enforcement, and automatic stock restore on cancellation. Simulated/mock payments are recorded as `MOCK_DEMO` (COD as `PENDING`), never `PAID`.
- **Seeding (`DataInitializer.java`)**: Profile-gated to `@Profile({"local", "dev", "test"})` and `shopora.seed.enabled=true` (disabled by default in production); idempotent per natural key (`email`, `slug`, `orderNumber`).
- **Frontend Integration Status**: Connected via `src/services/api/*` and `StoreContext.jsx` when `VITE_DATA_SOURCE=api` (or footer Data Mode toggle).

---

## 11. Prerequisites

- **Frontend**: Node.js (LTS recommended) and `npm`
- **Backend (optional, for running `backend/`)**: Java 21 LTS, Maven 3.9+, MySQL 8+
- **Version Control**: Git

---

## 12. Installation and Setup

### Clone the Repository

```bash
git clone https://github.com/Mohammad-Asfin/Shopora.git
cd Shopora
```

### Frontend Installation & Run (from `D:\Java Full Stack\Shopora`)

```bash
# Install dependencies
npm install

# Start Vite development server (http://localhost:5173)
npm run dev

# Build production bundle into dist/
npm run build

# Preview production build locally (http://localhost:4173)
npm run preview

# Verify mock data and static assets
node scripts/verify-data.js
```

### Backend Setup (Optional — `backend/`)

1. Copy `backend/src/main/resources/application-local.properties.example` to `backend/src/main/resources/application-local.properties` and set your local MySQL credentials.
2. Ensure MySQL is running on port `3306` (`createDatabaseIfNotExist=true` creates `ecom_db` automatically).
3. Start Spring Boot:

```bash
cd backend
mvn spring-boot:run
```

### Running Frontend & Backend Simultaneously (API Mode)

1. Start MySQL and copy `backend/src/main/resources/application-local.properties.example` to `backend/src/main/resources/application-local.properties` with your local credentials (`shopora.seed.enabled=true`).
2. Terminal 1 (Backend on `http://localhost:8080`):
   ```bash
   cd backend
   mvn spring-boot:run
   ```
3. Terminal 2 (Frontend on `http://localhost:5173`):
   Create `.env.local` from `.env.example` with `VITE_DATA_SOURCE=api` and `VITE_API_BASE_URL=http://localhost:8080/api`, then run:
   ```bash
   npm run dev
   ```
4. Switch between **Mock Mode** and **API Mode** anytime using the footer **Data: Mock Mode / API Mode** button or `VITE_DATA_SOURCE`. API mode uses separate `shopora_api_token` / `shopora_api_user` keys and never overwrites local mock data.

---

## 13. Environment Variables

### Frontend (`.env.example` → `.env.local`)

| Variable | Purpose | Default | Example |
|---|---|---|---|
| `VITE_DATA_SOURCE` | Active data source (`mock` or `api`) | `mock` | `api` |
| `VITE_API_BASE_URL` | Spring Boot REST API base URL | `http://localhost:8080/api` | `http://localhost:8080/api` |

Local `.env` and `.env.*` files are ignored by `.gitignore` (except `.env.example`). Never place secrets or database credentials in `VITE_*` variables.

### Backend (`backend/src/main/resources/application.properties`)

| Variable | Purpose | Required | Example |
|---|---|---|---|
| `SPRING_PROFILES_ACTIVE` | Active Spring profile | No (default `local`) | `local` |
| `PORT` / `SERVER_PORT` | Backend HTTP port | No (default `8080`) | `8080` |
| `DB_URL` / `MYSQL_URL` | JDBC connection URL | For non-default DB | `jdbc:mysql://localhost:3306/ecom_db` |
| `DB_USERNAME` / `MYSQLUSER` | MySQL username | Yes | `root` |
| `DB_PASSWORD` / `MYSQLPASSWORD` | MySQL password | Yes | `CHANGE_ME` |
| `JWT_SECRET` | HMAC secret for JWT signing | Yes in production | `CHANGE_ME_STRONG_SECRET` |
| `JWT_EXPIRATION_MS` | JWT expiration in milliseconds | No (default `3600000`) | `3600000` |
| `ADMIN_EMAIL` | Seeded admin email | No | `admin@shopora.com` |
| `ADMIN_PASSWORD` | Seeded admin password | Yes in production | `CHANGE_ME` |
| `FRONTEND_URL` | Comma-separated CORS allowed origins | No | `http://localhost:5173` |

---

## 14. Available npm Scripts

Run from `D:\Java Full Stack\Shopora`:

| Script | Command | Description |
|---|---|---|
| `dev` | `npm run dev` | Starts Vite dev server on port `5173` (`host: true`) |
| `build` | `npm run build` | Builds production bundle into `dist/` |
| `preview` | `npm run preview` | Serves the `dist/` production build locally |

---

## 15. Data Verification and Asset Generation

- **`node scripts/verify-data.js`**: Imports `mockDataService.js` and verifies that all product/category image paths resolve to real files in `public/`. Current verified counts:
  - Products: `13`
  - Categories: `13`
  - Orders: `3`
  - Users: `2`
  - Addresses: `2`
  - Deal products: `5`
  - Featured products: `10`
  - Low-stock products: `11`
  - Missing assets: `0`
- **`node scripts/generate-assets.js`**: Uses `sharp` to regenerate SVG category icons and PNG product/home/user placeholder assets into `public/images/`.

---

## 16. Application Routes

Verified in `src/App.jsx`:

| Route | Component | Access |
|---|---|---|
| `/` | `HomePage` | Public |
| `/products` | `ProductListingPage` | Public |
| `/products/:slug` | `ProductDetailsPage` | Public |
| `/cart` | `CartPage` | Public |
| `/checkout` | `CheckoutPage` | Public (mock checkout) |
| `/order-success` | `OrderSuccessPage` | Public |
| `/orders` | `MyOrdersPage` | Public (mock orders) |
| `/wishlist` | `WishlistPage` | Public |
| `/login` | `LoginPage` | Public (Customer portal) |
| `/register` | `RegisterPage` | Public (Customer registration) |
| `/account` | `AccountRoute` (`AccountPage`, or `AddressBookPage` when `?tab=addresses`) | Public |
| `/contact` | `ContactPage` | Public |
| `/terms` | `TermsPage` | Public |
| `/privacy` | `PrivacyPage` | Public |
| `/admin/login` | `AdminLoginPage` | Public (Admin login portal) |
| `/admin` | `AdminGuard` → `AdminDashboardPage` | Admin role only |
| `*` | `NotFoundPage` (`404 — Page Not Found`) | Public |

---

## 17. Testing and Quality Assurance

- **Automated Frontend Checks**:
  - `npm run build` — verifies Vite bundling and JSX compilation.
  - `node scripts/verify-data.js` — verifies mock data integrity and `public/` asset resolution.
  - *(Note: No frontend unit/E2E test runner such as Vitest or Playwright is configured in `package.json`.)*
- **Automated Backend Tests (`backend/src/test/java/com/shopora/`)**:
  - `ShoporaApplicationTests`, `AuthServiceTest`, `CartServiceTest`, `OrderServiceTest`, `ProductServiceTest` (run via `cd backend && mvn test` using H2 in-memory DB).
- **Manual QA Checklist**:
  - Responsive layout (`360px`, `390px`, `768px`, `1024px`, `1440px`), light/dark mode toggle, Customer vs. Admin login role isolation, `/admin` redirect when unauthenticated, cart/wishlist persistence across logout, and zero browser console errors.

---

## 18. Deployment

- **GitHub (`main` branch)**: `https://github.com/Mohammad-Asfin/Shopora.git`
  - Normal workflow: `git add ...` → `git commit -m "..."` → `git push origin main`.
- **Vercel (`https://shopora-rouge.vercel.app/`)**:
  - Root directory: repository root (`.`)
  - Build command: `npm run build`
  - Output directory: `dist`
  - Production branch: `main`
  - SPA routing: `vercel.json` rewrites non-asset paths to `/index.html` so direct refreshes on `/login`, `/admin/login`, `/admin`, and `/products` return HTTP `200`.
- **Backend Container (`backend/Dockerfile`)**:
  - Multi-stage Maven + Eclipse Temurin 21 JRE image configured for port `8080`.

---

## 19. Troubleshooting

- **Missing assets or broken images**: Run `node scripts/verify-data.js` from `D:\Java Full Stack\Shopora` to detect missing files in `public/`.
- **Port `5173` already in use**: Stop the conflicting process or pass `--port <port>` (`npm run dev -- --port 5174`).
- **Direct route refresh returns 404 on static host**: Ensure `vercel.json` rewrite rules are active.
- **Admin access denied on `/admin`**: Sign out from any customer session and sign in via `/admin/login` with an administrator account.
- **Stale `localStorage` state**: Clear `shopora_*` keys in browser DevTools Application storage and reload.
- **Backend DB connection errors**: Confirm MySQL is running on `3306` and `backend/src/main/resources/application-local.properties` has valid credentials.

---

## 20. Security Considerations

- Never commit `.env`, `.env.*`, `application-local.properties`, or real credentials/tokens to Git (`.gitignore` excludes them).
- Frontend PBKDF2 mock auth (`src/utils/mockAuth.js`) is for local/demo simulation only; production deployments must enforce server-side authentication and authorization.
- In `backend/`, always override default `JWT_SECRET` and `ADMIN_PASSWORD` environment variables in production.

---

## 21. Future Improvements

*(Planned work — not yet implemented in the live frontend)*
- Connect frontend `StoreContext` / services (`DATA_SOURCE = 'api'`) to the Spring Boot REST API.
- Production JWT authentication and session refresh flow in the frontend.
- Real payment gateway integration and persistent server-side orders.
- Live admin CRUD operations for products, categories, inventory, and order status updates.
- Automated frontend unit and E2E test suite (e.g., Vitest + Playwright).

---

## 22. Contributing

1. Clone the repository and create a feature branch from `main`.
2. Run `npm install`, `npm run build`, and `node scripts/verify-data.js` from `D:\Java Full Stack\Shopora`.
3. Keep `.gitignore` clean (never commit `node_modules/`, `dist/`, or `.env*`).
4. Open a pull request against `main`.

---

## 23. License

No `LICENSE` file is currently specified in this repository.

---

## 24. Project Links

- **Live Application**: https://shopora-rouge.vercel.app/
- **GitHub Repository**: https://github.com/Mohammad-Asfin/Shopora.git
