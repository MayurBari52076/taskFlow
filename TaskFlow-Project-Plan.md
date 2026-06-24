# 🚀 TaskFlow — Full Project Plan & Architecture

A step-by-step build guide for your MERN collaborative task management platform.

---

## 🧱 1. Final Tech Stack (Confirmed)

| Layer | Tech |
|---|---|
| Frontend | React.js (Vite), React Router DOM, Axios, Framer Motion, React Icons, Socket.io Client |
| Backend | Node.js, Express.js, MongoDB + Mongoose, JWT, Socket.io, Multer, Cloudinary, Nodemailer |
| Styling | Plain CSS (Poppins + Inter fonts) |
| Charts | Chart.js |
| Real-time | Socket.io (chat + notifications) |

💡 **Tip:** Keep frontend and backend as two separate folders with two separate `package.json` files — easier to deploy independently later (e.g. frontend on Vercel, backend on Render).

---

## 📂 2. Folder Structure

```
TaskFlow/
│
├── backend/
│   ├── config/
│   │   ├── db.js                 # MongoDB connection
│   │   └── cloudinary.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Task.js
│   │   ├── Subtask.js
│   │   ├── Message.js
│   │   ├── File.js
│   │   └── Invitation.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── taskController.js
│   │   ├── subtaskController.js
│   │   ├── collabController.js
│   │   ├── messageController.js
│   │   ├── fileController.js
│   │   └── activityController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── taskRoutes.js
│   │   ├── subtaskRoutes.js
│   │   ├── collabRoutes.js
│   │   ├── messageRoutes.js
│   │   └── fileRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT verify
│   │   ├── roleMiddleware.js      # owner/collaborator/viewer check
│   │   ├── rateLimiter.js
│   │   └── errorHandler.js
│   ├── sockets/
│   │   ├── chatSocket.js
│   │   └── notificationSocket.js
│   ├── services/
│   │   ├── emailService.js
│   │   └── tokenService.js
│   ├── server.js
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/ (Navbar, Sidebar, Footer)
│   │   │   ├── tasks/ (TaskCard, SubtaskList, ProgressBar)
│   │   │   ├── chat/ (ChatWindow, MessageBubble)
│   │   │   └── files/ (FileUploader, FileCard)
│   │   ├── pages/
│   │   │   ├── Landing.jsx
│   │   │   ├── Login.jsx / Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── MyTasks.jsx
│   │   │   ├── CollaborativeTasks.jsx
│   │   │   ├── TaskDetail.jsx
│   │   │   ├── Activity.jsx
│   │   │   └── Settings.jsx
│   │   ├── hooks/ (useAuth, useSocket)
│   │   ├── services/ (api.js — Axios instance)
│   │   ├── context/ (AuthContext, ThemeContext)
│   │   └── styles/
│
└── README.md
```

---

## 🗄 3. Database Schema (Mongoose Models)

**User**
```js
{ name, email, password (hashed), avatar, role, createdAt }
```

**Task**
```js
{
  title, description, status: ['pending','active','completed'],
  priority: ['low','medium','high'], dueDate, tags: [String],
  owner: ObjectId(User), collaborators: [{ user: ObjectId, role: ['collaborator','viewer'] }],
  progress: Number, createdAt
}
```

**Subtask**
```js
{ taskId: ObjectId(Task), title, completed: Boolean }
```

**Message**
```js
{ taskId, sender: ObjectId(User), text, timestamp }
```

**File**
```js
{ taskId, uploader, fileName, fileUrl, fileType, uploadedAt }
```

**Invitation**
```js
{ taskId, email, token, expiresAt, accepted: Boolean }
```

**Activity** *(add this — implied but missing from your original schema)*
```js
{ taskId, user: ObjectId(User), action: String, timestamp }
```

---

## 🔌 4. Core API Routes

```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

GET    /api/tasks
POST   /api/tasks
GET    /api/tasks/:id
PUT    /api/tasks/:id
DELETE /api/tasks/:id

POST   /api/tasks/:id/subtasks
PUT    /api/subtasks/:id
DELETE /api/subtasks/:id

POST   /api/tasks/:id/invite        # send invitation email
GET    /api/invite/:token           # validate + accept invite
DELETE /api/tasks/:id/members/:userId

GET    /api/tasks/:id/messages
POST   /api/tasks/:id/messages

POST   /api/tasks/:id/files         # multer + cloudinary
GET    /api/tasks/:id/files

GET    /api/tasks/:id/activity
GET    /api/analytics/summary
```

---

## 🔄 5. Socket.io Events

```
// Chat
socket.emit('joinTaskRoom', taskId)
socket.emit('sendMessage', { taskId, text })
socket.on('newMessage', ...)
socket.emit('typing', { taskId, user })
socket.on('userTyping', ...)

// Notifications
socket.on('newCollaborator', ...)
socket.on('fileUploaded', ...)
socket.on('taskCompleted', ...)
```

---

## 🛠 6. Step-by-Step Build Order (Phases)

> 💡 Build in this order — each phase is independently testable before moving to the next.

### Phase 1 — Foundation 🧩
- Init backend (Express + MongoDB connection) and frontend (Vite + React Router)
- Set up `.env`, CORS, base folder structure
- Auth: Register, Login, JWT middleware, password hashing (bcrypt)
- Protected route wrapper (frontend) + `authMiddleware` (backend)

### Phase 2 — Core Task Management ✅
- Task CRUD (create/edit/delete/list)
- Subtask CRUD + progress auto-calculation
- Auto-complete task when all subtasks done
- Search / filter / sort on task list

### Phase 3 — Dashboard & UI Shell 🎨
- Landing page (Navbar, Hero w/ Framer Motion, Features, About, Footer)
- Dashboard layout (Sidebar + Main content)
- "My Tasks" and "Collaborative Tasks" views

### Phase 4 — Collaboration System 🤝
- Invitation flow (generate token → email via Nodemailer → accept/validate)
- Role-based access (Owner / Collaborator / Viewer) via `roleMiddleware`
- Add/remove collaborators UI

### Phase 5 — Real-Time Layer ⚡
- Socket.io server setup + room-per-task
- Real-time chat (messages, typing indicator, timestamps)
- Real-time notifications (new collaborator, file upload, completion)

### Phase 6 — File & Image Sharing 📁
- Multer + Cloudinary integration
- File type validation + size limits
- Image preview/zoom/fullscreen viewer

### Phase 7 — Activity Timeline & Analytics 📊
- Activity log middleware (auto-log actions across controllers)
- Analytics dashboard (Chart.js: pie + bar charts)

### Phase 8 — Polish 🌙
- Dark mode (Context + localStorage)
- Full responsive pass (mobile/tablet/desktop)
- Rate limiting, input sanitization, final security pass

### Phase 9 — Bonus (optional) ⭐
- Drag & drop (react-beautiful-dnd)
- Calendar view, recurring tasks, @mentions, PDF/CSV export

---

## 🔒 7. Security Checklist
- [ ] JWT in httpOnly cookie (safer than localStorage) or short-lived token + refresh
- [ ] bcrypt for passwords (salt rounds ≥ 10)
- [ ] `roleMiddleware` checked on every task-mutating route
- [ ] Multer file-type whitelist + size limit (e.g. 10MB)
- [ ] express-rate-limit on auth routes
- [ ] express-validator / sanitize-html on all inputs
- [ ] CORS locked to your frontend origin in production

---

## ✅ Suggested Next Step

Start with **Phase 1**: backend skeleton + auth system. That's the foundation everything else plugs into.

Want me to generate the actual starter code for Phase 1 (Express server, MongoDB connection, User model, auth controller + JWT middleware, and the matching React auth pages)?
