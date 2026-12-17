# IRONIX TECHNOLOGY — Production-Ready MERN IT Staffing & Recruitment Platform

A complete, production-ready full-stack MERN application for **IRONIX TECHNOLOGY**, a US-based Enterprise IT Staffing, Technology Consulting, Executive Search, and Strategic Talent Acquisition company.

The frontend (React + Vite) and backend (Node.js + Express + MongoDB) run together in development with a single command and deploy on **Render as one unified Web Service** under a single public URL using relative `/api/*` paths.

---

## Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, React Hook Form, Axios, Framer Motion, GSAP ScrollTrigger, Recharts, Lucide Icons
- **Backend:** Node.js, Express.js, Mongoose, Express Validator, Express Rate Limit, Helmet, CORS, Compression, Morgan, Multer, JWT
- **Database:** MongoDB Atlas (compatible with local MongoDB for development)
- **Email Notifications:** Nodemailer (SMTP)
- **WhatsApp Notifications:** Meta WhatsApp Business Cloud API (Graph API + Delivery Status Webhooks)
- **Process Orchestration & Deployment:** `concurrently` (local single-command dev) + Render single Web Service (production)

---

## Project Folder Structure

```text
d:\ironix tech\
├── backend/
│   ├── app.js              # Express middleware, health check, API and frontend routes
│   ├── config/             # Environment, MongoDB Atlas, and Cloudinary configuration
│   ├── controllers/        # Requirements, Auth, Jobs, Applications, Candidates, Employers, Admin, Contact, Hiring, Settings
│   ├── middleware/         # JWT auth, role authorization, Multer upload, validation, NoSQL/input sanitizer, error handler
│   ├── models/             # StaffingRequirement, User, Candidate, Employer, Job, Application, ContactInquiry, HiringRequest, CompanySettings
│   ├── routes/             # REST API routes (/api/requirements, /api/health, /api/jobs, /api/auth, etc.)
│   ├── scripts/            # Cross-platform production entrypoint (startProd.js)
│   ├── services/           # Email, WhatsApp, and resume cloud-storage integrations
│   ├── uploads/resumes/    # Uploaded candidate resumes
│   ├── utils/              # ApiError, asyncHandler, seed.js
│   ├── .env.example
│   ├── package.json
│   └── server.js           # Database connection and HTTP server lifecycle
├── frontend/
│   ├── public/             # Static icons
│   ├── src/
│   │   ├── animations/     # GSAP ScrollTrigger, Framer Motion variants, PageTransition
│   │   ├── assets/         # Official IRONIX TECHNOLOGY logos & enterprise photography
│   │   ├── components/     # StaffingRequirementForm, Navbar, Footer, BrandLogo, MotionPrimitives, AnimatedCounter
│   │   ├── context/        # AuthContext, IntroContext, SettingsContext
│   │   ├── data/           # Solutions, Industries, and IT Staffing content
│   │   ├── hooks/          # useReducedMotionSafe
│   │   ├── layouts/        # MainLayout
│   │   ├── pages/          # Home, About, Solutions, Industries, Jobs, JobDetail, Candidates, Employers, HireTalent, Contact, Admin
│   │   ├── routes/         # AppRoutes
│   │   ├── services/       # Relative Axios client (/api) & REST API wrappers
│   │   └── styles/         # Tailwind CSS & custom utilities
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js      # Proxies /api and /uploads to Express in development
├── .github/
│   └── copilot-instructions.md # Project architecture and AI coding guidance
├── .env.example            # Root environment variables template
├── .gitignore
├── package.json            # Root scripts (install:all, dev, build, start)
├── render.yaml             # Single-service Render Blueprint
├── AUDIT_REPORT.md         # Findings, completed changes, and verification limits
└── README.md
```

The frontend currently uses clear, small `pages`, `components`, `layouts`, `routes`, `services`, and `context` groupings. Feature folders can be introduced incrementally when a feature's code grows; broad file moves are not needed to preserve the existing working imports.

## VS Code AI Coding Instructions

Workspace-wide Copilot guidance is in `.github/copilot-instructions.md`. It documents the current MVC boundaries, frontend API conventions, environment-secret handling, and validation commands for coding assistants.

---

## Prerequisites

- **Node.js** `v20.19+` (tested with `v22.x`) and **npm** `v9+`
- **MongoDB Atlas** cluster (or local MongoDB Community Server for development)
- **SMTP credentials** (e.g., Gmail App Password, SendGrid, Postmark, Mailgun, or AWS SES)
- **Meta WhatsApp Business Cloud API** (System User Access Token, Phone Number ID, WhatsApp Business Account ID, and an approved message template)

---

## Installation

Install root, backend, and frontend dependencies:

```bash
npm install
npm run install:all
```

---

## Environment Variable Setup

Copy `.env.example` to `.env` in the project root (never commit `.env` to Git):

```bash
cp .env.example .env
```

Required variables:

| Variable | Description | Example / Default |
|---|---|---|
| `PORT` | Express server port | `5000` |
| `NODE_ENV` | `development` or `production` | `development` |
| `MONGODB_URI` | MongoDB Atlas SRV URI | `mongodb+srv://<user>:<pass>@cluster.mongodb.net/ironix_technology?...` |
| `JWT_SECRET` | Strong random secret (32+ chars) | *(generate strong secret)* |
| `JWT_EXPIRES_IN` | JWT expiration duration | `7d` |
| `CLIENT_URL` | Frontend origin (Vite URL in dev, Render URL in prod) | `http://localhost:5173` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name for persistent resume uploads | *(Cloudinary dashboard)* |
| `CLOUDINARY_API_KEY` | Cloudinary API key | *(Cloudinary dashboard)* |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | *(Cloudinary dashboard)* |
| `SMTP_HOST` | SMTP server host | `smtp.gmail.com` |
| `SMTP_PORT` | SMTP port (`587` STARTTLS, `465` SSL) | `587` |
| `SMTP_SECURE` | `true` for port `465`, `false` for `587` | `false` |
| `SMTP_USER` | SMTP login username | `your_smtp_username` |
| `SMTP_PASS` | SMTP password or Gmail App Password | `your_smtp_password` |
| `EMAIL_FROM` | Sender email address | `noreply@ironixtechnology.com` |
| `NOTIFICATION_EMAIL` | Destination email for staffing requirements | `info.ironixtechnology@gmail.com` |
| `WHATSAPP_ACCESS_TOKEN` | Meta Graph API permanent System User token | *(Meta Business Manager)* |
| `WHATSAPP_PHONE_NUMBER_ID` | WhatsApp Business sender Phone Number ID | `123456789012345` |
| `WHATSAPP_BUSINESS_ACCOUNT_ID` | WhatsApp Business Account (WABA) ID | `123456789012345` |
| `WHATSAPP_RECIPIENT_NUMBER` | Recipient WhatsApp number (digits only, E.164 without `+`) | `916351871271` |
| `WHATSAPP_API_VERSION` | Meta Graph API version | `v21.0` |
| `WHATSAPP_TEMPLATE_NAME` | Approved Meta WhatsApp template name | `staffing_requirement_alert` |
| `WHATSAPP_TEMPLATE_LANGUAGE` | Approved template language code | `en_US` |
| `WHATSAPP_WEBHOOK_VERIFY_TOKEN` | Custom verify token for Meta Webhook `GET` challenge | *(random secret string)* |
| `WHATSAPP_APP_SECRET` | Optional Meta App Secret for `X-Hub-Signature-256` verification | *(Meta App Settings)* |

---

## MongoDB Atlas Setup

1. Create a free or dedicated cluster in **MongoDB Atlas**.
2. Create a database user with read/write permissions to the `ironix_technology` database.
3. Under **Network Access**, allow your local IP for testing and `0.0.0.0/0` (or Render's outbound IPs) for Render deployment.
4. Copy the Node.js SRV connection string and set it as `MONGODB_URI` in `.env` (and in Render's Environment tab).
5. *(Optional)* Seed sample IT jobs and demo accounts:
   ```bash
   # Set SEED_ADMIN_EMAIL and a unique SEED_ADMIN_PASSWORD (12+ characters) first.
   npm run seed
   ```

### Persistent Resume Storage

Local development stores resumes under `backend/uploads/resumes`. Production uses Cloudinary so files remain available across redeployments. Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in the deployment environment. Production resume uploads fail explicitly if these credentials are missing.

---

## SMTP / Email Configuration (`info.ironixtechnology@gmail.com`)

Every valid submission to `POST /api/requirements` triggers a formatted HTML + plain-text email (`New Staffing Requirement Received - [Job Title]`) with all 13 form fields to `NOTIFICATION_EMAIL` (`info.ironixtechnology@gmail.com`).

- **Using Gmail SMTP:**
  1. Enable 2-Step Verification on the Google account.
  2. Generate a 16-character **App Password**.
  3. Set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_SECURE=false`, `SMTP_USER=<your-gmail>`, `SMTP_PASS=<16-char-app-password>`, and `NOTIFICATION_EMAIL=info.ironixtechnology@gmail.com`.
- **Using Transactional SMTP (SendGrid / Postmark / SES / Resend):**
  Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and a verified `EMAIL_FROM` domain.

---

## Meta WhatsApp Business Cloud API Setup (`+91 6351871271`)

Every valid submission to `POST /api/requirements` automatically triggers a Meta WhatsApp Business Cloud API request to `WHATSAPP_RECIPIENT_NUMBER` (`916351871271`) and tracks delivery updates (`accepted` → `sent` → `delivered` → `read` or `failed`) via `/api/webhooks/whatsapp`.

1. **Create Meta App & WhatsApp Product:** In the Meta for Developers Console (`developers.facebook.com`), create a Business app and add the **WhatsApp** product.
2. **Sender & Account IDs:** Under **WhatsApp → API Setup**, copy your **Phone Number ID** (`WHATSAPP_PHONE_NUMBER_ID`) and **WhatsApp Business Account ID** (`WHATSAPP_BUSINESS_ACCOUNT_ID`).
3. **Permanent Access Token:** In Meta Business Settings → System Users, generate a permanent token with `whatsapp_business_messaging` and `whatsapp_business_management` permissions (`WHATSAPP_ACCESS_TOKEN`).
4. **Recipient Opt-In / Test Number:** Add `+91 6351871271` to your allowed recipient list (if in Sandbox/Test mode) or ensure opt-in is recorded for production sender numbers.
5. **Approved Message Template (Business-Initiated Outside 24h Window):** Create and get Meta approval for a Utility template (e.g. `staffing_requirement_alert`, language `en_US`) with 14 ordered variables `{{1}}`–`{{14}}` matching:
   - `{{1}}` Reference ID, `{{2}}` Name, `{{3}}` Company, `{{4}}` Work Email, `{{5}}` Phone, `{{6}}` Job Title, `{{7}}` Openings, `{{8}}` Employment Type, `{{9}}` Required Skills, `{{10}}` Work Location/TZ, `{{11}}` Start Date, `{{12}}` Budget/Rate, `{{13}}` Job Description, `{{14}}` Additional Notes.
6. **Delivery Status Webhook:** In Meta App → WhatsApp → Configuration → Webhook, set Callback URL to `https://<your-service>.onrender.com/api/webhooks/whatsapp`, Verify Token to your `WHATSAPP_WEBHOOK_VERIFY_TOKEN`, and subscribe to the `messages` webhook field.

---

## Running Locally (Development)

Start both the React Vite frontend (`http://localhost:5173`) and the Express backend (`http://localhost:5000`) together with a single command:

```bash
npm run dev
```

- Vite proxies all `/api/*` and `/uploads/*` requests to Express (`http://localhost:5000`).
- Open `http://localhost:5173` in your browser.

---

## Production Build & Local Production Execution

Build the React frontend into `frontend/dist` and start the single Express server serving both the React UI and `/api/*` endpoints:

```bash
npm run build
npm start
```

Open `http://localhost:5000` — both the website and REST API run from one server and one URL.

---

## Render Deployment (Single Web Service)

Deploy both frontend and backend together as **one Web Service** on Render:

1. Push your repository to GitHub/GitLab (ensure `.env` is NOT committed).
2. In the **Render Dashboard**, click **New + -> Web Service** (or use **Blueprint** with `render.yaml`).
3. Connect your repository and configure:
   - **Environment:** `Node`
   - **Build Command:** `npm install && npm run install:all && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Add all Environment Variables (`NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` set to your `https://<app>.onrender.com` URL, Cloudinary credentials, SMTP credentials, `NOTIFICATION_EMAIL=info.ironixtechnology@gmail.com`, and Meta WhatsApp Cloud API variables when using backend notification workflows).
5. Click **Create Web Service**. Once live, both the website and `/api/*` endpoints are served from `https://<your-service>.onrender.com`.

---

## Post-Deployment Testing

1. **Health Check:** Visit `https://<your-service>.onrender.com/api/health` and verify `"status": "operational"`, `"database.connected": true`, and `"notifications"` flags (`emailConfigured`, `whatsappConfigured`, `whatsappTemplateConfigured`).
2. **Submit Staffing Requirement:** The website form opens WhatsApp with the requirement prefilled for `+91 6351871271`. The visitor must press **Send** in WhatsApp; the form does not submit to the API or save data on the website.
3. API clients may submit requirements to `POST /api/requirements`; those submissions use the backend database and configured notification integrations.

---

## Troubleshooting

- **`MongoDB Connection failed` / `ECONNREFUSED`:** Verify `MONGODB_URI` is correct, credentials are URL-encoded, and Atlas Network Access permits your IP (`0.0.0.0/0` for Render).
- **Email shows `SMTP Not Configured` or `Authentication failed`:** Confirm `SMTP_HOST`, `SMTP_USER`, and `SMTP_PASS` do not contain placeholder strings. For Gmail, use an App Password rather than your account password.
- **WhatsApp fails (`131030` / `131047` / `132000`):** Ensure `+91 6351871271` is in the allowed recipient list (test mode) or opted in, your `WHATSAPP_TEMPLATE_NAME` is approved by Meta in `WHATSAPP_TEMPLATE_LANGUAGE`, and the template body parameter count matches.
- **API 404 or CORS error in production:** Ensure `frontend/dist` was built with `npm run build` (using relative `/api` paths) and `CLIENT_URL` matches your Render public HTTPS URL.
#   I r o n i x -  
 