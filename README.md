# 🩸 Sweety – Blood Glucose Tracker

A full-stack web application designed to help users record, manage, and monitor their blood glucose levels with a simple and user-friendly dashboard.

## 🚀 Features

- User Registration and Login
- Secure Password Hashing using bcrypt
- JWT-Based Authentication
- Add Blood Glucose Readings
- View Reading History
- Edit and Delete Readings
- Dashboard with Glucose Statistics
- Glucose Trend Visualization
- Input Validation
- User-Specific Reading Management
- Responsive Design for Mobile and Desktop

## 🛠️ Tech Stack

**Frontend**
- React.js
- Vite
- CSS
- Recharts
- Lucide React

**Backend**
- Node.js
- Express.js
- REST API
- JWT Authentication
- bcrypt

**Database**
- PostgreSQL

**Tools**
- Visual Studio Code
- Git
- GitHub
- Postman / PowerShell

## 📂 Project Structure

```text
Sweety/
├── backend/
│   ├── tests/
│   │   └── server.test.js
│   ├── db.js
│   ├── server.js
│   ├── seed.js
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── screenshots/
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Gowtham-B-beeb/Sweety.git
cd Sweety
```

### 2. Database Setup

Install PostgreSQL and create the database:

```sql
CREATE DATABASE sweety_db;
```

Connect to `sweety_db` and create the tables:

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE readings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    reading_date DATE NOT NULL CHECK (reading_date <= CURRENT_DATE),
    slot VARCHAR(30) NOT NULL CHECK (
        slot IN (
            'morning_fasting',
            'after_breakfast',
            'after_lunch',
            'after_dinner'
        )
    ),
    glucose_level INTEGER NOT NULL CHECK (
        glucose_level BETWEEN 40 AND 600
    ),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, reading_date, slot)
);
```

### 3. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using `.env.example` as a reference.

Configure your PostgreSQL credentials and JWT secret.

Example:

```env
PORT=5000
DB_USER=postgres
DB_HOST=localhost
DB_NAME=sweety_db
DB_PASSWORD=your_postgresql_password
DB_PORT=5432
JWT_SECRET=your_secret_key
```

### 4. Seed Demo Data

Run the following command from the backend folder:

```bash
npm run seed
```

This creates a demo user and sample glucose readings.

### 5. Start Backend Server

```bash
npm run dev
```

Backend runs at:

http://localhost:5000

### 6. Start Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the application:

http://localhost:5173

## 🧪 Testing

The backend uses Node.js built-in test runner and Supertest for automated API testing.

Run backend tests:

```bash
cd backend
npm test
```

The automated test suite covers:

- Authentication and protected routes
- Creating glucose readings
- Duplicate reading validation
- Invalid glucose value validation
- Fetching all readings
- Fetching a single reading
- Updating readings
- Deleting readings

**Latest test result:** 8 tests passed, 0 failed.

Tests use a temporary test account and clean up its database records after execution.

### Frontend Checks

Run lint:

```bash
cd frontend
npm run lint
```

Build the frontend:

```bash
npm run build
```

## 🔐 Security

- Passwords are hashed using bcrypt.
- JWT tokens protect private API endpoints.
- Users can access only their own glucose readings.
- Environment variables are used for sensitive configuration.
- Input validation helps prevent invalid readings.

## 🗄️ Database

PostgreSQL stores user accounts and blood glucose readings.

Each reading includes:
- Reading date
- Reading time slot
- Glucose level
- User reference

## 📸 Screenshots

Add application screenshots in the `screenshots/` folder.

Suggested screenshots:
- Login page
- Dashboard
- Add Reading form
- Reading History
- Glucose Trend Chart

## 📝 Assumptions

- Each user manages their own glucose readings.
- A user can enter one reading per time slot per day.
- Glucose readings must be between 40 and 600 mg/dL.
- The application uses four daily reading slots.
- The application is intended for tracking and record management, not medical diagnosis.

## 🔮 Future Improvements

- Export glucose reports as PDF.
- Add email notifications and reminders.
- Improve dashboard analytics.
- Add password reset functionality.
- Deploy the application to a cloud platform.

## 👨‍💻 Developer

**B. Sounder**

- GitHub: https://github.com/Gowtham-B-beeb
- Portfolio: https://bsounder.vercel.app/

---

⭐ If you find this project interesting, feel free to explore the repository!
