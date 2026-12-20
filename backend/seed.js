
const pool = require("./db");
const bcrypt = require("bcrypt");

async function seedDatabase() {
    try {
        // Demo account credentials
        const name = "Sweety Demo User";
        const email = "demo@sweety.com";
        const password = "SweetyDemo@123";

        // Hash demo password
        const passwordHash = await bcrypt.hash(password, 10);

        // Create demo user if it does not exist
        const userResult = await pool.query(
            `INSERT INTO users (name, email, password_hash)
             VALUES ($1, $2, $3)
             ON CONFLICT (email)
             DO UPDATE SET name = EXCLUDED.name
             RETURNING id`,
            [name, email, passwordHash]
        );

        const userId = userResult.rows[0].id;

        console.log("Demo user ready!");

        // Sample glucose readings
        const readings = [
            { daysAgo: 3, slot: "morning_fasting", glucose: 105 },
            { daysAgo: 3, slot: "after_breakfast", glucose: 145 },
            { daysAgo: 2, slot: "morning_fasting", glucose: 110 },
            { daysAgo: 2, slot: "after_lunch", glucose: 155 },
            { daysAgo: 1, slot: "morning_fasting", glucose: 98 },
            { daysAgo: 1, slot: "after_dinner", glucose: 140 },
            { daysAgo: 0, slot: "morning_fasting", glucose: 102 }
        ];

        for (const reading of readings) {
            await pool.query(
                `INSERT INTO readings
                    (user_id, reading_date, slot, glucose_level)
                 VALUES
                    ($1, CURRENT_DATE - $2::integer, $3, $4)
                 ON CONFLICT (user_id, reading_date, slot)
                 DO NOTHING`,
                [
                    userId,
                    reading.daysAgo,
                    reading.slot,
                    reading.glucose
                ]
            );
        }

        console.log("Sample readings inserted successfully!");
        console.log("-----------------------------------");
        console.log("Demo Email:", email);
        console.log("Demo Password:", password);
        console.log("-----------------------------------");

    } catch (error) {
        console.error("Seed failed:", error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

seedDatabase();
