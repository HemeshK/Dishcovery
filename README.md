# Dishcovery 🍽️

**Dishcovery** is a full-stack restaurant discovery and social dining web application originally built for a DBMS lab project. It allows users to find restaurants on a map, read/write reviews, follow other foodies, and get personalized and trending restaurant recommendations. 

The project is built with a React/Vite frontend and a Node.js Express backend, connected to an **Oracle Database** to demonstrate complex DBMS concepts.

---

## 🌟 Features

*   **Location-Based Discovery:** A Google Map interface that plots restaurants around Manipal/Udupi.
*   **Social Dining Feed:** Follow other users and view a real-time feed of their restaurant reviews.
*   **Smart Recommendations:** 
    *   **"For You":** Proximity-based recommendations calculated directly in SQL using the Haversine formula.
    *   **"Trending":** Highlights highly-rated restaurants with a large number of recent reviews.
*   **Reviews & Favourites:** Users can leave star ratings and reviews, like other users' reviews, and save their favorite restaurants.
*   **DBMS Highlights:** Demonstrates advanced database design including PL/SQL stored procedures, triggers, sequences, complex JOINs, subqueries, aggregate functions natively running in Oracle.

## 🛠️ Tech Stack

### Frontend
- **React 19 + TypeScript**
- **Vite** (Build Tool)
- **shadcn/ui** (Accessible UI components built over Radix UI)
- **Tailwind CSS** (Styling)
- **React Google Maps API**

### Backend
- **Node.js + Express 5**
- **oracledb** (Official Node.js driver for Oracle)
- **JSON Web Tokens (JWT)** (Stateless Authentication)
- **bcrypt** (Password Hashing)

### Database
- **Oracle XE (21c)** running in a Docker container.

---

## 🚀 How to Run Locally

Running this project involves three parts: the database, the backend, and the frontend.

### Prerequisites
- Node.js (v18+)
- Docker Desktop (for the Oracle DB)

### 1. Database Setup (Docker)

Ensure Docker Desktop is open and fully running, then execute the setup script:

```bash
cd backend
chmod +x setup-oracle.sh
./setup-oracle.sh
```

> **What this does:** It pulls an ARM64-compatible Oracle XE 21c Docker image, creates a container named `oracle-xe-dishcovery` on port `1521`, waits for initialization, and runs `schema.sql` which creates 6 tables, 2 sequences, 1 stored procedure, and populates the DB with seed data (restaurants, sample users, reviews).

### 2. Run the Backend API

Open a new terminal and run:

```bash
cd backend
npm install
node server.js
```

The Express server will start on `http://localhost:5001` and establish connection pooling with the Oracle database.

### 3. Run the Frontend App

Open another terminal and run:

```bash
npm install
npm run dev
```

The Vite dev server will start on `http://localhost:5173`. Open this URL in your browser to start using Dishcovery!

*Note: Since the seeded passwords are placeholder bcrypt hashes, please **sign up** for a new account through the app interface.*

---

## 📁 Key File Structure

```
.
├── backend/
│   ├── config/db.js              # Oracle connection pool config
│   ├── routes/                   # API logic (auth, restaurants, reviews, social)
│   ├── services/oracleService.js # Query execution wrapper
│   ├── schema.sql                # Full DB definition and seed data
│   ├── setup-oracle.sh           # Docker bootstrapper 
│   └── server.js                 # Express entry point
├── src/
│   ├── components/
│   │   ├── screens/              # Core pages (HomeMap, RestaurantDetails, SocialFeed)
│   │   └── ui/                   # Reusable shadcn/ui library
│   ├── App.tsx                   # Main SPA router state
│   └── index.css                 # Global styles and Tailwind directives
└── README.md
```

---

## 📝 Recent Updates

- Fixed Express 5 `body-parser` and `res.send` asynchronous unhandled rejection crashes.
- Adjusted server and Oracle connection initialization to ensure stable event-loop integration.
- Switched default backend port to `:5001` to resolve conflicts with macOS AirPlay Receiver.
- Fully dockerized the Oracle XE setup for easy cross-platform reproducibility (including Mac ARM64).
