
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");

const app = require("../server");
const pool = require("../db");

let token;
let userId;
let readingId;

const testEmail = `sweety-test-${Date.now()}@example.com`;
const testPassword = "TestPassword@123";

const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
}).format(new Date());

before(async () => {
    // Register a temporary test user
    const registerResponse = await request(app)
        .post("/api/register")
        .send({
            name: "Sweety Test User",
            email: testEmail,
            password: testPassword,
        });

    assert.equal(registerResponse.status, 201);

    userId =
        registerResponse.body.user?.id ||
        registerResponse.body.id;

    // Login
    const loginResponse = await request(app)
        .post("/api/login")
        .send({
            email: testEmail,
            password: testPassword,
        });

    assert.equal(loginResponse.status, 200);

    token = loginResponse.body.token;
    assert.ok(token, "Login should return a JWT token");
});

after(async () => {
    // Clean up only this test user's data
    if (userId) {
        await pool.query(
            "DELETE FROM readings WHERE user_id = $1",
            [userId]
        );

        await pool.query(
            "DELETE FROM users WHERE id = $1",
            [userId]
        );
    }

    await pool.end();
});

test("Protected route should reject requests without token", async () => {
    const response = await request(app).get("/api/readings");

    assert.equal(response.status, 401);
});

test("Should create a glucose reading", async () => {
    const response = await request(app)
        .post("/api/readings")
        .set("Authorization", `Bearer ${token}`)
        .send({
            reading_date: today,
            slot: "morning_fasting",
            glucose_level: 110,
        });

    assert.equal(response.status, 201);

    const reading = response.body.reading || response.body;
    readingId = reading.id;

    assert.ok(readingId, "Created reading should have an ID");
    assert.equal(Number(reading.glucose_level), 110);
});

test("Should reject duplicate reading for the same date and slot", async () => {
    const response = await request(app)
        .post("/api/readings")
        .set("Authorization", `Bearer ${token}`)
        .send({
            reading_date: today,
            slot: "morning_fasting",
            glucose_level: 120,
        });

    assert.equal(response.status, 409);
});

test("Should reject invalid glucose values", async () => {
    const response = await request(app)
        .post("/api/readings")
        .set("Authorization", `Bearer ${token}`)
        .send({
            reading_date: today,
            slot: "after_breakfast",
            glucose_level: 700,
        });

    assert.equal(response.status, 400);
});

test("Should fetch the user's readings", async () => {
    const response = await request(app)
        .get("/api/readings")
        .set("Authorization", `Bearer ${token}`);

    assert.equal(response.status, 200);

    const readings = response.body.readings || response.body;
    assert.ok(Array.isArray(readings));
    assert.ok(readings.some((item) => item.id === readingId));
});

test("Should fetch a single reading", async () => {
    const response = await request(app)
        .get(`/api/readings/${readingId}`)
        .set("Authorization", `Bearer ${token}`);

    assert.equal(response.status, 200);
});

test("Should update a reading", async () => {
    const response = await request(app)
        .put(`/api/readings/${readingId}`)
        .set("Authorization", `Bearer ${token}`)
        .send({
            reading_date: today,
            slot: "after_breakfast",
            glucose_level: 115,
        });

    assert.equal(response.status, 200);
});

test("Should delete a reading", async () => {
    const response = await request(app)
        .delete(`/api/readings/${readingId}`)
        .set("Authorization", `Bearer ${token}`);

    assert.equal(response.status, 200);
});

