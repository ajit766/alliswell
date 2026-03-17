/**
 * routes/auth.js — Donor authentication endpoint.
 *
 * POST /auth/donor/login
 *   Body:    { username: string, password: string }
 *   Success: returns the donor's own certificate data (200)
 *   Failure: 400 (missing fields) | 401 (wrong credentials) | 500 (DB error)
 *
 * This replaces the previous insecure pattern where the login page fetched
 * ALL user records — including every password — to the browser and matched
 * client-side. Now credentials are validated server-side and only the
 * requesting donor's own (password-free) data is returned.
 */

import express from 'express';
import { readAll } from '../db.js';

const router = express.Router();

router.post('/donor/login', async (req, res) => {
    const { username, password } = req.body || {};

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required.' });
    }

    const result = await readAll('Certificates');
    if (!result.KTF) {
        return res.status(500).json({ error: 'Unable to reach database. Please try again.' });
    }

    const user = result.JsonData.find(
        u => u.username?.toLowerCase() === username.toLowerCase() && u.password === password
    );

    if (!user) {
        return res.status(401).json({ error: 'Invalid username or password.' });
    }

    // Return only certificate fields — never expose the password
    res.status(200).json({
        username: user.username,
        name:     user.name,
        date:     user.date,
        plantNo:  user.plantNo,
        lat:      user.lat,
        lng:      user.lng,
    });
});

export { router };
