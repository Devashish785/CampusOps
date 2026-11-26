# 🎓 CampusOps — Campus Facilities Issue Tracking & Management System

> **B.Tech 5th Semester Full Stack Development (FSD) Project**  
> A production-grade, microservices-based web application enabling students, staff, and campus administrators to report, assign, track, and resolve facility issues in real time.

---

## 🏛️ System Architecture

CampusOps is built using an event-ready **Microservices Architecture**:

```
                              ┌────────────────────────┐
                              │     React 19 + Vite    │
                              │    (Vercel Hosting)    │
                              └───────────┬────────────┘
                                          │
                     ┌────────────────────┴────────────────────┐
                     ▼                                         ▼
         ┌─────────────────────────┐               ┌─────────────────────────┐
         │      User Service       │               │      Ticket Service     │
         │       (Port 5001)       │               │       (Port 5002)       │
         │  Express.js + Node.js   │               │  Express.js + Node.js   │
         └───────────┬─────────────┘               └───────────┬─────────────┘
                     ▼                                         ▼
         ┌─────────────────────────┐               ┌─────────────────────────┐
         │      MongoDB Atlas      │               │      MongoDB Atlas      │
         │    (campusops_users)    │               │   (campusops_tickets)   │
         └─────────────────────────┘               └─────────────────────────┘
```

- **Frontend:** Single Page Application (SPA) built with React 19, Vite, and Tailwind CSS 4.
- **User Microservice (Port 5001):** Manages user registration, bcrypt password hashing, JWT generation, user roles (`student`, `staff`, `admin`), and staff directory queries.
- **Ticket Microservice (Port 5002):** Manages ticket creation, status transitions (`open` → `in-progress` → `resolved`), urgency categorization, assignment to staff, and metric analytics.
- **Database (MongoDB Atlas):** Isolated database per microservice (`campusops_users` and `campusops_tickets`) upholding domain-driven microservice boundaries.
- **Authentication:** Stateless JSON Web Tokens (JWT) passed in `Authorization: Bearer <token>` headers. Both microservices share the same `JWT_SECRET` for decoupled verification.

---

## 🚀 Key Features

1. **Role-Based Access Control (RBAC):**
   - **Student:** Report campus issues, track personal ticket status in real-time, view resolution remarks.
   - **Staff:** View assigned maintenance tickets, inspect equipment locations, update ticket progress to resolved.
   - **Admin:** System-wide dashboard, global metrics, ticket prioritization, and maintenance staff dispatch.
2. **Dynamic Ticket Lifecycle:**
   - Real-time ticket filtering (All, Open, In Progress, Resolved).
   - Priority tagging (Low, Medium, High, Urgent).
   - Facility categorisation (Electrical, Plumbing, HVAC, Infrastructure, IT / Labs, Cleanliness).
3. **Responsive UI:**
   - Built with modern Tailwind CSS v4 and Lucide React icons.
   - Toast notifications and interactive modal popups for seamless UX.

---

## 🛠️ Technology Stack

| Layer | Technologies Used |
|---|---|
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, Lucide React |
| **Backend Services** | Node.js, Express.js (v5), express-validator |
| **Authentication** | JWT (jsonwebtoken), bcryptjs |
| **Database** | MongoDB Atlas, Mongoose (v9) |
| **Deployment Ready** | Vercel (Frontend), Render / Railway (Microservices) |

---

## 📂 Project Structure

```
MY_FSD_Sem05_Project/
├── frontend/                   # React 19 client application
│   ├── src/
│   │   ├── components/         # Reusable UI components (Navbar, Modals, Cards)
│   │   ├── context/            # React AuthContext (global state)
│   │   ├── pages/              # Views (Home, Dashboard, Report, MyTickets)
│   │   ├── services/           # Centralized API service layer
│   │   ├── App.jsx             # Root application router
│   │   └── main.jsx            # React DOM mounting
│   ├── vercel.json             # Vercel SPA routing configuration
│   └── package.json
│
├── user-service/               # User Authentication & Profiles Microservice
│   ├── src/
│   │   ├── config/             # MongoDB Atlas connection
│   │   ├── controllers/        # Business logic (register, login, list)
│   │   ├── middleware/         # JWT verification & role authorization
│   │   ├── models/             # Mongoose User schema & password hashing
│   │   ├── routes/             # Express API routes
│   │   └── server.js           # Service entry point (Port 5001)
│   └── package.json
│
├── ticket-service/             # Ticket Management & Analytics Microservice
│   ├── src/
│   │   ├── config/             # MongoDB Atlas connection
│   │   ├── controllers/        # Ticket CRUD, status workflow, metrics
│   │   ├── middleware/         # Shared JWT validation middleware
│   │   ├── models/             # Mongoose Ticket schema
│   │   ├── routes/             # Express API routes
│   │   └── server.js           # Service entry point (Port 5002)
│   └── package.json
│
├── start-all.bat               # 1-click startup script for Windows Command Prompt
├── start-all.ps1               # 1-click startup script for Windows PowerShell
└── README.md                   # Project documentation
```

---

## ⚡ Quick Start (Local Setup)

### Prerequisites
- Node.js (v18+)
- Free MongoDB Atlas Cluster (or local MongoDB)

### 1. Configure Environment Variables
Copy `.env.example` to `.env` in both backend microservices:

```bash
# In user-service/.env
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/campusops_users
PORT=5001
JWT_SECRET=super_secret_jwt_key_123

# In ticket-service/.env
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/campusops_tickets
PORT=5002
JWT_SECRET=super_secret_jwt_key_123
```

### 2. 1-Click Startup (Windows)
Double-click `start-all.bat` or run:
```powershell
.\start-all.ps1
```
This automatically boots:
- User Service at `http://localhost:5001`
- Ticket Service at `http://localhost:5002`
- React Frontend at `http://localhost:3000`

---

## 🌐 Production Cloud Deployment Guide

### A. Deploy Backend Microservices (Render / Railway)
1. Push this repository to GitHub.
2. Sign in to [Render](https://render.com) and create **two new Web Services**:
   - **Service 1: User Service**
     - Root Directory: `user-service`
     - Build Command: `npm install`
     - Start Command: `node src/server.js`
     - Environment Variables: `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`
   - **Service 2: Ticket Service**
     - Root Directory: `ticket-service`
     - Build Command: `npm install`
     - Start Command: `node src/server.js`
     - Environment Variables: `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`
3. Note the generated URLs (e.g., `https://campusops-user.onrender.com` and `https://campusops-ticket.onrender.com`).

### B. Deploy Frontend (Vercel)
1. Sign in to [Vercel](https://vercel.com) and click **"Add New Project"** → **Import** your GitHub repository.
2. Set configuration:
   - **Root Directory:** Click "Edit" and choose `frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Under **Environment Variables**, add:
   - `VITE_USER_API_BASE`: `https://campusops-user.onrender.com/api/users`
   - `VITE_TICKET_API_BASE`: `https://campusops-ticket.onrender.com/api/tickets`
4. Click **Deploy**. Vercel will build and assign a free live URL (e.g., `https://campusops.vercel.app`).

---

## 📡 API Reference

### User Service (`/api/users`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/users/register` | Register student/staff/admin | Public |
| `POST` | `/api/users/login` | Authenticate & obtain JWT | Public |
| `GET` | `/api/users` | List all registered users | Admin only |
| `GET` | `/api/users/staff` | List staff members for assignment | Admin only |

### Ticket Service (`/api/tickets`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/tickets` | Submit a facility issue | Authenticated |
| `GET` | `/api/tickets` | View all tickets & filter | Authenticated |
| `GET` | `/api/tickets/my` | View tickets created by logged-in user | Authenticated |
| `GET` | `/api/tickets/stats` | Dashboard statistics & summary | Authenticated |
| `PATCH` | `/api/tickets/:id/status` | Update status (Open/In Progress/Resolved) | Staff / Admin |
| `PATCH` | `/api/tickets/:id/assign` | Assign ticket to staff member | Admin only |
