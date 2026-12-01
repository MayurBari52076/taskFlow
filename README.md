<div align="center">

# TaskFlow

**Collaborative task management with subtasks, real-time chat, file sharing and a themeable neo-brutalist interface.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open-C8FF2E?style=for-the-badge&labelColor=0E0E0D)](https://taskflow-teal-omega.vercel.app)
[![Source](https://img.shields.io/badge/GitHub-Source-F4F4EA?style=for-the-badge&logo=github&logoColor=0E0E0D&labelColor=0E0E0D)](https://github.com/MayurBari52076/taskFlow)

![React](https://img.shields.io/badge/React_18-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite_5-646CFF?style=flat-square&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=flat-square&logo=socketdotio&logoColor=white)
![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=flat-square&logo=cloudinary&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Render-46E3B7?style=flat-square&logo=render&logoColor=black)

<br />

![TaskFlow dashboard](docs/screenshots/dashboard.png)

</div>

> The backend is hosted on Render's free tier, so the first request after a period of inactivity can take 30 to 50 seconds while the server wakes up.

---

## Table of Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Roles and Permissions](#roles-and-permissions)
- [API Reference](#api-reference)
- [Real-time Events](#real-time-events)
- [Appearance System](#appearance-system)
- [Security](#security)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Roadmap](#roadmap)
- [Author](#author)

---

## Features

**Tasks**
- Create, edit and delete tasks with title, description, priority, due date, status and tags
- Subtasks with automatic progress: the task moves to Completed when every subtask is done, and back to Active if one is re-opened
- Search by title, description or tag; filter by status and priority; sort by newest, oldest, due date or alphabetically
- Kanban board with drag and drop between Pending, Active and Completed
- CSV export from My Tasks and the Board

**Collaboration**
- Invite people by email with a secure, expiring link (7 days)
- The invite is only accepted when the logged-in email matches the invited email
- Three roles per task: Owner, Collaborator and Viewer
- If email delivery fails, the invite link is still shown to the owner so it can be shared manually

**Real-time**
- Per-task chat room with typing indicator, timestamps and `@mention` autocomplete
- Live notifications when someone joins a task, uploads a file or completes a task
- Socket connections are authenticated with the same JWT as the REST API

**Files**
- Upload to Cloudinary: PDF, DOCX, PPT/PPTX, XLSX, JS, PY, CPP, JAVA, HTML, CSS, ZIP, JPG, PNG, WEBP (10 MB limit)
- Image preview with fullscreen zoom, download, and delete (uploader or task owner)
- The file list updates live for everyone viewing the task

**Insight**
- Dashboard with totals, completion rate, a status pie chart and a priority bar chart
- Activity timeline across every task you can access

**Interface**
- Neo-brutalist design: thick borders, sharp corners, hard offset shadows
- Six themes and a font picker, with settings that persist and apply before first paint
- Responsive from phone to desktop, keyboard accessible, honours reduced-motion preferences

---

## Screenshots

**Six themes, one design system**

![Dashboard in all six themes](docs/screenshots/themes.png)

**Mobile**

![Mobile layouts](docs/screenshots/mobile.png)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite 5, React Router 6, Axios, Socket.io Client |
| UI | Plain CSS with design tokens, Framer Motion, Chart.js, `@hello-pangea/dnd`, React Icons |
| Fonts | Self-hosted through Fontsource (no third-party font CDN) |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB Atlas |
| Auth | JWT, bcrypt |
| Real-time | Socket.io |
| Files | Multer, Cloudinary |
| Email | Nodemailer (Gmail SMTP) |
| Security | Helmet, express-rate-limit, express-mongo-sanitize |
| Hosting | Vercel (frontend), Render (backend) |

---

## Architecture

```mermaid
flowchart LR
    B["Browser<br/>React + Vite"] -->|"REST + JWT"| A["Express API"]
    B <-->|"WebSocket + JWT"| S["Socket.io"]
    A --> D[("MongoDB Atlas")]
    S --> D
    A --> C["Cloudinary<br/>file storage"]
    A --> M["Gmail SMTP<br/>invite emails"]
```

Every REST request follows the same lifecycle:

```
Route  ->  Middleware (auth, role)  ->  Controller  ->  Model  ->  JSON response
```

- **Authentication** (`authMiddleware`) answers "who are you?" by verifying the JWT.
- **Authorization** (`roleMiddleware`) answers "what may you do on this task?" by checking Owner, Collaborator or Viewer.
- Controllers can emit socket events through a shared `io` singleton, so a REST upload can still notify a live chat room.

---

## Project Structure

```
taskFlow/
├── backend/
│   ├── config/          # MongoDB and Cloudinary setup
│   ├── controllers/     # Business logic (auth, tasks, subtasks, collab, files, ...)
│   ├── middleware/      # JWT auth, role checks, rate limiting, error handling, socket auth
│   ├── models/          # Mongoose schemas (User, Task, Subtask, Message, File, Invitation, Activity)
│   ├── routes/          # URL to controller mapping
│   ├── services/        # Email, tokens, activity logging
│   ├── sockets/         # Chat and notification handlers, shared io instance
│   ├── utils/           # Input sanitising helpers
│   └── server.js        # Entry point
│
└── frontend/
    └── src/
        ├── appearance/  # Theme and font registries, lazy font loading
        ├── components/  # chat, files, layout, tasks, ui
        ├── config/      # Site name and social links
        ├── context/     # Auth, Socket and Theme providers
        ├── pages/       # Landing, auth, dashboard, tasks, board, activity, settings
        ├── services/    # Axios API wrappers
        ├── styles/      # Design tokens, themes and per-feature CSS
        └── utils/       # CSV export
```

---

## Getting Started

### Prerequisites

- Node.js 18 or newer
- A MongoDB database (a free MongoDB Atlas cluster works)
- Optional: a Cloudinary account (file uploads) and a Gmail app password (invite emails)

### 1. Clone

```bash
git clone https://github.com/MayurBari52076/taskFlow.git
cd taskFlow
```

### 2. Backend

```bash
cd backend
cp .env.example .env      # then fill in your values (see below)
npm install
npm run dev
```

You should see `TaskFlow server running on port 5000` and `MongoDB connected`.
Check it at `http://localhost:5000/api/health`, which returns `{"status":"ok"}`.

### 3. Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

### Scripts

| Where | Command | What it does |
|---|---|---|
| `backend` | `npm run dev` | Start with auto-restart (nodemon) |
| `backend` | `npm start` | Start normally |
| `frontend` | `npm run dev` | Start the Vite dev server |
| `frontend` | `npm run build` | Production build into `dist/` |
| `frontend` | `npm run preview` | Serve the production build locally |

---

## Environment Variables

### `backend/.env`

| Variable | Description |
|---|---|
| `PORT` | Server port. Use `5000` locally; hosts like Render set their own |
| `NODE_ENV` | `development` locally, `production` when deployed |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign tokens |
| `JWT_EXPIRES_IN` | Token lifetime, for example `7d` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `EMAIL_HOST` | `smtp.gmail.com` |
| `EMAIL_PORT` | `587` |
| `EMAIL_USER` | Sender Gmail address |
| `EMAIL_PASS` | Gmail **app password** (16 characters, no spaces), not your normal password |
| `CLIENT_URL` | Frontend origin used for CORS and invite links. No trailing slash |

### `frontend/.env` (only needed when the API is not on localhost:5000)

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend base URL including `/api` |
| `VITE_SOCKET_URL` | Backend root URL for Socket.io, without `/api` |

> Never commit `.env`. It is listed in `.gitignore`; only `.env.example` belongs in the repository.

---

## Roles and Permissions

| Action | Owner | Collaborator | Viewer |
|---|:---:|:---:|:---:|
| View task, subtasks, files and chat history | Yes | Yes | Yes |
| Edit task details | Yes | Yes | No |
| Add, edit and delete subtasks | Yes | Yes | No |
| Upload files | Yes | Yes | No |
| Delete a file | Any file | Own files | No |
| Invite and remove members | Yes | No | No |
| Delete the task | Yes | No | No |
| Chat in the task room | Yes | Yes | Yes |

---

## API Reference

All routes except health, register, login and invite preview require `Authorization: Bearer <token>`.

**Auth**

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in and receive a token |
| GET | `/api/auth/me` | Current user |
| PUT | `/api/auth/me` | Update profile |
| PUT | `/api/auth/change-password` | Change password |
| POST | `/api/auth/avatar` | Upload avatar |

**Tasks and subtasks**

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/tasks` | List tasks (`search`, `status`, `priority`, `sort`, `scope`) |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/:id` | Task with subtasks and your role |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task (owner) |
| POST | `/api/tasks/:id/subtasks` | Add a subtask |
| PUT | `/api/tasks/subtasks/:subId` | Edit or toggle a subtask |
| DELETE | `/api/tasks/subtasks/:subId` | Delete a subtask |

**Collaboration**

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/tasks/:id/invite` | Send invitations (owner) |
| GET | `/api/tasks/invite/:token` | Public invite preview |
| POST | `/api/tasks/invite/:token/accept` | Accept (email must match) |
| DELETE | `/api/tasks/:id/members/:userId` | Remove a member (owner) |

**Chat, files, activity and analytics**

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/tasks/:id/messages` | Chat history |
| GET / POST | `/api/tasks/:id/files` | List and upload files |
| DELETE | `/api/tasks/:id/files/:fileId` | Delete a file |
| GET | `/api/tasks/:id/activity` | Task timeline |
| GET | `/api/activity/recent` | Cross-task activity feed |
| GET | `/api/analytics/summary` | Dashboard statistics |
| GET | `/api/health` | Health check |

---

## Real-time Events

Connections must send a valid JWT in `socket.handshake.auth.token`.

| Event | Direction | Purpose |
|---|---|---|
| `joinTaskRoom` / `leaveTaskRoom` | client to server | Enter or leave a task's room |
| `sendMessage` | client to server | Save and broadcast a message |
| `newMessage` | server to client | A message arrived |
| `typing` / `stopTyping` | client to server | Typing indicator |
| `userTyping` / `userStoppedTyping` | server to client | Show or hide the indicator |
| `markRead` / `messagesRead` | both | Read receipts |
| `notification` | server to client | Personal notification (joins, uploads, completions) |
| `newCollaborator`, `fileUploaded`, `taskCompleted` | server to client | Room-level updates |

---

## Appearance System

Open the **Appearance** panel from the sidebar, the mobile top bar, the landing navigation, or the login and register pages.

- **Themes:** Charcoal Lime, Paper, Midnight, Sunset, Terminal and High Contrast. All meet WCAG AA contrast, and the first visit follows your system light or dark setting.
- **Fonts:** six heading fonts, four body fonts and two mono fonts, each previewed in its own typeface.
- **Also:** density (comfortable or compact), text size (90 to 130 percent), reduce motion, and reset to defaults.
- **Details:** colours are defined only in `frontend/src/styles/variables.css` as design tokens. Choices are saved in `localStorage`, applied before first paint to avoid a flash, and the Chart.js charts re-colour immediately when the theme changes.

---

## Security

- Passwords hashed with bcrypt; JWT authentication on REST and WebSocket connections
- Role-based access control checked on every task route
- Invite acceptance requires the logged-in email to match the invited email; tokens are random and expire after 7 days
- Helmet security headers, CORS restricted to the configured frontend origin
- Rate limiting: 20 requests per 15 minutes on login and register, 200 per 15 minutes on the rest of the API
- NoSQL injection protection with `express-mongo-sanitize`, plus type checks on credentials
- HTML stripped from free-text input
- File uploads restricted by extension whitelist and a 10 MB size limit

---

## Deployment

The app is split into two deployments from one repository.

### Backend on Render

| Setting | Value |
|---|---|
| Root Directory | `backend` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Environment | every variable from `backend/.env`, with `NODE_ENV=production` |

Set `CLIENT_URL` to your exact Vercel production URL with no trailing slash.

### Frontend on Vercel

| Setting | Value |
|---|---|
| Root Directory | `frontend` |
| Framework Preset | Vite |
| `VITE_API_URL` | `https://<your-render-service>.onrender.com/api` |
| `VITE_SOCKET_URL` | `https://<your-render-service>.onrender.com` |

Both platforms redeploy automatically on every push to `main`.

---

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `uri parameter must be a string, got "undefined"` | `.env` missing, misnamed or in the wrong folder | Name it exactly `.env` and place it in `backend/` next to `package.json` |
| `Protocol and host list are required` | A special character such as `@` in the database password | Use an alphanumeric password, or URL-encode it |
| `Invalid login: 535-5.7.8` | Using a normal Gmail password, or a mistyped app password | Generate a fresh Gmail app password |
| CORS error in the browser | `CLIENT_URL` does not exactly match the frontend origin | Use the stable production URL, with no trailing slash |
| `404` on API calls from the deployed site | Wrong or missing `VITE_API_URL` | Check the variable name and value on Vercel, then redeploy |
| Invite shows "email not sent" | SMTP variables missing on the host | Add `EMAIL_*` variables; the invite link still works meanwhile |

---

## Roadmap

- Calendar view of tasks by due date
- Recurring tasks (daily, weekly, monthly)
- PDF report export
- AI assistant for suggesting priorities and generating subtasks

---

## Author

**Mayur Bari** | [@MayurBari52076](https://github.com/MayurBari52076)

If you find the project useful, a star on the repository is appreciated.
