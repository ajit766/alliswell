// ─── Imports ──────────────────────────────────────────────────────────────────
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';

// API route factories (each returns a fresh Express router)
import { createRouter as createDonorsFullRouter } from './routes/donorsFull.js';

// Donor auth + admin panel
import { router as authRouter }  from './routes/auth.js';
import { router as adminRouter } from './routes/admin.js';

// ─── App Setup ────────────────────────────────────────────────────────────────
const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

const app  = express();
const port = normalizePort(process.env.PORT || 5015);

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'Public')));

// ─── Routes ───────────────────────────────────────────────────────────────────

// Donor auth — POST /auth/donor/login (server-side credential check, no passwords to browser)
app.use('/auth', authRouter);

// Admin panel — login/logout + protected donor CRUD at /admin/api/*
//               Static HTML served from Public/admin/ by express.static above
app.use('/admin', adminRouter);

// V14 — GpsTable CRUD (used by GPS Tag feature)
app.use('/V14', createDonorsFullRouter());

// ─── Server ───────────────────────────────────────────────────────────────────
app.listen(port, () => {
    console.log(`TreeTag API listening on port ${port}`);
    console.log(`Local: http://localhost:${port}`);
});

/**
 * Normalises a port value from an environment variable.
 * Accepts a numeric string or a named pipe string.
 * Returns false if the value is invalid.
 */
function normalizePort(val) {
    const port = parseInt(val, 10);
    if (isNaN(port)) return val;   // named pipe
    if (port >= 0)   return port;  // valid number
    return false;
}

export default app;
