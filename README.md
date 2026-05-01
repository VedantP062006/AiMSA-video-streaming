# AiMSA Video Streaming Platform

A full-stack, responsive web application for the AiMSA community to host, stream, and manage videos, events, blogs, and members. The platform features a dedicated Admin Dashboard (for the Club President) and role-based access for students and club members.

## Features

*   **Video Streaming & Management:**
    *   Upload videos with custom thumbnails (restricted to President).
    *   Watch videos with a built-in player.
    *   Leave feedback and ratings on videos.
    *   Delete videos securely.
*   **Event Management & Registrations:**
    *   Browse free and paid upcoming events.
    *   Register for events directly through the platform.
    *   Track payment status (Pending, Paid, Waived) in the Admin Dashboard.
*   **Blog System:**
    *   Read articles published by the AiMSA team.
    *   Admin interface to create, edit, and delete rich-text blog posts.
*   **Role-Based Access Control (RBAC):**
    *   **Student:** Can view content and register for events.
    *   **Club Member:** Dedicated member access.
    *   **President (Admin):** Full control over users, videos, events, and blogs via a secure dashboard.
*   **Modern UI/UX:**
    *   Built with React and features a sleek, "glassmorphic" design.
    *   Fully responsive layout for mobile and desktop.
    *   Dark mode integration.

---

## Tech Stack

### Frontend
*   **Framework:** React 18 (via Vite)
*   **Routing:** React Router v6
*   **State Management:** React Context API (Auth, Theme, Toast notifications)
*   **Styling:** Custom CSS with CSS Variables, Flexbox/Grid, and Backdrop-Filters (Glassmorphism).

### Backend
*   **Runtime:** Node.js
*   **Framework:** Express.js
*   **Database:** MongoDB (via Mongoose)
*   **Authentication:** Express Sessions & bcryptjs for password hashing.
*   **File Uploads:** Multer (Local storage for videos, thumbnails, and event images).

---

## Project Structure

```text
Video-streaming/
├── backend/
│   ├── routes/          # Express API routes (auth, videos, events, blogs, etc.)
│   ├── uploads/         # Local storage for uploaded videos and event images
│   ├── thumbnails/      # Local storage for generated/uploaded thumbnails
│   ├── database.js      # MongoDB connection and Mongoose Schemas
│   ├── server.js        # Main Express server entry point
│   ├── package.json     # Backend dependencies
│   └── .env             # Environment variables (Mongo URI, Secret Keys)
│
├── frontend-react/
│   ├── src/
│   │   ├── components/  # Reusable UI components (Navbar, Footer, Modals)
│   │   ├── context/     # React Context providers
│   │   ├── pages/       # Page components (Home, Player, AdminDashboard, etc.)
│   │   ├── App.jsx      # Main application router
│   │   └── index.css    # Global styles and CSS variables
│   ├── public/          # Static assets
│   ├── package.json     # Frontend dependencies
│   └── vite.config.js   # Vite configuration
│
└── README.md            # You are here
```

---

## Setup & Installation

### Prerequisites
*   Node.js (v18+ recommended)
*   MongoDB URI (Local or MongoDB Atlas)

### 1. Clone the repository
```bash
git clone https://github.com/VedantP062006/AiMSA-video-streaming.git
cd AiMSA-video-streaming
```

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend` folder and add your MongoDB connection string:
   ```env
   MONGO_URI="mongodb+srv://<username>:<password>@cluster0...mongodb.net/?appName=Cluster0"
   ```
4. Start the development server:
   ```bash
   npm run dev
   # or
   npm run start
   ```
   *The server will run on `http://localhost:3000` and will automatically seed a default President account.*

### 3. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend-react
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend will typically run on `http://localhost:5173`. It is configured to proxy API requests to the backend.*

---

## Default Admin Credentials

Upon the first run, the backend will seed a default President account:
*   **Email:** `president@pccoepune.org`
*   **Password:** `AiMSA@President2024`

*Note: It is highly recommended to log into the Admin Dashboard and change these credentials immediately after setup.*

---

## Key Development Notes

*   **File Uploads:** Uploaded files (videos, thumbnails, event rulebooks) are stored locally in the `backend/uploads` and `backend/thumbnails` directories. Ensure your hosting environment supports local file writes, or modify the Multer config to use cloud storage (like AWS S3) for production.
*   **Proxy:** The Vite frontend (`vite.config.js`) proxies all requests starting with `/api` and `/uploads` to `http://localhost:3000` to avoid CORS issues during development.
*   **Session Management:** Authentication uses cookie-based `express-session`. Ensure your browser allows cookies for `localhost` during development.

---


