# 🎬 Project Overview: AiMSA Video Streaming Platform

Welcome to the **AiMSA Video Streaming Platform**! This is a modern, full-stack video streaming and community web application built specifically for a club or organization (AiMSA at PCCOE Pune). It functions similarly to a localized version of YouTube, layered with community features like events, blogs, and member administration.

---

## 🏗️ Architecture & Tech Stack

The project uses a powerful **MERN-like** architecture, successfully separating backend services from a highly dynamic frontend.

### 1. Backend (`video-streaming/backend`)
*   **Environment:** Node.js with **Express.js**.
*   **Database:** **MongoDB** (Object modeling handled via `mongoose`).
*   **Authentication:** Session-based authentication stored in cookies using `express-session`, with `bcryptjs` for secure password hashing.
*   **File Handling:** Employs `multer` to handle multipart/form-data. This enables robust user uploads of video files (saved to the `/uploads` directory) and images (saved to `/thumbnails`).
*   **Production Serving:** The backend is configured to host both the API logic and the static React frontend (`frontend-react/dist`) simultaneously over port `3000`.

### 2. Frontend (`video-streaming/frontend-react`)
*   **Framework:** **React 19** optimized with **Vite** for blazing fast local development and hot-module reloading.
*   **Routing:** Client-side routing managed by `react-router-dom` to ensure a smooth Single Page Application (SPA) experience without page refreshes.
*   **State Management:** Utilizes React Context (`AuthContext` and `ToastContext`) at the global level to track user sessions and trigger pop-up notifications anywhere in the app.
*   **Styling:** Pure Vanilla CSS (e.g., `index.css`). Avoiding heavy utility boundaries provides absolute granular control over the design aesthetic.
*   *(Note: The existing `frontend/` folder in the root directory appears to be an older vanilla HTML version of the platform from before the migration to React).*

---

## ✨ Key Features & Capabilities

Based on your database schemas and API routes, the platform encompasses numerous high-level features:

*   **Role-Based Access Control (RBAC):** The platform handles different permissions for user roles: `president`, `club_member`, and `student`. A default super-admin president (`president@pccoepune.org`) is automatically seeded into your database upon startup.
*   **Video Management & Delivery:** Users have the ability to upload their own videos with custom thumbnails. The platform tracks titles, descriptions, categories, uploader metadata, and total views.
*   **Interactive Player:** Dedicated `/player/:id` view where users can watch videos, evaluate them with star ratings (out of 5), and read or leave direct comments.
*   **Organizational Events:** An event index where users can view upcoming club activities, complete with header images and rulebook paths.
*   **Blogging Sector:** A dedicated `/blog` section geared towards club articles and regular textual updates.
*   **Contact & Messaging System:** Visitors can submit questions or feedback directly into the database through the contact page, designed to be reviewed securely.
*   **Admin Dashboard:** Specialized pages (`/admin` and `/messages`) allowing club administration to control users, govern video content, and review incoming contact form submissions.

---

## 📁 Core Folder Structure

```text
Video_Streaming/
└── video-streaming/
    ├── backend/               <-- Node.js + MongoDB API
    │   ├── database.js        <-- DB connection & Mongoose Schemas
    │   ├── server.js          <-- Main Express entrypoint (Port 3000)
    │   ├── routes/            <-- API logic (auth, videos, contact, etc.)
    │   └── uploads/ & thumbnails/ <-- Local file storage
    │
    ├── frontend-react/        <-- The active React UI
    │   ├── package.json       <-- Vite/React configuration 
    │   └── src/               
    │       ├── App.jsx        <-- Router mapping URLs to pages
    │       ├── context/       <-- Global Auth & Notification States
    │       ├── components/    <-- Reusable UI elements
    │       └── pages/         <-- Complete view components
    │
    └── frontend/              <-- Legacy vanilla HTML platform
```
