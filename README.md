# 🛍️ Shopora — E-Commerce Platform

> **Shop Smart. Live Better.**  
> Modern e-commerce storefront and admin console built with **React 18**, **Vite**, and **Tailwind CSS**, deployed on Vercel, with an accompanying **Spring Boot 3** backend in `backend/`.

- **GitHub Repository**: https://github.com/Mohammad-Asfin/Shopora.git
- **Production Deployment**: https://shopora-eosin.vercel.app/

---

## 📖 Table of Contents
1. [Project Overview](#-project-overview)
2. [Technology Stack](#-technology-stack)
3. [Project Structure](#-project-structure)
4. [Frontend Setup & Commands](#-frontend-setup--commands)
5. [Routes & Portals](#-routes--portals)
6. [Environment Variables](#-environment-variables)
7. [Deployment (Vercel)](#-deployment-vercel)
8. [Backend (`backend/`)](#-backend-backend)

---

## 🌟 Project Overview
**Shopora** is a responsive e-commerce web application implementing a complete customer storefront and an administrator management console:
- **Customer Storefront**: Home, Product Listing (search, category/price/rating filters, sorting, pagination), Product Details, Cart, Checkout, Order Success, My Orders, Wishlist, and Address Book.
- **Authentication**: Separate Customer (`/login`, `/register`) and Admin (`/admin/login`) portals with PBKDF2 mock authentication and role-based route guards.
- **Admin Console**: Dashboard overview, custom date-range filtering, interactive sales line chart, Products, Categories, Low Stock alerts, Orders, Users, Analytics, and light/dark mode support.

---

## 🏗️ Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite 6, React Router DOM 6 |
| **Styling & Icons** | Tailwind CSS 3.4, PostCSS, Lucide React |
| **State & Data** | React Context (`StoreContext`), local mock data & PBKDF2 auth |
| **Hosting** | Vercel (SPA routing via `vercel.json`) |
| **Backend (`backend/`)** | Spring Boot 3.3.4 (Java 21), Spring Security JWT, MySQL 8+ |

---

## 📂 Project Structure

```text
Shopora/
├── index.html                   # Vite HTML entry
├── package.json                 # Frontend dependencies and scripts
├── package-lock.json
├── vite.config.js               # Vite configuration
├── tailwind.config.js           # Tailwind CSS configuration
├── postcss.config.js
├── vercel.json                  # Vercel SPA rewrite configuration
├── public/                      # Static assets (favicon, brand SVGs, product & category images)
├── scripts/
│   ├── generate-assets.js
│   └── verify-data.js           # Data and asset integrity verification script
├── src/
│   ├── App.jsx                  # Application routes and AdminGuard
│   ├── main.jsx
│   ├── index.css
│   ├── components/              # Shared UI (admin, auth, cart, checkout, layout, orders, product)
│   ├── config/                  # Data mode configuration
│   ├── context/                 # StoreContext state management
│   ├── data/                    # Products, categories, orders, addresses, users
│   ├── pages/                   # Storefront, auth, and Admin Dashboard pages
│   ├── services/                # Mock data service
│   └── utils/                   # Pricing, address validation, mockAuth (PBKDF2)
└── backend/                     # Spring Boot REST API
```

---

## 🚀 Frontend Setup & Commands

Run all frontend commands from the repository root (`D:\Java Full Stack\Shopora`):

```powershell
# 1. Install dependencies
npm install

# 2. Start local development server (http://localhost:5173)
npm run dev

# 3. Verify mock data and static asset paths
node scripts/verify-data.js

# 4. Build production bundle into dist/
npm run build

# 5. Preview production build locally
npm run preview
```

---

## 🧭 Routes & Portals

- **Storefront**: `/`, `/products`, `/products/:slug`, `/cart`, `/checkout`, `/order-success`, `/orders`, `/wishlist`, `/account?tab=addresses`
- **Customer Auth**: `/login`, `/register`
- **Admin Console**: `/admin/login`, `/admin` (protected by `AdminGuard`)

---

## ⚙️ Environment Variables

The frontend currently runs in mock-data mode out of the box with no required `.env` file. If connecting to a custom API later, create a local `.env` (ignored by Git) based on your target environment variables rather than committing secrets.

For local `backend/` development, copy `backend/src/main/resources/application-local.properties.example` to `backend/src/main/resources/application-local.properties` and configure your local database credentials.

---

## ▲ Deployment (Vercel)

- **Root Directory**: Repository root (`.`)
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Production Branch**: `main`
- **SPA Rewrites**: Configured in `vercel.json` so client-side routes (`/login`, `/admin/login`, `/admin`, `/products`, etc.) resolve to `/index.html`.
- **Production URL**: https://shopora-eosin.vercel.app/

---

## ☕ Backend (`backend/`)

```powershell
cd backend
mvn spring-boot:run
```

Backend tests:

```powershell
cd backend
mvn test
```
