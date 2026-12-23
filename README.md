<div align="center">

# ⚡ ApexHire

**An AI-powered, full-stack job search & recruitment platform with automated multi-source scraping, resume intelligence, and LangGraph mock interviews.**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Redis](https://img.shields.io/badge/Redis-BullMQ-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Clerk](https://img.shields.io/badge/Auth-Clerk-6C47FF?style=for-the-badge&logo=clerk&logoColor=white)](https://clerk.com/)
[![Groq](https://img.shields.io/badge/AI-Groq_&_LangGraph-F55036?style=for-the-badge)](https://groq.com/)

[Features](#-features) • [Architecture](#-architecture) • [Tech Stack](#-tech-stack) • [Getting Started](#-getting-started) • [Environment Variables](#-environment-variables) • [API Reference](#-api-reference) • [Scripts](#-scripts)

</div>

---

## ✨ Overview

**ApexHire** brings together job discovery, AI career coaching, and recruiter workflows in a single modern platform. It continuously aggregates openings from top tech companies via automated **BullMQ + Playwright** pipelines, enriches candidate applications with **Groq-powered** resume parsing, match analysis, cover letters, and stateful **LangGraph** mock interviews, and gives recruiters a dedicated dashboard to post and manage roles.

---

## 🚀 Features

### 👤 For Job Seekers
- **Smart Job Discovery** — Browse and filter roles by keyword, location, skill, or resume match (with a 15-job preview for anonymous visitors and full catalog access when signed in via Clerk).
- **One-Click Applications & Tracking** — Apply directly to jobs and track application statuses from the `/applications` portal.
- **Resume Parsing & Storage** — Upload PDF resumes to **Cloudinary**; automatically extracted and structured with `pdf-parse` + **Groq AI** (with a local parser fallback).
- **Dark / Light Theme** — Persistent theme preference powered by Tailwind CSS v4 and `localStorage`, paired with smooth **GSAP** animations.

### 🧠 AI Career Suite
- **Job Match Analysis** — Evaluates how well a candidate's parsed resume aligns with a specific job description (`GET /api/jobs/:id/analyze`).
- **AI Cover Letter Generator** — Generates tailored cover letters grounded in the job posting and candidate resume (`GET /api/jobs/:id/cover-letter`).
- **Mock Technical Interviews** — Stateful, multi-turn 5-question interview simulator built with **LangGraph** and **ChatGroq**, ending with a structured evaluation report card (`/api/interviews/start` & `/api/interviews/answer`).

### 🏢 For Recruiters
- **Dedicated Company Portal** — Separate JWT-authenticated recruiter flow with registration (including company logo upload to Cloudinary) and login.
- **Rich Job Posting** — Create listings with **Quill** rich-text descriptions (`/dashboard/add-job`).
- **Pipeline Management** — Toggle job visibility (`/dashboard/manage-jobs`) and review, accept, or reject applicants (`/dashboard/view-applications`).

### ⚙️ Automated Scraping & Search Engine
- **Multi-Source Aggregation** — Scrapes **Greenhouse**, **Lever**, **RemoteOK**, and curated **major tech companies** (e.g., Stripe, Airbnb, Coinbase, Notion, Datadog, PhonePe, Groww, Cred, Postman, and more).
- **Scheduled Queue Pipeline** — Daily cron job (`0 2 * * *` at 2:00 AM) enqueues companies into **BullMQ** backed by **Redis** for reliable background processing.
- **Elasticsearch Ready** — Optional full-text search indexing with automatic MongoDB fallback when Elasticsearch is offline.
- **Observability** — Integrated **Sentry** error tracking, profiling, and Mongoose instrumentation.

---

## 🏗 Architecture

```mermaid
flowchart LR
    Client["React 19 + Vite Client\n(Tailwind v4, Clerk, GSAP)"] -->|REST API + JWT/Clerk| API["Express 5 Server\n(Node.js, Sentry)"]
    Clerk["Clerk Webhooks\n(Svix Verified)"] -->|POST /webhooks| API

    API --> Mongo[("MongoDB\n(JobSearch)")]
    API --> Cloud["Cloudinary\n(Resumes & Logos)"]
    API --> Groq["Groq LLM\n(LangChain / LangGraph)"]
    API -.->|Optional| ES[("Elasticsearch\n(jobs index)")]

    Cron["node-cron Scheduler\n(Daily 2:00 AM)"] --> Redis[("Redis\n(BullMQ Queue)")]
    Redis --> Worker["Scrape Worker\n(Greenhouse, Lever,\nRemoteOK, MajorComps)"]
    Worker --> Mongo
    Worker -.->|Optional Sync| ES
```

---

## 🛠 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 6, React Router 7, Tailwind CSS v4, Axios, GSAP, Quill, React Toastify, `html-react-parser`, `moment`, `k-convert` |
| **Backend** | Node.js (ESM), Express 5, Mongoose 8, JWT, bcrypt, Multer, `node-cron`, Svix |
| **AI & NLP** | `@langchain/core`, `@langchain/groq`, `@langchain/langgraph`, `pdf-parse` |
| **Auth & Storage** | Clerk (`@clerk/clerk-react`, `@clerk/express`), Cloudinary |
| **Queues & Scraping** | BullMQ, ioredis (Redis 7), Playwright |
| **Search & Monitoring** | Elasticsearch 8 (optional), Sentry (`@sentry/node`, `@sentry/profiling-node`) |
| **DevOps** | Docker, Docker Compose, Vercel (SPA config in `client/vercel.json`) |

---

## 📁 Project Structure

```text
Job Search/
├── docker-compose.yml          # Redis + containerized client, server, and worker
├── client/                     # React + Vite frontend
│   ├── index.html              # App entry (ApexHire)
│   ├── vercel.json             # SPA rewrite rules for Vercel
│   ├── Dockerfile
│   └── src/
│       ├── main.jsx            # ClerkProvider, Router & AppContext bootstrap
│       ├── App.jsx             # Client routes & recruiter dashboard layout
│       ├── context/            # AppContext (auth, jobs, theme, API calls)
│       ├── pages/              # Home, ApplyJob, Applications, DashBoard, AddJob, ManageJobs, ViewApplications
│       └── components/         # UI components & RecruiterLogin modal
└── server/                     # Express 5 backend & background workers
    ├── server.js               # App entry point, routes, worker & scheduler bootstrap
    ├── Dockerfile
    ├── Dockerfile.worker
    ├── configs/                # db, cloudinary, redis, elasticsearch, groq, multer, instrument (Sentry)
    ├── controllers/            # company, job, user, interview, webhooks
    ├── middlewares/            # auth.js (JWT protection for company routes)
    ├── models/                 # Mongoose schemas (User, Company, Job, JobApplications, InterviewSession)
    ├── routes/                 # Express routers (/api/company, /api/jobs, /api/users, /api/interviews)
    ├── producers/              # BullMQ job producer
    ├── workers/                # scrapeWorker.js
    ├── scheduler/              # jobScheduler.js (daily 2 AM cron)
    ├── scraper/                # Greenhouse, Lever, RemoteOK & major companies scrapers
    ├── scripts/                # scrape.js (manual full rescrape), createIndex.js, startWorkers.js
    ├── services/               # interviewEngine.js (LangGraph), processCompany.js, jobServices.js
    └── utils/                  # generateToken.js, localJobAnalyzer.js, localResumeParser.js
```

---

## ⚡ Getting Started

### Prerequisites

Make sure you have the following installed:
- **Node.js** v20+ and **npm**
- **MongoDB** (local instance or [MongoDB Atlas](https://www.mongodb.com/atlas))
- **Redis** (local or via Docker)
- **Docker** *(recommended for running Redis easily)*
- Free/active accounts for: [Clerk](https://clerk.com/), [Cloudinary](https://cloudinary.com/), and [Groq](https://console.groq.com/)
- *(Optional)* **Elasticsearch** 8.x for full-text job search

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd "Job Search"
```

### 2. Install dependencies

Install packages for both the backend and frontend:

```bash
# Backend
cd server
npm install

# Frontend (in a second terminal or after cd ..)
cd ../client
npm install
```

### 3. Start Redis

You can spin up Redis immediately using the included `docker-compose.yml`:

```bash
docker compose up -d redis
```

> **Note:** `docker-compose.yml` exposes Redis on host port **`6380`** (`6380:6379`). Set `REDIS_PORT=6380` in `server/.env` when running the Node server directly on your host machine.

### 4. Configure environment variables

Create `server/.env` and `client/.env` using the templates in the [Environment Variables](#-environment-variables) section below.

### 5. Run the development servers

**Terminal 1 — Backend API (runs on `http://localhost:5000`):**

```bash
cd server
npm run dev
```

**Terminal 2 — Frontend Client (runs on `http://localhost:5173`):**

```bash
cd client
npm run dev
```

Open **`http://localhost:5173`** in your browser. 🎉

### 6. (Optional) Populate jobs with the scraper

To clear existing jobs, scrape all configured Greenhouse companies + major tech companies, and rebuild the Elasticsearch index (if running):

```bash
cd server
npm run scrape
```

---

## 🔐 Environment Variables

Never commit real `.env` files (they are already listed in `.gitignore`). Create the following two files locally:

### `server/.env`

```env
# Server
PORT=5000

# Database (do NOT include a trailing slash or database name — "/JobSearch" is appended automatically)
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net

# Recruiter JWT Authentication
JWT_SECRET=your_super_secret_jwt_key

# Clerk Authentication & Webhooks
CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_publishable_key
CLERK_SECRET_KEY=sk_test_your_clerk_secret_key
CLERK_WEBHOOK_SECRET=whsec_your_svix_webhook_secret

# Cloudinary (resume PDFs & company logos)
CLOUDINARY_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_SECRET_KEY=your_cloudinary_api_secret

# AI Features (LangChain / LangGraph via Groq)
GROQ_API_KEY=gsk_your_groq_api_key
# Optional: override default model (defaults to "openai/gpt-oss-120b")
GROQ_MODEL=openai/gpt-oss-120b

# Redis (BullMQ scraper queue)
REDIS_HOST=localhost
REDIS_PORT=6380

# Optional: Elasticsearch
ELASTIC_URL=http://localhost:9200
```

### `client/.env`

```env
# Required — Clerk publishable key (app will throw if missing)
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_publishable_key

# Backend API base URL
VITE_BACKEND_URL=http://localhost:5000
```

| Variable | File | Required | Default / Notes |
| :--- | :--- | :---: | :--- |
| `PORT` | `server/.env` | No | `5000` |
| `MONGODB_URI` | `server/.env` | Yes | Base URI only (appends `/JobSearch`) |
| `JWT_SECRET` | `server/.env` | Yes | Signs 30-day recruiter JWT tokens |
| `CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY` | `server/.env` | Yes | Used by `@clerk/express` middleware |
| `CLERK_WEBHOOK_SECRET` | `server/.env` | Yes | Verifies Svix signatures on `POST /webhooks` |
| `CLOUDINARY_*` | `server/.env` | Yes | Uploads company images & candidate resumes |
| `GROQ_API_KEY` | `server/.env` | Yes* | Powers AI interviews, match score, cover letters (*local fallbacks exist for parsing/matching) |
| `GROQ_MODEL` | `server/.env` | No | `openai/gpt-oss-120b` |
| `REDIS_HOST` / `REDIS_PORT` | `server/.env` | No | `localhost` / `6379` (use `6380` with `docker compose up -d redis`) |
| `ELASTIC_URL` | `server/.env` | No | `http://localhost:9200` |
| `VITE_CLERK_PUBLISHABLE_KEY` | `client/.env` | Yes | Required on startup in `client/src/main.jsx` |
| `VITE_BACKEND_URL` | `client/.env` | Yes | Base URL for Axios requests (e.g., `http://localhost:5000`) |

---

## 📡 API Reference

### General & Webhooks

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Health check (`API is working`) |
| `POST` | `/webhooks` | Svix | Clerk user lifecycle sync (`created`, `updated`, `deleted`) |

### Jobs (`/api/jobs`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/jobs` | Optional | List visible jobs (first 15 for anonymous users) |
| `GET` | `/api/jobs/filter` | Optional | Filter by `keyword`, `location`, `skill`, or `resumeMatch` |
| `GET` | `/api/jobs/search-es` | Public | Search jobs via Elasticsearch |
| `GET` | `/api/jobs/:id` | Public | Get job details by ID |
| `GET` | `/api/jobs/:id/analyze` | Clerk | AI resume-to-job match analysis |
| `GET` | `/api/jobs/:id/cover-letter` | Clerk | Generate a tailored AI cover letter |
| `POST` | `/api/jobs/scraped` | Public | Save a scraped job document |

### Users (`/api/users`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users/user` | Clerk | Fetch the signed-in candidate's profile |
| `POST` | `/api/users/apply` | Clerk | Submit a job application |
| `GET` | `/api/users/applications` | Clerk | List the candidate's submitted applications |
| `POST` | `/api/users/update-resume` | Clerk | Upload PDF resume (`multipart/form-data`, field `resume`) |

### Companies & Recruiters (`/api/company`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/company/register` | Public | Register a company (`multipart/form-data`, field `image`) |
| `POST` | `/api/company/login` | Public | Authenticate recruiter & receive JWT |
| `GET` | `/api/company/company` | JWT (`token` header) | Get authenticated company profile |
| `POST` | `/api/company/post-job` | JWT (`token` header) | Publish a new job listing |
| `GET` | `/api/company/list-jobs` | JWT (`token` header) | List jobs posted by the company |
| `GET` | `/api/company/applicants` | JWT (`token` header) | View applicants for company jobs |
| `POST` | `/api/company/change-status` | JWT (`token` header) | Update application status |
| `POST` | `/api/company/change-visibility` | JWT (`token` header) | Show/hide a job listing |

### AI Mock Interviews (`/api/interviews`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/interviews/start` | Clerk | Start a 5-question LangGraph interview session for a `jobId` |
| `POST` | `/api/interviews/answer` | Clerk | Submit an answer; returns next question or final evaluation report |

---

## 📜 Scripts

### Backend (`server/`)

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start API server with hot reload via `nodemon` |
| `npm start` | Start API server in production mode (`node server.js`) |
| `npm run scrape` | Wipe old jobs, re-scrape all companies via BullMQ, and rebuild the Elasticsearch index if running |

### Frontend (`client/`)

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Build production bundle into `client/dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the client codebase |

---

## 🚢 Deployment Notes

- **Frontend (`client/`)**: Includes [`client/vercel.json`](client/vercel.json) with SPA fallback rewrites (`/(.*) -> /`). Set `VITE_CLERK_PUBLISHABLE_KEY` and `VITE_BACKEND_URL` in your Vercel project settings.
- **Backend (`server/`)**: Includes [`server/Dockerfile`](server/Dockerfile) and [`server/Dockerfile.worker`](server/Dockerfile.worker). Remember to configure your Clerk webhook URL to point to `https://<your-api-domain>/webhooks`.
- **Docker Compose**: Note that the `server` service in `docker-compose.yml` currently specifies `command: npm run test` (which is not defined in `server/package.json`). Update it to `npm run dev` or `npm start` if you want to run the entire stack via `docker compose up`.
- **Sentry**: Update the DSN in `server/configs/instrument.js` with your own Sentry project DSN before deploying to production.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/amazing-feature`)
3. Commit your changes (`git commit -m "feat: add amazing feature"`)
4. Push to the branch (`git push origin feat/amazing-feature`)
5. Open a Pull Request

---

<div align="center">

Built with ☕, React 19, Express 5, and Groq AI.

**If you found ApexHire helpful, consider giving it a ⭐!**

</div>
