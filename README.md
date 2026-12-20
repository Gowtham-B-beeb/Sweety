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
│   ├── db.js
│   ├── server.js
│   ├── package.json
│   └── ...
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Gowtham-B-beeb/Sweety.git
cd Sweety
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
DB_USER=postgres
DB_HOST=localhost
DB_NAME=sweety_db
DB_PASSWORD=your_postgresql_password
DB_PORT=5432
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the application:

http://localhost:5173

## 🔐 Security

- Passwords are hashed using bcrypt.
- JWT tokens protect private API endpoints.
- Users can access only their own glucose readings.
- Environment variables are used for sensitive configuration.

## 🗄️ Database

PostgreSQL stores user accounts and blood glucose readings.

Each reading includes:
- Reading date
- Reading time slot
- Glucose level
- User reference

## 👨‍💻 Developer

**B. Sounder**

- GitHub: https://github.com/Gowtham-B-beeb
- Portfolio: https://bsounder.vercel.app/

---

⭐ If you find this project interesting, feel free to explore the repository!
