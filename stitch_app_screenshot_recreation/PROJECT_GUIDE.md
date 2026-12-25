# Regal Dining — Complete Project Guide

A static HTML/Tailwind frontend prototype and Express.js + MongoDB backend for a restaurant QR menu, customer engagement suite, and owner management portal (**Green Leaf Kitchen** / **Regal Dining**).

---

## 1. Project Structure

```text
.
├── index.html                           # Redirects to frontend/index.html
├── PROJECT_GUIDE.md                     # Unified project, API, screen & design guide
├── README.md                            # Quick-start README
├── frontend/                            # All frontend screens, assets & API client
│   ├── index.html                       # Frontend hub linking all 32 screens
│   ├── frontend-api.js                  # Shared navigation router & backend API client
│   ├── customer/                        # 12 customer mobile screens
│   ├── owner/                           # 14 owner desktop portal screens
│   ├── tablet/                          # 3 tablet screens
│   ├── admin/                           # Platform admin overview & subscription modals
│   └── design/regal_dining_qr_system/   # Design system specification (DESIGN.md)
└── backend/                             # Express.js API & MongoDB models
    ├── .env.example                     # Environment template
    ├── package.json                     # Backend dependencies & scripts
    └── src/
        ├── server.js                    # Express app, CORS, and route mounts
        ├── config/db.js                 # MongoDB connection helper
        ├── middleware/auth.js           # JWT bearer authentication middleware
        ├── models/                      # Mongoose schemas (Owner, Restaurant, Dish, Song, SongRequest)
        ├── routes/                      # API route handlers
        └── utils/validation.js          # Request validation helpers
```

---

## 2. Connected Frontend Screens & Flows

All 32 `code.html` screens are linked from [index.html](index.html) and load [frontend-api.js](frontend-api.js) for both cross-page navigation and live backend integration. When the backend is offline or unauthenticated, static prototype navigation continues to work without blocking.

### Customer Mobile Experience (`390px` target)
| Screen | Folder | Connected To |
|---|---|---|
| Restaurant Landing | `green_leaf_kitchen_restaurant_landing` | `digital_menu` (all / `?category=`), `ai_allergy_assistant`, `customer_song_requests` |
| Digital Menu | `digital_menu` | `dish_details_paneer_tikka`, bottom nav (`digital_menu`, `food_recommendations`, `ai_allergy_assistant`, `customer_rewards`) |
| Dish Details | `dish_details_paneer_tikka` | Back to `digital_menu`, `ai_allergy_assistant` |
| AI Allergy Assistant | `ai_allergy_assistant` | Bottom nav, header search -> `digital_menu` |
| Food Recommendations | `food_recommendations` | `dish_details_paneer_tikka`, bottom nav, header search -> `digital_menu` |
| Customer Rewards & Games | `customer_rewards` | `customer_post_a_reel`, `menu_trivia_start`, bottom nav, inline Tic-Tac-Toe & Coin Flip |
| Menu Trivia — Start | `menu_trivia_start` | `menu_trivia_question` |
| Menu Trivia — Question | `menu_trivia_question` | `menu_trivia_results` |
| Menu Trivia — Results | `menu_trivia_results` | `customer_rewards`, `digital_menu` |
| Post a Reel | `customer_post_a_reel` | `customer_rewards` |
| Song Requests | `customer_song_requests` | `green_leaf_kitchen_restaurant_landing`, submits to `customer_song_suggestion_sent` |
| Song Suggestion Sent | `customer_song_suggestion_sent` | `customer_song_requests`, `digital_menu` |

### Owner Portal (Desktop)
All desktop owner screens share a unified sidebar linking `Dashboard`, `Menu`, `Brand Studio`, `AI Assistant`, `QR Codes`, `Games and Rewards`, `Music Requests`, `Analytics`, `Subscription`, `Assisted Setup`, and `Settings`.

| Screen | Folder | Key Connections & Features |
|---|---|---|
| Owner Login | `owner_login` | Sign in -> `owner_dashboard`; Create account -> `owner_onboarding_step_2` |
| Onboarding Step 2 | `owner_onboarding_step_2` | Back -> `owner_login`; Save/Continue -> `owner_dashboard` |
| Owner Dashboard | `owner_dashboard` | Live metrics, `+ Add dish`, `Customize website`, `Configure chatbot`, `Download QR`, `Review` -> `owner_menu_management` |
| Menu Management | `owner_menu_management` | Live dish CRUD table, `+ Add dish` / `Edit` -> `owner_add_or_edit_dish` |
| Add or Edit Dish | `owner_add_or_edit_dish` | Create/update/delete dish via `/api/dishes`, breadcrumb -> `owner_menu_management` |
| Brand Studio | `owner_brand_customization_studio` | Theme preview, `Browse menu` -> `digital_menu`, `Ask about allergens` -> `ai_allergy_assistant` |
| AI Assistant Config | `owner_ai_assistant_configuration` | `Review information` -> `owner_menu_management` |
| QR Code Manager | `owner_qr_code_manager` | QR styling & export controls |
| Games & Rewards | `owner_games_and_rewards` | Reward thresholds & reel moderation |
| Music Requests | `owner_music_requests` | Song queue & approval controls |
| Analytics | `owner_analytics` | 7 / 30 / 90 day metrics view |
| Subscription & Billing | `owner_subscription_and_billing` | `Upgrade to Premium` -> `modal_confirm_upgrade`; `Cancel` / `Downgrade` -> `modal_confirm_cancellation` |
| Assisted Setup | `owner_assisted_setup` | `Add allergen information` -> `owner_menu_management` |
| Owner Settings | `owner_settings` | Live owner profile & restaurant details forms |

### Tablet, Admin & Modals
- **Tablet Views:** `tablet_customer_menu` (cards -> `dish_details_paneer_tikka`), `tablet_owner_dashboard`, `tablet_owner_menu` (linked across tablet & owner sections).
- **Platform Admin:** `platform_admin_overview` (internal overview tabs).
- **Modals:** `modal_confirm_upgrade`, `modal_confirm_cancellation` (return to `owner_subscription_and_billing`).

---

## 3. Setup & Running Locally

### Requirements
- **Node.js** 18+ and **npm**
- **MongoDB** (local instance or MongoDB Atlas URI)

### Run the website and API
From the project root:
```powershell
cd backend
Copy-Item .env.example .env
```
Configure `backend/.env` with a reachable MongoDB URI and a strong JWT secret:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/regal_dining
JWT_SECRET=replace-with-a-long-random-secret
FRONTEND_ORIGIN=http://localhost:5000,http://localhost:8000
```
Install dependencies, seed demo data, and start the backend:
```powershell
npm install
npm run seed
npm run dev    # development (or: npm start)
```
The backend serves the frontend and API together at `http://localhost:5000/`. Verify the API with `GET http://localhost:5000/api/health` (`{"status":"ok"}`).

### Demo owner login
- Email: `owner@test.com`
- Password: `Test@1234`

The seed script creates this owner, the Regal Dining restaurant, eight sample dishes across three categories, and demo engagement data. It can be run again safely. Owner login stores the JWT in `localStorage` (`regalDiningToken`) and sends it as `Authorization: Bearer <token>`.

---

## 4. Backend API Reference

Base URL: `http://localhost:5000/api`

| Group | Method | Endpoint | Auth | Description |
|---|---|---|---|---|
| **Health** | `GET` | `/health` | Public | Returns `{ "status": "ok" }` |
| **Auth** | `POST` | `/auth/register` | Public | Register owner and restaurant |
| | `POST` | `/auth/login` | Public | Log in and receive JWT |
| | `GET` | `/auth/me` | Bearer | Get authenticated owner & restaurant |
| | `PATCH` | `/auth/me` | Bearer | Update owner name or email |
| **Restaurant** | `GET` | `/restaurants/me` | Bearer | Get owner's restaurant |
| | `PUT` | `/restaurants/me` | Bearer | Update restaurant details |
| **Dishes** | `GET` | `/dishes` | Bearer | List owner's dishes |
| | `POST` | `/dishes` | Bearer | Create a dish |
| | `GET` | `/dishes/:id` | Bearer | Get single dish |
| | `PUT` | `/dishes/:id` | Bearer | Update a dish |
| | `DELETE` | `/dishes/:id` | Bearer | Delete a dish |
| **Dashboard** | `GET` | `/dashboard` | Bearer | Load restaurant, dishes, and live menu metrics |
| **Public Menu** | `GET` | `/public/menu` | Public | Customer-facing menu for the scanned table |
| **Recommendations** | `GET` | `/recommendations` | Public | Budget-based dish & combo suggestions (`?budget=`) |
| **Music** | `GET` | `/music/songs` | Public | Search songs by query, mood, or climate |
| | `POST` | `/music/requests` | Public | Submit a customer song request |

### Customer requests and QR codes
Each QR location has its own random code, printed as `<site>/q/<code>`. The QR code is a link to the website that also tells it the table: opening it stores the code for that browser tab, and customer requests send it in the `X-Table-Code` header. No scan is needed to see a menu. Without a code, the only restaurant is shown; if there are several, the customer picks one (`GET /public/restaurants`, then the `X-Restaurant-Id` header). An unknown or disabled code answers `404` with `code: "QR_NOT_ACTIVE"`. Run `npm run qr-links` to print the links (it also replaces old short codes); add `-- https://your-site` for the live address.

To fill a new live site, run `npm run copy-to-live`. It copies the restaurant, dishes, songs and owner login from this computer, asks for the live MongoDB address and a new owner password, and stops if the live database already has data.

---

## 5. Design System (`Regal Dining QR System`)

### Brand & Style
Targets high-end hospitality and bespoke dining, translating printed tasting menus into a tactile digital experience. Balances classical editorial typography, warm ivory canvases, and deep jewelry tones with gentle surface elevations and hairline borders.

### Color Palette
| Role | Hex | Usage |
|---|---|---|
| **Primary** | `#480720` / `#641e35` (container) | Hero actions, focal headers, active highlights |
| **Secondary** | `#176b4d` / `#a4f3cc` (container) | Operational confirmations, organic/verified markers |
| **Tertiary** | `#301f00` / `#ffdea9` (fixed) / `#be9c63` | Champagne gold accents, tier badges, dividers |
| **Surface / Canvas** | `#fff8f5` (surface), `#fbf2ed` (low), `#f5ece7` (base), `#ffffff` (card) | Warm ivory & soft cream backgrounds |
| **Text & Outlines** | `#1f1b18` (on-surface), `#534246` (variant), `#d8c1c5` (outline-variant) | High-contrast charcoal text & hairline borders |
| **Error** | `#ba1a1a` / `#ffdad6` (container) | Validation & confirmation alerts |

**Semantic Badges:**
- **Verified by restaurant:** `#E4F1E9` bg / `#28764B` text (`✓`)
- **Incomplete information:** `#F7ECD6` bg / `#95651D` text (`!`)
- **Requires confirmation:** `#F9E3E6` bg / `#B42335` text (`?`)
- **Premium plan / tier:** `#F5EEDB` bg / `#B58A46` text (hairline `#C6A46A`)

### Typography
- **Display & Headlines (`Playfair Display`):**
  - `display`: `56px` / `64px` (mobile `36px` / `42px`), weight `700`
  - `headline-lg`: `40px` / `48px` (mobile `28px` / `34px`), weight `700`
  - `headline-md`: `28px` / `34px` (mobile `22px` / `28px`), weight `600`
  - `headline-sm`: `20px` / `26px`, weight `600`
- **Body & Labels (`Inter`):**
  - `body-lg`: `16px` / `24px` (`400`)
  - `body-md`: `14px` / `20px` (`400`)
  - `label-md`: `12px` / `16px` (`600`, tracking `0.08em`, uppercase)
  - `label-sm`: `11px` / `14px` (`500`)

### Layout, Shapes & Elevation
- **Viewports:** `390px` mobile single-column (`16px` outer margin, `1rem` gutter); `12`-column desktop grid (`40px` outer margin, `24px` gutter).
- **Spacing Scale:** `xs: 0.25rem`, `sm: 0.5rem`, `md: 1rem`, `lg: 1.5rem`, `xl: 2rem`.
- **Radii:** Cards `16px` (`1rem`), inputs/buttons `8px–10px` (`0.5rem`), badges/pills `9999px` (`full`).
- **Elevation:** Level 0 canvas -> Level 1 cards (`1px` hairline border, `0 4px 16px -2px rgba(41,37,34,0.05)`) -> Level 2 modals/drawers (`0 12px 32px -4px rgba(41,37,34,0.12)`).
