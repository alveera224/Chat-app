# Real-Time Chat Application

A full-stack real-time chat application built with React, Node.js, Express, Socket.io, and SQLite. This application features a stunning, premium user interface with dynamic animations, glassmorphism design, and an elegant dark mode.

## Features

- **Real-time Messaging**: Instant message delivery using Socket.io without page refreshes.
- **Persistent History**: Chat history is saved to a SQLite database and reloads instantly when a user refreshes the page.
- **Premium Design**: A highly aesthetic, customized UI utilizing vanilla CSS with dynamic animations, modern typography (Inter), and hover effects.
- **Dummy Authentication**: Simple username-based login before entering the global chat.
- **Timestamps**: Messages include accurate timestamps.
- **Message Alignment**: User's own messages align to the right, and other users' messages align to the left.

## Project Structure

- `backend/`: Node.js, Express, and Socket.io server with SQLite.
- `frontend/`: React application built with Vite and pure CSS.

---

## Setup Instructions

### Prerequisites
- [Node.js](https://nodejs.org/en/) (v14 or higher)
- npm (comes with Node.js)

### 1. Clone or Download the Repository
Navigate to the project directory in your terminal.

### 2. Backend Setup
1. Open a terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install the backend dependencies:
   ```bash
   npm install
   ```

### 3. Frontend Setup
1. Open a separate terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```

---

## Steps to Run the Application

### 1. Start the Backend Server
From the `backend` directory, run:
```bash
npm start
```
*The server will start on `http://localhost:3001`.*

### 2. Start the Frontend Application
From the `frontend` directory, run:
```bash
npm run dev
```
*The frontend will run on `http://localhost:5173` (or another port specified by Vite in the terminal).*

Open the provided localhost URL in your browser to start chatting!

---

## Environment Variables

No environment variables are strictly required to run this locally out of the box, as it uses intelligent defaults.

If you deploy this application, you may want to set:
- **`PORT`** in the backend (defaults to `3001`).
- The frontend currently connects to `http://localhost:3001` directly in `src/components/Chat.jsx`. For production, you should update this to point to your live backend URL (e.g., using a `.env` file with `VITE_BACKEND_URL`).

---

## Design Decisions

- **React Web over React Native**: To ensure immediate validation, testing, and a highly responsive design experience without requiring Android SDKs/Emulators, the frontend was built using React (Web) styled responsively to look exceptional on any device (acting like a web-app).
- **Vanilla CSS**: Used pure CSS with CSS Variables for extreme flexibility, avoiding bulky CSS frameworks while delivering a customized, "wow-factor" glassmorphism aesthetic.
- **SQLite**: Chosen for its zero-configuration setup, making it incredibly easy for any developer to run the backend without setting up an external database like MongoDB or PostgreSQL.
- **Vite**: Used instead of Create React App for significantly faster build and hot-reload times.

## Assumptions Made

- **Local Network**: The frontend currently assumes the backend runs on `localhost:3001`.
- **Global Chat Room**: The application implements a single global chat room where all connected users broadcast to each other.
- **Dummy Auth**: The username login is purely cosmetic to identify users in the chat room; there are no passwords or JWTs implemented.
- **Persistent DB**: It is assumed that saving messages locally to a `.db` file in the backend folder is sufficient for the scope of this assignment.
