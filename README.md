<div align="center">

<img src="public/images/brand/shopora-mark.svg" alt="Shopora Logo" width="76" height="76" />

# 🛍️ Shopora

### A Modern Full-Stack E-Commerce Platform

<p>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-18.3.1-61DAFB?style=for-the-badge&logo=react&logoColor=0B1020" alt="React 18.3.1" /></a>
  <a href="https://vite.dev/"><img src="https://img.shields.io/badge/Vite-6.1.0-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 6.1.0" /></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-3.4.17-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 3.4.17" /></a>
  <a href="https://reactrouter.com/"><img src="https://img.shields.io/badge/React_Router-6.28.2-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white" alt="React Router 6.28.2" /></a>
  <a href="https://adoptium.net/"><img src="https://img.shields.io/badge/Java-21_LTS-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white" alt="Java 21" /></a>
  <a href="https://spring.io/projects/spring-boot"><img src="https://img.shields.io/badge/Spring_Boot-3.3.4-6DB33F?style=for-the-badge&logo=springboot&logoColor=white" alt="Spring Boot 3.3.4" /></a>
  <a href="https://spring.io/projects/spring-security"><img src="https://img.shields.io/badge/Spring_Security-JWT-6DB33F?style=for-the-badge&logo=springsecurity&logoColor=white" alt="Spring Security & JWT" /></a>
  <a href="https://www.mysql.com/"><img src="https://img.shields.io/badge/MySQL-8+-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL 8+" /></a>
  <a href="https://flywaydb.org/"><img src="https://img.shields.io/badge/Flyway-Migrations-CC0200?style=for-the-badge&logo=flyway&logoColor=white" alt="Flyway" /></a>
  <a href="https://maven.apache.org/"><img src="https://img.shields.io/badge/Maven-Build-C71A36?style=for-the-badge&logo=apachemaven&logoColor=white" alt="Maven" /></a>
  <a href="https://www.docker.com/"><img src="https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" /></a>
  <a href="https://shopora-rouge.vercel.app/"><img src="https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel Live Demo" /></a>
</p>

<p>
  <strong>Shopora</strong> is a modern full-stack e-commerce platform designed to deliver a seamless online shopping experience through a responsive storefront, secure authentication, product discovery, shopping cart, checkout, order management, and an administrative dashboard.
</p>

<p>
  Built with a <strong>React + Vite</strong> frontend, a <strong>Java 21 + Spring Boot 3.3.4</strong> REST API backend, <strong>MySQL</strong> persistence with <strong>Flyway</strong> migrations, stateless <strong>JWT</strong> authentication, and permanent <strong>Mock Mode / API Mode</strong> switching.
</p>

<p>
  <strong>Author:</strong> Mohammad Asfin &nbsp;|&nbsp;
  <strong>Frontend:</strong> React + Vite &nbsp;|&nbsp;
  <strong>Backend:</strong> Java + Spring Boot &nbsp;|&nbsp;
  <strong>Database:</strong> MySQL &nbsp;|&nbsp;
  <strong>License:</strong> Not specified
</p>

<p>
  <a href="#-7-frontend-setup">🚀 Quick Start</a> &nbsp;•&nbsp;
  <a href="#-6-project-structure">📁 Project Structure</a> &nbsp;•&nbsp;
  <a href="#-10-environment-variables">⚙️ Configuration</a> &nbsp;•&nbsp;
  <a href="#-14-api-documentation">📚 API Documentation</a> &nbsp;•&nbsp;
  <a href="#-3-screenshots">🖼️ Screenshots</a> &nbsp;•&nbsp;
  <a href="https://github.com/Mohammad-Asfin/Shopora/issues">🐛 Report Bug</a>
</p>

</div>

---

> **Deployment Status:** The React + Vite storefront is live on Vercel at [shopora-rouge.vercel.app](https://shopora-rouge.vercel.app/) running in standalone **Mock Mode** (`VITE_DATA_SOURCE=mock`). The **Spring Boot + MySQL** backend is production-ready in `backend/` with Flyway migrations and a Render blueprint (`render.yaml`), while **live production backend deployment and remote MySQL integration are pending**.

---

## 📋 Table of Contents

- [1. Project Overview](#-1-project-overview)
- [2. Features](#-2-features)
- [3. Screenshots](#-3-screenshots)
- [4. Technology Stack](#-4-technology-stack)
- [5. System Architecture](#-5-system-architecture)
- [6. Project Structure](#-6-project-structure)
- [7. Frontend Setup](#-7-frontend-setup)
- [8. Backend Setup](#-8-backend-setup)
- [9. MySQL Configuration](#-9-mysql-configuration)
- [10. Environment Variables](#-10-environment-variables)
- [11. Running Frontend and Backend](#-11-running-frontend-and-backend)
- [12. Mock Mode vs API Mode](#-12-mock-mode-vs-api-mode)
- [13. Dummy Data and Database Seeding](#-13-dummy-data-and-database-seeding)
- [14. API Documentation](#-14-api-documentation)
- [15. Authentication and Authorization](#-15-authentication-and-authorization)
- [16. Database Schema](#-16-database-schema)
- [17. Deployment](#-17-deployment)
- [18. Testing](#-18-testing)
- [19. Security](#-19-security)
- [20. Future Improvements](#-20-future-improvements)
- [21. Author](#-21-author)
- [22. License](#-22-license)

---

## 🎯 1. Project Overview

**Shopora** (*"Shop Smart. Live Better."*) serves two distinct user roles:

- **Customers** — Browse products, search and filter catalogs, inspect variants and pricing, save items to a wishlist, manage shipping addresses, complete checkout, track orders, and manage their profile.
- **Administrators** — Access a protected Admin Console (`/admin`) with dashboard KPIs, revenue charts, custom date-range filtering, low-stock inventory management, product and category CRUD, order fulfillment status updates, and user status controls.

### Dual Data-Source Design
Shopora permanently preserves **both** standalone offline mock data and full REST API integration:
- **Mock Mode (`VITE_DATA_SOURCE=mock`)** — Runs out of the box with zero backend using `src/data/*` and browser `localStorage`.
- **API Mode (`VITE_DATA_SOURCE=api`)** — Connects through `src/services/api/*` (Axios) to the Spring Boot 3.3.4 REST API and MySQL database without modifying or overwriting local mock data.

---

## ✨ 2. Features

### Customer Storefront
- **Homepage & Discovery**: Promotional hero carousel (touch/swipe & keyboard controls), category strip, Featured Products, Today's Deals with expiry checks, Best Sellers, and Recently Viewed history.
- **Search & Filtering**: Live header search suggestions (products, brands, categories) with recent search history, URL-synced filters (category, brand, price, rating, discount, availability), sorting, and pagination.
- **Product Details**: Image gallery with zoom modal, variant selection (color/storage), stock-aware quantity selector, Add to Cart, Buy Now, and Quick View modal.
- **Cart & Pricing**: Variant-keyed cart rows, live stock validation, coupon support (`SHOPORA10`, `SAVE500`), and unified INR pricing rules (`₹0` delivery ≥ ₹499, `₹49` standard, `₹99` express).
- **Wishlist & Addresses**: Persistent wishlist and full address book management (add, edit, delete, set default).
- **Checkout & Orders**: Multi-section checkout with duplicate-submission guard, backend-authoritative order totals (in API mode), collision-free order numbers, Order Success summary, My Orders history, and order cancellation with stock restoration.
- **Account Experience**: Role-based `/account` hub (`CustomerAccountView` and `AdminAccountView`), profile editing, password change, notification preferences, and local activity log.
- **Theme & Accessibility**: Complete Light & Dark mode with pre-paint initialization and system preference fallback, skip-to-content link, reduced-motion support, and responsive layouts (`320px`–`1440px`).

### Admin Console (`/admin`)
- **Dedicated Portal**: Separate `/admin/login` split-screen login and `AdminGuard` role protection.
- **7 Management Sections**: Dashboard, Products, Categories, Low Stock / Inventory, Orders, Users, and Analytics.
- **Live CRUD & Sync**: Add/edit/delete products, adjust stock & low-stock alert thresholds, manage categories with safe reassignment, update order fulfillment statuses with lifecycle validation, and activate/deactivate customer accounts.
- **Analytics & Filtering**: KPI cards, `SalesOverviewChart` revenue chart, custom date-range picker (`7D`, `30D`, `90D`, `All`, or custom dates), actionable notifications, and admin profile menu.

### Backend API (`backend/`)
- **Authoritative Checkout**: Pessimistic write locks (`findByIdForUpdate`) sorted by product ID to prevent concurrent overselling; server-side pricing and coupon validation.
- **Historical Order Integrity**: Deleting a product detaches `order_items.product_id` (`ON DELETE SET NULL`) so historical order snapshots remain intact.
- **Security Hardening**: Stateless JWT authentication, BCrypt hashing, `AuthRateLimitFilter` (30 req/60s per IP on `/api/auth/login` and `/api/auth/register`), active-account checks, and strict production seeding guards.
- **Flyway & Production Profile**: Non-destructive `V1__initial_schema.sql` migration, `application-prod.properties` with HikariCP pooling, and `ddl-auto=validate`.

---

## 🖼️ 3. Screenshots

### Committed Design Reference & Storefront Assets

| UI Design Reference | Homepage Hero Banner |
| :---: | :---: |
| ![Shopora UI Design Reference](Shopora%20E-Commerce%20UI%20Design.png) | ![Shopora Hero Banner](public/images/home/hero-banner.png) |

> **Adding Live App Screenshots:** Dedicated runtime screenshots (storefront, product details, checkout, dark mode, and Admin Console) are not yet committed to the repository. To add them later:
> 1. Capture PNG screenshots in a new `docs/screenshots/` folder (e.g., `home-light.png`, `home-dark.png`, `admin-dashboard.png`).
> 2. Embed them here using relative paths such as `![Homepage](docs/screenshots/home-light.png)`.

---

## 🧰 4. Technology Stack

### Frontend (Repository Root)
| Technology | Version | Purpose |
| :--- | :--- | :--- |
| React | `^18.3.1` | Component UI library |
| Vite | `^6.1.0` | Dev server & production bundler |
| Tailwind CSS | `^3.4.17` | Utility-first styling & `class` dark mode |
| React Router DOM | `^6.28.2` | Client-side routing & route guards |
| Axios | `^1.7.9` | Centralized HTTP client for API mode |
| Lucide React | `^0.475.0` | UI icon system |
| Web Crypto API | Built-in | PBKDF2 mock credential hashing (Mock Mode) |
| Sharp | `^0.35.5` | Local asset generation script (`scripts/generate-assets.js`) |

### Backend (`backend/`)
| Technology | Version | Purpose |
| :--- | :--- | :--- |
| Java | `21 LTS` | Backend runtime |
| Spring Boot | `3.3.4` | Web, Data JPA, Security, Validation |
| Spring Security + JJWT | `0.12.6` | Stateless JWT authentication & RBAC |
| MySQL Connector/J | Managed | Production & local MySQL 8+ driver |
| Flyway (`core` + `mysql`) | Managed | Versioned non-destructive SQL migrations |
| Springdoc OpenAPI | `2.6.0` | Swagger UI (disabled in `prod` by default) |
| Maven | `3.9+` | Dependency management & packaging |
| H2 Database | Test scope | Isolated in-memory DB for JUnit/MockMvc tests |
| Docker | Multi-stage | Eclipse Temurin 21 JRE container build |

---

## 🏗️ 5. System Architecture

```text
React + Vite Frontend (src/pages/, src/components/, StoreContext)
        │
        ├── Mock Mode (default) ──▶ src/data/* + mockAuth.js + localStorage (offline)
        │
        └── API Mode ─────────────▶ Centralized API Service Layer (src/services/api/*)
                                            │
                                            ▼
                                 Spring Boot REST API (Controllers)
                                            │
                                            ▼
                             Spring Security + AuthRateLimitFilter + JWT
                                            │
                                            ▼
                                 Service Layer (@Transactional, PricingRules)
                                            │
                                            ▼
                                 Spring Data JPA (Repositories & Locks)
                                            │
                                            ▼
                                 MySQL Database (Flyway V1 Schema)
```

---

## 📁 6. Project Structure

```text
Shopora/
├── .env.example                            # Frontend env template (VITE_DATA_SOURCE, VITE_API_BASE_URL)
├── .gitignore                              # Excludes node_modules, dist, .env*, application-local.properties
├── README.md                               # Project documentation
├── render.yaml                             # Render Docker deployment blueprint (backend)
├── vercel.json                             # Vercel SPA rewrite configuration
├── package.json                            # Frontend scripts & dependencies
├── vite.config.js                          # Vite dev server (port 5173) & build config
├── tailwind.config.js                      # Tailwind config (darkMode: 'class')
├── Shopora E-Commerce UI Design.png        # Reference UI design sheet
├── public/images/                          # Brand mark, hero banner, trust, category, product & user assets
├── scripts/
│   ├── generate-assets.js                  # Generates placeholder PNG/SVG assets with sharp
│   └── verify-data.js                      # Verifies mock dataset integrity & public/ asset paths
├── src/
│   ├── App.jsx                             # Lazy-loaded routes, AdminGuard & ApiStatusBanner
│   ├── config/dataMode.js                  # Permanent 'mock' | 'api' resolution & override helpers
│   ├── context/StoreContext.jsx            # Unified state store for Mock Mode and API Mode
│   ├── data/                               # Original preserved mock datasets (products, categories, orders, users, addresses)
│   ├── services/
│   │   ├── mockDataService.js              # Mock mode catalog queries
│   │   └── api/                            # Axios client, DTO adapters & 8 module API services
│   ├── utils/                              # pricing.js, mockAuth.js, addressValidation.js, accountHelpers.js
│   ├── components/                         # account/, admin/, auth/, cart/, checkout/, layout/, orders/, product/
│   └── pages/                              # Storefront, auth, account, orders, info & Admin Console pages
└── backend/
    ├── Dockerfile                          # Multi-stage JDK 21 build + non-root JRE 21 runtime
    ├── pom.xml                             # Spring Boot 3.3.4 + Flyway + JJWT + MySQL Maven config
    └── src/
        ├── main/java/com/shopora/
        │   ├── config/                     # DataInitializer (profile-gated), OpenApiConfig
        │   ├── controller/                 # 9 REST controllers
        │   ├── dto/                        # Request/Response DTOs with Bean Validation
        │   ├── entity/                     # JPA entities & enums
        │   ├── exception/                  # GlobalExceptionHandler & custom exceptions
        │   ├── repository/                 # Spring Data JPA repositories & pessimistic locks
        │   ├── security/                   # SecurityConfig, JwtTokenProvider, JwtAuthenticationFilter, AuthRateLimitFilter
        │   └── service/                    # Business services & PricingRules
        ├── main/resources/
        │   ├── application.properties              # Base/local defaults (seed disabled unless opted in)
        │   ├── application-prod.properties         # Strict prod profile (MySQL, Flyway, validate, no seed)
        │   ├── application-local.properties.example # Local DB template (copy & fill locally)
        │   └── db/migration/
        │       └── V1__initial_schema.sql          # Flyway non-destructive initial MySQL schema
        └── test/
            ├── java/com/shopora/           # Auth, Cart, Order, Product & ShoporaIntegrationTest
            └── resources/application-test.properties # H2 test config
```

---

## 💻 7. Frontend Setup

### Prerequisites
- **Node.js** (v18+ / v22 LTS recommended) and **npm**
- **Git**

### Install & Start

```bash
git clone https://github.com/Mohammad-Asfin/Shopora.git
cd Shopora

# Install dependencies
npm install

# Start Vite dev server (http://localhost:5173)
npm run dev
```

### Build & Verify

```bash
# Build production bundle into dist/
npm run build

# Preview production build locally (http://localhost:4173)
npm run preview

# Validate mock catalog data & image asset paths
node scripts/verify-data.js
```

> **Windows Note (PowerShell):** Run all frontend commands directly from the repository root (`D:\Java Full Stack\Shopora`). Use `;` instead of `&&` when chaining commands in PowerShell 5.1.

---

## ☕ 8. Backend Setup

### Prerequisites
- **Java 21 LTS**
- **Maven 3.9+**
- **MySQL 8+**

### Configure & Run Locally

**macOS / Linux:**
```bash
cd backend
cp src/main/resources/application-local.properties.example src/main/resources/application-local.properties
# Edit application-local.properties with your local MySQL password and JWT secret
mvn spring-boot:run
```

**Windows (PowerShell):**
```powershell
cd backend
Copy-Item src\main\resources\application-local.properties.example src\main\resources\application-local.properties
# Edit application-local.properties with your local MySQL password and JWT secret
mvn spring-boot:run
```

The backend runs at `http://localhost:8080`. Check health at `http://localhost:8080/api/health`.

---

## 🗄️ 9. MySQL Configuration

1. Start your local MySQL 8+ service on port `3306`.
2. In local development (`application-local.properties`), `createDatabaseIfNotExist=true` automatically creates `ecom_db` on first startup:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/ecom_db?createDatabaseIfNotExist=true&serverTimezone=UTC&useSSL=false&allowPublicKeyRetrieval=true
   spring.datasource.username=root
   spring.datasource.password=YOUR_LOCAL_MYSQL_PASSWORD
   ```
3. In **production**, create the MySQL database through your managed provider and pass `DB_URL` with SSL enabled (e.g., `sslMode=REQUIRED`). Production uses Flyway (`spring.flyway.enabled=true`) and `spring.jpa.hibernate.ddl-auto=validate` — it **never** drops or recreates tables.

---

## ⚙️ 10. Environment Variables

### Frontend (`.env.example` → `.env.local`)

| Variable | Description | Default | Example |
| :--- | :--- | :--- | :--- |
| `VITE_DATA_SOURCE` | Active mode (`mock` or `api`) | `mock` | `api` |
| `VITE_API_BASE_URL` | Spring Boot REST API base URL | `http://localhost:8080/api` | `https://your-backend/api` |

> Never put database credentials or secrets in `VITE_*` variables — Vite bundles them into public client JS.

### Backend — Local Development (`application-local.properties`)
Copy `backend/src/main/resources/application-local.properties.example` (gitignored). Supports `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `FRONTEND_URL`, `shopora.seed.enabled=true`, `shopora.admin.email`, `shopora.admin.password`, and `shopora.admin.name`.

### Backend — Production (`SPRING_PROFILES_ACTIVE=prod`)

| Variable | Required | Default / Example | Notes |
| :--- | :---: | :--- | :--- |
| `SPRING_PROFILES_ACTIVE` | Yes | `prod` | Activates `application-prod.properties` |
| `DB_URL` | Yes | `jdbc:mysql://<host>:<port>/<db>?serverTimezone=UTC&sslMode=REQUIRED` | Fails fast if missing |
| `DB_USERNAME` | Yes | `<mysql-user>` | No default in `prod` |
| `DB_PASSWORD` | Yes | `<mysql-password>` | No default in `prod` |
| `JWT_SECRET` | Yes | `<32+-char-random-secret>` | No default in `prod` |
| `JWT_EXPIRATION_MS` | No | `3600000` | 1 hour default |
| `FRONTEND_URL` | No | `https://shopora-rouge.vercel.app` | Comma-separated CORS origins |
| `SEED_ENABLED` | No | `false` | Must stay `false` in production |
| `SWAGGER_ENABLED` | No | `false` | Disabled in production by default |
| `PORT` | No | `8080` | Dynamic port supported by cloud hosts |

---

## 🔄 11. Running Frontend and Backend

Run both services simultaneously in two terminals:

**Terminal 1 — Spring Boot Backend (`http://localhost:8080`):**
```bash
cd backend
mvn spring-boot:run
```

**Terminal 2 — React + Vite Frontend (`http://localhost:5173`):**
Create `.env.local` in the repository root:
```env
VITE_DATA_SOURCE=api
VITE_API_BASE_URL=http://localhost:8080/api
```
Then start Vite:
```bash
npm run dev
```

Verify connectivity at `http://localhost:8080/api/health` → `{"status":"UP","database":"CONNECTED",...}`.

---

## 🔀 12. Mock Mode vs API Mode

| Capability | Mock Mode (`VITE_DATA_SOURCE=mock`) | API Mode (`VITE_DATA_SOURCE=api`) |
| :--- | :--- | :--- |
| Backend required | No (works fully offline) | Yes (Spring Boot + MySQL) |
| Data source | `src/data/*` + `localStorage` | Spring Boot REST API + MySQL |
| Auth mechanism | Demo accounts + Web Crypto PBKDF2 | Spring Security + BCrypt + JWT |
| Storage keys | `shopora_cart`, `shopora_orders`, etc. | Separate `shopora_api_token`, `shopora_api_user` |
| If backend is down | Not applicable | Shows alert banner (**Retry** / **Switch to Mock Mode**); never fakes writes |

**How to switch modes:**
1. Click the **Data: Mock Mode / API Mode** button in the footer (sets `shopora_data_source_override` and reloads without deleting mock data), **or**
2. Set `VITE_DATA_SOURCE=mock` or `VITE_DATA_SOURCE=api` in `.env.local` (or Vercel env vars) and restart/redeploy.

---

## 🌱 13. Dummy Data and Database Seeding

- **Frontend Mock Data**: Permanently preserved in `src/data/` (`13` products, `13` categories, `3` orders, `2` users, `2` addresses).
- **Backend Local Seeder (`DataInitializer.java`)**: Strictly gated to `@Profile({"local", "dev", "test"})` and `shopora.seed.enabled=true` (defaults to `false` in `application.properties` and hardcoded `false` in `application-prod.properties`).
- **Idempotency**: Checks natural keys (`email`, `slug`, `orderNumber`) so repeated restarts never duplicate records.
- **Seeded Local/Dev Counts**: `13` categories, `13` products (using local `/images/products/...` paths), `2` dev users (`admin@shopora.com`, `john@example.com` — configure local admin password via `shopora.admin.password` / `ADMIN_PASSWORD`), `2` sample addresses, and `3` sample orders (`MOCK_DEMO` payment status).
- **Production Safety**: Dummy users, products, and orders are **never** seeded into production MySQL.

---

## 📚 14. API Documentation

Base URL: `http://localhost:8080/api` (local). Interactive Swagger UI (local/non-prod only): `/swagger-ui/index.html`.

### Health
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Application and database connectivity status |

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/register` | Public (rate-limited) | Register customer account (BCrypt hashed) |
| `POST` | `/login` | Public (rate-limited) | Authenticate user and return JWT |
| `GET` | `/me` | Authenticated | Fetch current user profile |
| `PUT` | `/profile` | Authenticated | Update name and phone number |
| `PUT` | `/password` | Authenticated | Change password after verifying current password |

### Products (`/api/products` & `/api/product`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/products` | Public | Paginated list with keyword, category, brand, price, rating, stock, `featuredOnly`, `dealsOnly`, `availableOnly`, and allowlisted `sortBy` |
| `GET` | `/products/all` | Public | Unpaginated full catalog |
| `GET` | `/products/{id}` | Public | Single product by ID |
| `GET` | `/products/slug/{slug}` | Public | Single product by slug |
| `GET` | `/products/{id}/image` | Public | Binary product image (if uploaded) |
| `GET` | `/products/search` | Public | Keyword search |
| `GET` | `/products/deals` | Public | Active deal products sorted by discount |
| `GET` | `/products/featured` | Public | Featured products |
| `GET` | `/products/brands` | Public | Distinct brand list |
| `POST` | `/products`, `/products/json` | `ROLE_ADMIN` | Create product (multipart or JSON) |
| `PUT` | `/products/{id}`, `/products/{id}/json` | `ROLE_ADMIN` | Update product (multipart or JSON) |
| `PATCH` | `/products/{id}/stock` | `ROLE_ADMIN` | Update stock, low-stock threshold, or availability |
| `DELETE` | `/products/{id}` | `ROLE_ADMIN` | Delete product (preserves historical order snapshots) |

### Categories (`/api/categories`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | List all categories with product counts |
| `GET` | `/{id}` | Public | Get category by ID |
| `GET` | `/slug/{slug}` | Public | Get category by slug |
| `POST` | `/` | `ROLE_ADMIN` | Create category |
| `PUT` | `/{id}` | `ROLE_ADMIN` | Update category |
| `DELETE` | `/{id}?reassignToId=...` | `ROLE_ADMIN` | Delete category (requires reassignment if populated) |

### Cart (`/api/cart`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/?couponCode=...` | Authenticated | Get cart with server-calculated totals & optional coupon preview |
| `POST` | `/items` | Authenticated | Add variant-aware item with aggregated stock check |
| `PUT` | `/items/{itemId}` | Authenticated | Update quantity (`0` removes item) |
| `DELETE` | `/items/{itemId}` | Authenticated | Remove single cart row |
| `DELETE` | `/` | Authenticated | Clear user's cart |

### Wishlist (`/api/wishlist`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Authenticated | List wishlisted products |
| `POST` | `/{productId}` | Authenticated | Add product to wishlist |
| `DELETE` | `/{productId}` | Authenticated | Remove product from wishlist |
| `GET` | `/check/{productId}` | Authenticated | Check wishlist membership |

### Addresses (`/api/addresses`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Authenticated | List saved addresses |
| `POST` | `/` | Authenticated | Create new address |
| `PUT` | `/{id}` | Authenticated | Update owned address |
| `DELETE` | `/{id}` | Authenticated | Delete owned address |
| `PUT` | `/{id}/default` | Authenticated | Mark address as default |

### Orders (`/api/orders`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/checkout` | Authenticated | Transactional checkout with locked stock, server pricing & coupons |
| `GET` | `/`, `/my-orders` | Authenticated | Customer order history (optional `status` filter) |
| `GET` | `/{id}` | Authenticated | Order details (owner-isolated) |
| `GET` | `/track/{orderNumber}` | Authenticated | Track order by `#SHO...` number |
| `POST` | `/{id}/cancel` | Authenticated | Cancel eligible order & restore stock |

### Admin Dashboard (`/api/admin`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/dashboard?startDate=...&endDate=...` | `ROLE_ADMIN` | KPI metrics, order counts, revenue & low-stock summary |
| `GET` | `/orders` | `ROLE_ADMIN` | Paginated orders across all customers |
| `PUT` | `/orders/{id}/status` | `ROLE_ADMIN` | Advance order status or cancel (restores stock) |
| `GET` | `/low-stock` | `ROLE_ADMIN` | Products at or below `lowStockAlert` |
| `GET` | `/users` | `ROLE_ADMIN` | Registered users (no passwords/hashes exposed) |
| `PUT` | `/users/{id}/status` | `ROLE_ADMIN` | Activate or deactivate customer accounts |

---

## 🔐 15. Authentication and Authorization

| Portal | Route | Role | Notes |
| :--- | :--- | :--- | :--- |
| Customer Login | `/login` | Customer | Redirects admins away from customer form |
| Customer Registration | `/register` | Customer | Creates `ROLE_USER` account |
| Admin Login | `/admin/login` | Admin | Rejects non-admin credentials |
| Admin Console | `/admin` | `ROLE_ADMIN` | Protected by `AdminGuard` and backend `@PreAuthorize` |

- **Mock Mode**: Uses Web Crypto `PBKDF2` (`SHA-256`, `100,000` iterations, random 16-byte salt) strictly for local simulation. Never a substitute for server-side auth.
- **API Mode**: Uses Spring Security stateless JWT (`HS256`), `BCryptPasswordEncoder`, disabled-account rejection, and owner-scoped queries so users cannot access other users' carts, addresses, or orders.
- **Payment Honesty**: No real payment gateway is connected. Simulated card/UPI/mock orders are recorded as `MOCK_DEMO` (`PENDING` for COD) — never `PAID`.

---

## 🗃️ 16. Database Schema

Managed in production via [V1__initial_schema.sql](backend/src/main/resources/db/migration/V1__initial_schema.sql) (MySQL InnoDB, `utf8mb4`):

| Table | Key Columns & Constraints | Relationships |
| :--- | :--- | :--- |
| `users` | `id`, `email` (UNIQUE), `password`, `full_name`, `phone`, `role`, `active`, `created_at` | Parent of `addresses`, `cart_items`, `wishlist_items`, `orders` |
| `categories` | `id`, `name` (UNIQUE), `slug` (UNIQUE), `description`, `icon`, `image_url`, `active` | Parent of `products` (`ON DELETE SET NULL`) |
| `products` | `id`, `name`, `slug`, `brand`, `price`, `original_price`, `stock_quantity`, `low_stock_alert`, `product_available`, `image_data` (`LONGBLOB`), `image_url`, `is_featured`, `is_deal` | Indexed on `name`, `brand`, `price`, `category_id` |
| `addresses` | `id`, `user_id`, `address_type`, `recipient_name`, `phone`, `street_address`, `city`, `state`, `postal_code`, `country`, `is_default` | `user_id` → `users(id)` (`CASCADE`) |
| `cart_items` | `id`, `user_id`, `product_id`, `quantity`, `selected_color`, `selected_storage` | `user_id` → `users(id)`, `product_id` → `products(id)` |
| `wishlist_items` | `id`, `user_id`, `product_id`, `created_at` | `user_id` → `users(id)`, `product_id` → `products(id)` |
| `orders` | `id`, `order_number` (UNIQUE), `user_id`, `shipping_address`, `payment_method`, `payment_status`, `order_status`, `subtotal`, `discount`, `delivery_fee`, `total_amount` | `user_id` → `users(id)` |
| `order_items` | `id`, `order_id`, `product_id` (NULLABLE), `product_name`, `product_image_url`, `selected_variant`, `price`, `quantity`, `subtotal` | `product_id` → `products(id)` (`ON DELETE SET NULL` preserves snapshots) |

---

## 🚀 17. Deployment

### Frontend — Vercel (Live)
- **URL**: [https://shopora-rouge.vercel.app/](https://shopora-rouge.vercel.app/)
- **Root Directory**: Repository root (`.`)
- **Build Command**: `npm run build` | **Output Directory**: `dist`
- **SPA Routing**: Configured in [vercel.json](vercel.json).
- **Current Mode**: `VITE_DATA_SOURCE=mock` (switch to `api` + `VITE_API_BASE_URL` only after the live backend passes end-to-end API testing).

### Backend — Render + Managed MySQL (Pending Hosting Setup)
- Blueprint: [render.yaml](render.yaml) (Docker build from [backend/Dockerfile](backend/Dockerfile), health check `/api/health`).
- Pair with a managed MySQL 8+ database (e.g., Aiven MySQL, AWS RDS, or Railway MySQL).
- Inject `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, and `JWT_SECRET` in Render's dashboard (never commit secrets).

---

## 🧪 18. Testing

### Frontend Checks
```bash
npm run build
node scripts/verify-data.js
```
Verified output: `13` products, `13` categories, `3` orders, `2` users, `2` addresses, `5` deals, `10` featured, `11` low-stock, `0` missing assets.

### Backend Test Suite (H2 In-Memory DB)
```bash
mvn -f backend/pom.xml clean package
```
Covers `AuthServiceTest`, `CartServiceTest`, `OrderServiceTest`, and `ShoporaIntegrationTest` (auth, duplicate registration, variant cart rows, coupons, `MOCK_DEMO`/`PENDING` payment status, cross-user isolation, snapshot preservation on product deletion, category reassignment, security `401`/`403`/`400`, safe `sortBy`, and idempotent seeding). Latest verified result: **`15/15` passing (`BUILD SUCCESS`)**.

---

## 🛡️ 19. Security

- Secrets, local database credentials, and `.env.local` / `application-local.properties` are excluded via `.gitignore`.
- `application-prod.properties` enforces no H2, no default `JWT_SECRET` or `DB_*`, `ddl-auto=validate`, `SEED_ENABLED=false`, `SWAGGER_ENABLED=false`, hidden stack traces, and CORS restricted to `https://shopora-rouge.vercel.app`.
- Passwords are never returned in API responses or stored in plaintext (`BCrypt` on backend, `PBKDF2` in mock mode).
- `AuthRateLimitFilter` enforces 30 requests / 60s per IP on `POST /api/auth/login` and `POST /api/auth/register`.
- Backend checkout calculates all pricing, coupons, and stock locks server-side — never trusting frontend totals.

---

## 🗺️ 20. Future Improvements

- Deploy the Spring Boot backend to Render (or another Java 21 host) connected to a managed MySQL 8+ database and switch Vercel to verified API mode.
- Integrate a real payment gateway (e.g., Razorpay / Stripe) with webhook signature verification.
- Move auth rate limiting to a distributed store (e.g., Redis) for multi-instance scaling.
- Add automated frontend unit & E2E tests (Vitest + Playwright) and live runtime screenshots under `docs/screenshots/`.

---

## 👤 21. Author

**Mohammad Asfin**  
- GitHub: [@Mohammad-Asfin](https://github.com/Mohammad-Asfin)
- Repository: [https://github.com/Mohammad-Asfin/Shopora](https://github.com/Mohammad-Asfin/Shopora)
- Live Storefront: [https://shopora-rouge.vercel.app/](https://shopora-rouge.vercel.app/)

---

## 📄 22. License

No `LICENSE` file is currently present in this repository. All rights reserved by the author unless a license is added later.
