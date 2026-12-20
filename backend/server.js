
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// ==================================
// TEST API
// ==================================

app.get("/", (req, res) => {
    res.send("Welcome to Sweety Blood Glucose Tracker!");
});

// ==================================
// USER REGISTER API
// ==================================

app.post("/api/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO users (name, email, password_hash)
             VALUES ($1, $2, $3)
             RETURNING id, name, email`,
            [name.trim(), email.trim().toLowerCase(), hashedPassword]
        );

        res.status(201).json({
            message: "Registration successful!",
            user: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        console.error("Registration error:", error);

        res.status(500).json({
            message: "Server error during registration"
        });
    }
});

// ==================================
// USER LOGIN API
// ==================================

app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const result = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [email.trim().toLowerCase()]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const user = result.rows[0];

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { userId: user.id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Login successful!",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            message: "Server error during login"
        });
    }
});

// ==================================
// JWT AUTHENTICATION MIDDLEWARE
// ==================================

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Access denied. Token required."
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(403).json({
                message: "Invalid or expired token"
            });
        }

        req.userId = decoded.userId;
        next();
    });
};

// ==================================
// DATE VALIDATION HELPER
// ==================================

const isValidReadingDate = (date) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const parsedDate = new Date(`${date}T00:00:00Z`);

    if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== date
    ) {
        return false;
    }

    const today = new Date().toLocaleDateString("en-CA", {
        timeZone: "Asia/Kolkata"
    });

    return date <= today;
};

const validSlots = [
    "morning_fasting",
    "after_breakfast",
    "after_lunch",
    "after_dinner"
];

const validateReading = (reading_date, slot, glucose_level) => {
    if (!reading_date || !slot || glucose_level === undefined) {
        return "Date, slot and glucose level are required";
    }

    if (!isValidReadingDate(reading_date)) {
        return "Invalid or future reading date. Use YYYY-MM-DD";
    }

    if (!validSlots.includes(slot)) {
        return "Invalid reading slot";
    }

    if (
        glucose_level === null ||
        glucose_level === "" ||
        !Number.isInteger(Number(glucose_level)) ||
        Number(glucose_level) < 40 ||
        Number(glucose_level) > 600
    ) {
        return "Glucose level must be between 40 and 600";
    }

    return null;
};

// ==================================
// ADD GLUCOSE READING API
// ==================================

app.post("/api/readings", authenticateToken, async (req, res) => {
    try {
        const { reading_date, slot, glucose_level } = req.body;

        const validationError = validateReading(
            reading_date,
            slot,
            glucose_level
        );

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const result = await pool.query(
            `INSERT INTO readings
             (user_id, reading_date, slot, glucose_level)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [
                req.userId,
                reading_date,
                slot,
                Number(glucose_level)
            ]
        );

        res.status(201).json({
            message: "Glucose reading added successfully!",
            reading: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Reading already exists for this date and slot"
            });
        }

        console.error("Add reading error:", error);

        res.status(500).json({
            message: "Failed to add glucose reading"
        });
    }
});

// ==================================
// GET ALL GLUCOSE READINGS API
// ==================================

app.get("/api/readings", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM readings
             WHERE user_id = $1
             ORDER BY reading_date DESC, created_at DESC`,
            [req.userId]
        );

        res.json({
            message: "Readings fetched successfully!",
            readings: result.rows
        });

    } catch (error) {
        console.error("Get readings error:", error);

        res.status(500).json({
            message: "Failed to fetch readings"
        });
    }
});

// ==================================
// GET SINGLE GLUCOSE READING API
// ==================================

app.get("/api/readings/:id", authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                message: "Invalid reading ID"
            });
        }

        const result = await pool.query(
            `SELECT * FROM readings
             WHERE id = $1 AND user_id = $2`,
            [id, req.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        res.json({
            message: "Reading fetched successfully!",
            reading: result.rows[0]
        });

    } catch (error) {
        console.error("Get single reading error:", error);

        res.status(500).json({
            message: "Failed to fetch reading"
        });
    }
});

// ==================================
// UPDATE GLUCOSE READING API
// ==================================

app.put("/api/readings/:id", authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { reading_date, slot, glucose_level } = req.body;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                message: "Invalid reading ID"
            });
        }

        const validationError = validateReading(
            reading_date,
            slot,
            glucose_level
        );

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const result = await pool.query(
            `UPDATE readings
             SET reading_date = $1,
                 slot = $2,
                 glucose_level = $3
             WHERE id = $4 AND user_id = $5
             RETURNING *`,
            [
                reading_date,
                slot,
                Number(glucose_level),
                id,
                req.userId
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        res.json({
            message: "Glucose reading updated successfully!",
            reading: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Reading already exists for this date and slot"
            });
        }

        console.error("Update reading error:", error);

        res.status(500).json({
            message: "Failed to update reading"
        });
    }
});

// ==================================
// DELETE GLUCOSE READING API
// ==================================

app.delete("/api/readings/:id", authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                message: "Invalid reading ID"
            });
        }

        const result = await pool.query(
            `DELETE FROM readings
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [id, req.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        res.json({
            message: "Glucose reading deleted successfully!"
        });

    } catch (error) {
        console.error("Delete reading error:", error);

        res.status(500).json({
            message: "Failed to delete reading"
        });
    }
});

// ==================================
// START SERVER
// ==================================

// ==================================
// START SERVER
// ==================================

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

// Export app for automated testing
module.exports = app;
