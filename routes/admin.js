/**
 * routes/admin.js — Admin authentication and donor management API.
 *
 * Public endpoints:
 *   POST /admin/api/login    — validate admin credentials, issue AdminToken cookie
 *   POST /admin/api/logout   — clear AdminToken cookie
 *
 * Protected endpoints (require valid AdminToken cookie):
 *   GET    /admin/api/donors              — list all donors (passwords stripped)
 *   POST   /admin/api/donors              — create a new donor
 *   PUT    /admin/api/donors/:username    — update donor fields by username
 *   DELETE /admin/api/donors/:username    — delete donor by username
 *
 * Admin credentials are set via ADMIN_USERNAME and ADMIN_PASSWORD env vars.
 * The AdminToken JWT payload contains { role: 'admin' }.
 *
 * Note: The Certificates collection uses 'username' as the natural key —
 * migrated records do not have a numeric 'pk' field.
 */

import express from 'express';
import jwt from 'jsonwebtoken';
import { readAll, insertOne, getCollection } from '../db.js';

const router = express.Router();

const JWT_SECRET     = process.env.JWT_SECRET     || 'KeshavSoft';
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'pass123';
const COOKIE_MAX_AGE = 4 * 60 * 60 * 1000; // 4 hours

// ─── Middleware ────────────────────────────────────────────────────────────────

function requireAdmin(req, res, next) {
    const token = req.cookies?.AdminToken;
    if (!token) return res.status(401).json({ error: 'Not authenticated.' });

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        if (decoded?.role !== 'admin') throw new Error('Not admin');
        req.admin = decoded;
        next();
    } catch {
        res.status(401).json({ error: 'Invalid or expired session.' });
    }
}

// ─── Auth routes ──────────────────────────────────────────────────────────────

router.post('/api/login', (req, res) => {
    const { username, password } = req.body || {};

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required.' });
    }

    if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const token = jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '4h' });
    res.cookie('AdminToken', token, { maxAge: COOKIE_MAX_AGE, httpOnly: true });
    res.json({ ok: true });
});

router.post('/api/logout', (_req, res) => {
    res.clearCookie('AdminToken');
    res.json({ ok: true });
});

// ─── Donor CRUD (protected) ───────────────────────────────────────────────────

// GET /admin/api/donors — list all donors, passwords stripped
router.get('/api/donors', requireAdmin, async (_req, res) => {
    const result = await readAll('Certificates');
    if (!result.KTF) {
        return res.status(500).json({ error: 'Unable to reach database.' });
    }

    const donors = result.JsonData;
    res.json(donors);
});

// POST /admin/api/donors — create a new donor
router.post('/api/donors', requireAdmin, async (req, res) => {
    const { name, username, password, plantNo, date, lat, lng } = req.body || {};

    if (!name || !username || !password) {
        return res.status(400).json({ error: 'name, username, and password are required.' });
    }

    const result = await insertOne('Certificates', { name, username, password, plantNo, date, lat, lng });
    if (!result.KTF) {
        return res.status(500).json({ error: 'Failed to create donor.' });
    }
    res.status(201).json({ ok: true });
});

// PUT /admin/api/donors/:username — update a donor by username
router.put('/api/donors/:username', requireAdmin, async (req, res) => {
    const targetUsername = req.params.username;
    const { name, username, password, plantNo, date, lat, lng } = req.body || {};

    const updates = {};
    if (name     !== undefined) updates.name     = name;
    if (username !== undefined) updates.username = username;
    if (password !== undefined) updates.password = password;
    if (plantNo  !== undefined) updates.plantNo  = plantNo;
    if (date     !== undefined) updates.date     = date;
    if (lat      !== undefined) updates.lat      = lat;
    if (lng      !== undefined) updates.lng      = lng;

    if (Object.keys(updates).length === 0) {
        return res.status(400).json({ error: 'No fields provided to update.' });
    }

    try {
        const col = await getCollection('Certificates');
        const result = await col.findOneAndUpdate(
            { username: targetUsername },
            { $set: updates },
            { returnDocument: 'after' }
        );
        if (!result) return res.status(404).json({ error: 'Donor not found.' });
        res.json({ ok: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /admin/api/donors/:username — delete a donor by username
router.delete('/api/donors/:username', requireAdmin, async (req, res) => {
    const targetUsername = req.params.username;

    try {
        const col = await getCollection('Certificates');
        const result = await col.deleteOne({ username: targetUsername });
        if (result.deletedCount === 0) return res.status(404).json({ error: 'Donor not found.' });
        res.json({ ok: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export { router };
