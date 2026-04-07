# Dishcovery - LLM Context & High-Level Architecture
**Purpose:** This document provides a complete, code-free understanding of the "Dishcovery" project for AI models to grok the system architecture, constraints, schema, and workflows before making code changes.

## 1. Project Overview
Dishcovery is a MERN-like stack (React, Express, Node) but replaces MongoDB with an **Oracle XE Relational Database**. It is a restaurant discovery and social dining platform originally built as a DBMS lab project. 
**Key Features:** Map-based exploration, social feed (friends' reviews), proximity/trending recommendation engine, and user profiles.

---

## 2. Technical Stack
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui components (Radix UI), Lucide React icons, `@react-google-maps/api` for maps.
- **Backend:** Node.js, Express 5.x.
- **Database:** Oracle Database XE 21c (running in Docker constraint).
- **Drivers & Auth:** `oracledb` node driver, `jsonwebtoken` (JWT) for stateless auth, `bcrypt` for password hashing.
- **Architecture Style:** Monolithic backend (Controller-Service-Route pattern) serving a Single Page Application (SPA).

---

## 3. Database Schema (Oracle SQL)
The application relies heavily on raw SQL (no ORM). The data model consists of:
1. **USERS:** `user_id` (PK, Sequence), `name`, `email`, `password_hash`, `profile_pic`, `member_since`.
2. **RESTAURANTS:** `restaurant_id` (PK, Identity), `name`, `cuisine_type`, `price_level` (1-4), `rating`, `total_reviews`, `about_restaurant`, `address`, `phone_number`, `open_hours`, `close_hours`, `latitude`, `longitude`.
3. **REVIEWS:** `review_id` (PK, Sequence), `restaurant_id` (FK), `user_id` (FK), `rating` (1-5), `review_text`, `created_at`, `likes`.
4. **RESTAURANT_PHOTOS:** `photo_id` (PK), `restaurant_id` (FK), `photo_url`.
5. **FOLLOWERS:** `follower_id` (FK), `following_id` (FK) -> Composite PK. Represents the social graph.
6. **FAVOURITES:** `user_id` (FK), `restaurant_id` (FK) -> Composite PK.

*Note:* When a review is added, a PL/SQL stored procedure (`add_review`) automatically recalculates the restaurant's aggregate `rating` and `total_reviews`.

---

## 4. Architectural Quirks & Constraints
When making modifications, be aware of the following established patterns:

- **State-Based Navigation:** The frontend does **NOT** use `react-router-dom`. Navigation is managed centrally in `App.tsx` via state (`currentScreen`) pushing to an ad-hoc screen stack.
- **Raw SQL over ORM:** Querying uses raw string templates in `oracleService.js`. Parameters are passed via Oracle bind variables (`:1`, `:2` or `:id`) to prevent SQL injection.
- **Backend Error Handling:** The backend uses **Express 5**, which natively handles asynchronous promise rejections. Do not inject redundant `try/catch` wrapping if the error can be caught by the global error middleware inside `server.js`.
- **Haversine Distance in SQL:** Geographic queries (like the "For You" recommendations) calculate proximity natively inside Oracle SQL using `ACOS`/`COS`/`SIN` mathematics over the `latitude`/`longitude` columns.
- **UI Library:** Modifying UI should leverage existing `shadcn/ui` components (located in `src/components/ui/`) rather than raw HTML/CSS wherever possible.

---

## 5. Primary Data Flows

### Authentication Flow
1. User submits email/password to `/api/auth/login` or `/signup`.
2. Backend verifies via `bcrypt` and issues a stateless JWT string.
3. Frontend persists JWT in `localStorage` and attaches it via `Authorization: Bearer <token>` in Axios iterceptors.

### Map Discovery Flow
1. `HomeMapScreen` fetches all restaurants via `/api/restaurants`.
2. Renders Google Map Markers based on `latitude`/`longitude`.
3. Clicking a marker invokes a bottom drawer UI previewing the restaurant.

### Social Feed Flow
1. `SocialFeedScreen` fetches `/api/social/feed/:userId`.
2. Backend calculates who the user follows and JOINs their active reviews.
3. Users can interact via `/api/reviews/:id/toggle-like`.

### Recommendation Flow
1. `RecommendationsScreen` serves two tabs:
   - **For You:** Fetches from `/foryou?lat=...&lon=...` calculating a radius bounding box and sorting by Haversine distance.
   - **Trending:** Fetches from `/trending` triggering a query sorting restaurants by rating > 4.3 AND minimum total reviews.

---

## 6. Local Setup Summary
- **Database:** Bootstrapped via Docker running an Oracle XE container on port `1521` using a `setup-oracle.sh` script.
- **Backend:** Starts on port `5001`. Loads `.env` values (DB creds, JWT secret).
- **Frontend:** Starts via Vite on port `5173`. Proxies directly to the Node API.
