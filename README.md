# 🚀 TaskFlow

Collaborative Task Management Platform — MERN stack.

## Setup

### Backend
```bash
cd backend
npm install
cp .env.example .env   # fill in MongoDB URI, JWT secret, Cloudinary, email creds
npm run dev
```
Runs on `http://localhost:5000`.

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:5173`.

## Build Order

Follow the phases in `TaskFlow-Project-Plan.md`:

1. Foundation (auth)
2. Core Task Management
3. Dashboard & UI Shell
4. Collaboration System
5. Real-Time Layer (chat + notifications)
6. File & Image Sharing
7. Activity Timeline & Analytics
8. Polish (dark mode, responsive, security)
9. Bonus features

## Tech Stack
React (Vite), Express, MongoDB/Mongoose, Socket.io, JWT, Multer + Cloudinary, Nodemailer, Chart.js, Plain CSS.
