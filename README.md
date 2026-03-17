# All is Well Foundation — TreeTag

Web application for the **All is Well Foundation** NGO. Donors who adopt a tree can log in and view their personalised geo-tagging certificate. Admins can manage donor records through a protected dashboard.

**Live site:** [your-domain.com]

---

## Table of Contents

1. [What the app does](#what-the-app-does)
2. [Tech stack](#tech-stack)
3. [Project structure](#project-structure)
4. [Architecture](#architecture)
5. [API reference](#api-reference)
6. [Frontend pages](#frontend-pages)
7. [Database](#database)
8. [Local development](#local-development)
9. [Deployment (Vercel)](#deployment-vercel)
10. [Environment variables](#environment-variables)
11. [Seeding the database](#seeding-the-database)

---

## What the app does

There are three user-facing features:

| Feature | URL | Who uses it |
|---|---|---|
| Landing page | `/` | Public |
| Donor certificate | `/Certificate/Menu/index.html` | Donors |
| Admin dashboard | `/admin/index.html` | Admin only |

**Donor flow:** A donor visits the Certificates page, logs in with their username and password (set by the admin), and sees their personalised geo-tagging certificate with their name, plant number, adoption date, and an embedded Google Map showing their tree's GPS location.

**Admin flow:** The admin logs in at `/admin`, and can add new donors, edit existing donor details (name, username, password, plant number, date, GPS coordinates), or delete donors.

---

## Tech stack

| Layer | Technology |
|---|---|
| Runtime | Node.js (ES modules — `"type": "module"`) |
| Framework | Express 5 |
| Database | MongoDB Atlas |
| Auth | JWT via `jsonwebtoken`, stored as `httpOnly` cookies |
| Frontend | Plain HTML + Bootstrap 5 |
| Hosting | Vercel (serverless) |

---

## Project structure

```
TreeTag/
├── app.js                        # Express entry point — mounts all routes
├── db.js                         # MongoDB abstraction layer (all DB calls)
├── seed.js                       # One-time script to load Data/ into MongoDB
├── api/
│   └── index.js                  # Thin Vercel serverless wrapper (just exports app)
├── routes/
│   ├── auth.js                   # POST /auth/donor/login
│   ├── admin.js                  # Admin login/logout + donor CRUD
│   ├── donorsFull.js             # V14 router factory (GPS Tag feature)
│   ├── shared/
│   │   └── tableControllers.js   # Handler factory for any MongoDB collection
│   └── config/
│       ├── certificates.json     # Certificates collection schema
│       ├── donors.json           # Donors collection schema
│       ├── gpsTable.json         # GpsTable collection schema
│       └── gpsCertificateData.json
├── Public/                       # Static files served by Express
│   ├── index.html                # Landing page
│   ├── admin/
│   │   ├── index.html            # Admin login page
│   │   └── dashboard.html        # Admin donor management dashboard
│   ├── Certificate/
│   │   └── Menu/
│   │       ├── index.html        # Donor login page
│   │       ├── certificate.html  # Donor certificate view
│   │       └── styles.css
│   ├── Gps/
│   │   └── V5/                   # GPS tree tagging feature
│   ├── donate/
│   │   └── V3/                   # Donate page
│   ├── DroneVideo/
│   │   └── small.mp4
│   └── assets/                   # Images, CSS, JS vendor libraries
├── Schemas/                      # MongoDB collection schemas (reference)
├── Data/                         # Gitignored — place seed JSON files here
├── .env.example                  # Documents all required env vars
├── vercel.json                   # Vercel routing config
└── package.json
```

---

## Architecture

### Request flow

```
Browser
  │
  ├── Static files (HTML/CSS/JS/images)
  │     └── Express static middleware → Public/
  │
  └── API calls
        └── app.js (Express)
              ├── /auth/*    → routes/auth.js
              ├── /admin/*   → routes/admin.js
              └── /V14/*     → routes/donorsFull.js
                                    └── routes/shared/tableControllers.js
                                                └── db.js → MongoDB Atlas
```

### Serverless on Vercel

`vercel.json` routes all requests to `api/index.js`, which simply re-exports the Express app. This makes the entire Express app run as a single Vercel serverless function. The MongoDB connection is cached across invocations so it isn't re-established on every request.

```js
// api/index.js
import app from '../app.js';
export default app;
```

### KTF convention

Every function in `db.js` returns a `{ KTF: true/false }` object:

```js
// Success
{ KTF: true, JsonData: [...] }
{ KTF: true, SuccessText: 'Inserted pk 5 ...' }

// Failure
{ KTF: false, KReason: 'No Data Found with Pk:99' }
```

All route handlers check `result.KTF` before sending a response. This keeps error handling consistent across the entire codebase.

### tableControllers factory

`routes/shared/tableControllers.js` exports a single factory function:

```js
const h = createHandlers('Certificates', certificatesConfig);
router.get('/Read/AsIs', h.readAll);
router.post('/Insert/AsIs', h.insertAsIs);
// etc.
```

This means adding a new MongoDB collection to the API requires only:
1. A new config JSON in `routes/config/`
2. A new router file that calls `createHandlers` and mounts the routes

No duplicated handler code anywhere.

### Admin authentication

The admin panel uses a JWT cookie called `AdminToken`:

```
POST /admin/api/login
  → validates ADMIN_USERNAME + ADMIN_PASSWORD from env vars
  → signs JWT with { role: 'admin' } using ADMIN_PASSWORD as the secret
  → sets AdminToken cookie (httpOnly, 4h expiry)

All /admin/api/* routes (except login/logout)
  → requireAdmin middleware verifies AdminToken
  → rejects with 401 if missing or invalid
```

### Donor authentication

Donor login is handled server-side — passwords are never sent to the browser:

```
POST /auth/donor/login  { username, password }
  → looks up user in Certificates collection
  → compares credentials server-side
  → returns ONLY { username, name, date, plantNo, lat, lng } — no password
  → client stores this in sessionStorage as "donorData"
```

The certificate page reads `donorData` directly from `sessionStorage` — no second API call needed.

---

## API reference

### Donor auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/donor/login` | None | Validate donor credentials, return certificate data |

**Request body:** `{ username, password }`
**Response:** `{ username, name, date, plantNo, lat, lng }`

---

### Admin auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/admin/api/login` | None | Admin login, sets AdminToken cookie |
| POST | `/admin/api/logout` | None | Clears AdminToken cookie |

---

### Admin donor CRUD

All endpoints require a valid `AdminToken` cookie.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/api/donors` | List all donors (passwords included) |
| POST | `/admin/api/donors` | Create a new donor |
| PUT | `/admin/api/donors/:pk` | Update donor fields by pk |
| DELETE | `/admin/api/donors/:pk` | Delete donor by pk |

**POST/PUT body fields:** `name`, `username`, `password`, `plantNo`, `date`, `lat`, `lng`
Required on create: `name`, `username`, `password`

---

### GPS Table (V14)

Used by the GPS Tag feature at `/Gps/V5`. Full CRUD on `Donors` and `GpsTable` collections. No authentication required.

```
/V14/GpsTable/Insert/AsIs     ← used by GPS Tag frontend
/V14/GpsTable/Read/AsIs
/V14/Donors/Read/AsIs
... (full operation set — see routes/donorsFull.js for all routes)
```

---

## Frontend pages

### Landing page — `Public/index.html`
The main NGO website. Static content — about, services, portfolio, team, contact. Built on a Bootstrap 5 template. Navigation links to the Certificates login and Donate pages.

### Donor login — `Public/Certificate/Menu/index.html`
Login form for donors. On submit, calls `POST /auth/donor/login`. On success, stores the returned donor object in `sessionStorage` as `donorData` and redirects to `certificate.html`.

### Certificate view — `Public/Certificate/Menu/certificate.html`
Reads `donorData` from `sessionStorage`. If not present, shows "Unauthorized Access". Renders the certificate with the donor's name, plant number, date, and an embedded Google Map iframe at their tree's GPS coordinates. If `sessionStorage` is cleared (e.g. browser closed), the donor must log in again.

### Admin login — `Public/admin/index.html`
Simple login form. Calls `POST /admin/api/login`. On success redirects to `dashboard.html`. The session is maintained by the `AdminToken` `httpOnly` cookie (4-hour expiry).

### Admin dashboard — `Public/admin/dashboard.html`
Protected page — first API call checks auth and redirects to login if the cookie is missing or expired. Shows a table of all donors with their credentials. Supports:
- **Add** — modal form, all fields, password required
- **Edit** — pre-populated modal, password field blank (leave blank to keep existing)
- **Delete** — confirmation modal before deletion

---

## Database

**Provider:** MongoDB Atlas (connection string in `MONGODB_URI` env var)

### Collections

| Collection | Purpose | Key fields |
|---|---|---|
| `Certificates` | Donor records | `pk`, `username`, `password`, `name`, `date`, `plantNo`, `lat`, `lng` |
| `GpsTable` | GPS tree location records | `pk`, `DateTime`, `TreeName`, `Latitude`, `Longitude`, `UserName` |
| `Donors` | Basic donor info | `pk`, `DonorName`, `DonorMobile` |
| `GpsCertificatedata` | GPS certificate data | various |
| `counters` | Auto-increment pk tracking | `_id` (collection name), `seq` (current max pk) |

### Auto-increment pk

MongoDB uses `_id` (ObjectId) by default, but this app uses a custom numeric `pk` field. The `counters` collection tracks the current max `pk` per collection. `db.js` increments it atomically before each insert using `findOneAndUpdate` with `$inc`.

---

## Local development

**Prerequisites:** Node.js 18+, a MongoDB Atlas cluster

1. Clone the repo and install dependencies:
   ```bash
   npm install
   ```

2. Create `.env.local` from the example:
   ```bash
   cp .env.example .env.local
   ```
   Fill in `MONGODB_URI`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`.

3. (First time only) Seed the database:
   ```bash
   node seed.js
   ```
   Place your data JSON files in `Data/` before running (see [Seeding](#seeding-the-database)). The `Data/` folder is gitignored.

4. Start the server:
   ```bash
   node app.js
   # or
   npm start
   ```

5. Open http://localhost:5015

---

## Deployment (Vercel)

The app deploys automatically when you push to `main`.

`vercel.json` routes all traffic through `api/index.js` which wraps the Express app as a serverless function:

```json
{
  "builds": [{ "src": "api/index.js", "use": "@vercel/node" }],
  "routes": [{ "src": "/(.*)", "dest": "api/index.js" }]
}
```

**Required environment variables on Vercel** (Settings → Environment Variables):

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `ADMIN_USERNAME` | Admin panel username |
| `ADMIN_PASSWORD` | Admin panel password (also used as JWT signing secret) |

---

## Environment variables

See `.env.example` for the full list. For local development, copy it to `.env.local`:

```env
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/<db>
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-strong-password
PORT=5015   # optional, defaults to 5015
```

`.env.local` is gitignored — never commit it.

---

## Seeding the database

`seed.js` loads JSON files from the `Data/` directory into MongoDB. It drops and recreates each collection on every run, so it is safe to re-run if needed.

```bash
node seed.js
```

**To seed the Certificates collection:**
1. Create `Data/Certificates.json` — array of donor objects:
   ```json
   [
     {
       "pk": 1,
       "username": "johndoe",
       "password": "john123",
       "name": "JOHN DOE",
       "date": "2024-01-15",
       "plantNo": "A1",
       "lat": 17.0103,
       "lng": 82.2888
     }
   ]
   ```
2. Run `node seed.js`
3. Delete `Data/Certificates.json` immediately after — it contains passwords

The `Data/` folder is gitignored so these files can never be accidentally committed.
