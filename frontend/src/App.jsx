
import { useEffect, useState } from "react";
import {
  Activity, HeartPulse, LayoutDashboard, Plus,
  LogOut, Trash2, Edit3, Droplets, CalendarDays,
  TrendingUp, Menu, X, Lock, Mail, User, Eye, EyeOff
} from "lucide-react";
import {
  ResponsiveContainer, LineChart, Line, XAxis,
  YAxis, CartesianGrid, Tooltip
} from "recharts";
import "./App.css";

const API_URL = "http://localhost:5000";

const slots = [
  { value: "morning_fasting", label: "Morning Fasting" },
  { value: "after_breakfast", label: "After Breakfast" },
  { value: "after_lunch", label: "After Lunch" },
  { value: "after_dinner", label: "After Dinner" }
];

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("sweetyToken")
  );
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("sweetyUser")) || null;
    } catch {
      return null;
    }
  });

  const [page, setPage] = useState("login");
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [readingForm, setReadingForm] = useState({
    reading_date: new Date().toLocaleDateString("en-CA"),
    slot: "morning_fasting",
    glucose_level: ""
  });

  useEffect(() => {
    if (token && user) {
      setPage("dashboard");
      fetchReadings(token);
    }
  }, []);

  const apiRequest = async (endpoint, options = {}) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong");
    }

    return data;
  };

  const fetchReadings = async (authToken = token) => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/readings`, {
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load readings");
      }

      setReadings(data.readings || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAuthChange = (e) => {
    setAuthForm({
      ...authForm,
      [e.target.name]: e.target.value
    });
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const endpoint = page === "register"
        ? "/api/register"
        : "/api/login";

      const body = page === "register"
        ? authForm
        : {
            email: authForm.email,
            password: authForm.password
          };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      if (page === "register") {
        setSuccess("Account created! Please login.");
        setPage("login");
        setAuthForm({
          name: "",
          email: authForm.email,
          password: ""
        });
      } else {
        localStorage.setItem("sweetyToken", data.token);
        localStorage.setItem("sweetyUser", JSON.stringify(data.user));

        setToken(data.token);
        setUser(data.user);
        setPage("dashboard");
        setSuccess("Welcome to Sweety!");
        await fetchReadings(data.token);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("sweetyToken");
    localStorage.removeItem("sweetyUser");
    setToken(null);
    setUser(null);
    setReadings([]);
    setPage("login");
    setError("");
    setSuccess("");
  };

  const handleReadingChange = (e) => {
    setReadingForm({
      ...readingForm,
      [e.target.name]: e.target.value
    });
  };

  const resetReadingForm = () => {
    setEditingId(null);
    setReadingForm({
      reading_date: new Date().toLocaleDateString("en-CA"),
      slot: "morning_fasting",
      glucose_level: ""
    });
  };

  const saveReading = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      setLoading(true);

      const endpoint = editingId
        ? `/api/readings/${editingId}`
        : "/api/readings";

      const method = editingId ? "PUT" : "POST";

      const data = await apiRequest(endpoint, {
        method,
        body: JSON.stringify({
          ...readingForm,
          glucose_level: Number(readingForm.glucose_level)
        })
      });

      setSuccess(data.message);
      resetReadingForm();
      await fetchReadings();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const editReading = (reading) => {
    setEditingId(reading.id);

    setReadingForm({
      reading_date: String(reading.reading_date).slice(0, 10),
      slot: reading.slot,
      glucose_level: reading.glucose_level
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteReading = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this reading?"
    );

    if (!confirmed) return;

    try {
      setError("");
      const data = await apiRequest(`/api/readings/${id}`, {
        method: "DELETE"
      });

      setSuccess(data.message);
      await fetchReadings();
    } catch (err) {
      setError(err.message);
    }
  };

  const sortedReadings = [...readings].sort(
    (a, b) => new Date(a.reading_date) - new Date(b.reading_date)
  );

  const chartData = sortedReadings.map((reading) => ({
    date: String(reading.reading_date).slice(5, 10),
    glucose: Number(reading.glucose_level)
  }));

  const average = readings.length
    ? Math.round(
        readings.reduce(
          (sum, item) => sum + Number(item.glucose_level), 0
        ) / readings.length
      )
    : 0;

  const latestReading = [...readings].sort(
    (a, b) => new Date(b.reading_date) - new Date(a.reading_date)
  )[0];

  const getSlotLabel = (slot) =>
    slots.find((item) => item.value === slot)?.label || slot;

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC"
    });

  if (!token || !user) {
    return (
      <div className="auth-page">
        <div className="auth-decoration decoration-one"></div>
        <div className="auth-decoration decoration-two"></div>

        <div className="auth-card">
          <div className="brand-logo">
            <div className="logo-icon">
              <HeartPulse size={27} />
            </div>
            <h1>Sweety<span>.</span></h1>
          </div>

          <p className="auth-subtitle">
            Your personal blood glucose companion
          </p>

          <div className="auth-heading">
            <h2>
              {page === "register"
                ? "Create your account"
                : "Welcome back!"}
            </h2>
            <p>
              {page === "register"
                ? "Start your health tracking journey."
                : "Sign in to continue your health journey."}
            </p>
          </div>

          {error && <div className="alert error-alert">{error}</div>}
          {success && <div className="alert success-alert">{success}</div>}

          <form onSubmit={handleAuth}>
            {page === "register" && (
              <div className="input-group">
                <label>Full Name</label>
                <div className="input-wrapper">
                  <User size={18} />
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    value={authForm.name}
                    onChange={handleAuthChange}
                    required
                  />
                </div>
              </div>
            )}

            <div className="input-group">
              <label>Email Address</label>
              <div className="input-wrapper">
                <Mail size={18} />
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={authForm.email}
                  onChange={handleAuthChange}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label>Password</label>
              <div className="input-wrapper">
                <Lock size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={authForm.password}
                  onChange={handleAuthChange}
                  minLength="8"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button className="primary-button auth-button" disabled={loading}>
              {loading
                ? "Please wait..."
                : page === "register"
                  ? "Create Account"
                  : "Sign In"}
            </button>
          </form>

          <div className="auth-switch">
            {page === "register"
              ? "Already have an account?"
              : "Don't have an account?"}
            <button
              onClick={() => {
                setPage(page === "register" ? "login" : "register");
                setError("");
                setSuccess("");
              }}
            >
              {page === "register" ? "Sign In" : "Create Account"}
            </button>
          </div>

          <p className="auth-footer">
            <Lock size={13} /> Your health data is protected.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="logo-icon"><HeartPulse size={25} /></div>
          <h2>Sweety<span>.</span></h2>
          <button
            className="close-sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X />
          </button>
        </div>

        <p className="nav-label">MENU</p>

        <button className="nav-item active">
          <LayoutDashboard size={19} />
          Dashboard
        </button>

        <button
          className="nav-item"
          onClick={() => {
            document.getElementById("reading-form")?.scrollIntoView({
              behavior: "smooth"
            });
            setSidebarOpen(false);
          }}
        >
          <Plus size={19} />
          Add Reading
        </button>

        <button
          className="nav-item"
          onClick={() => {
            document.getElementById("history")?.scrollIntoView({
              behavior: "smooth"
            });
            setSidebarOpen(false);
          }}
        >
          <Activity size={19} />
          History
        </button>

        <div className="sidebar-bottom">
          <div className="profile-mini">
            <div className="avatar">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{user.name}</strong>
              <span>Personal Account</span>
            </div>
          </div>

          <button className="nav-item logout-button" onClick={logout}>
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button
            className="menu-button"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu />
          </button>

          <div>
            <h2>Dashboard</h2>
            <p>Welcome back, {user.name}!</p>
          </div>

          <div className="topbar-right">
            <div className="today-date">
              <CalendarDays size={17} />
              {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
              })}
            </div>
            <div className="avatar">{user.name?.charAt(0).toUpperCase()}</div>
          </div>
        </header>

        <div className="dashboard-content">
          {error && (
            <div className="alert error-alert">
              {error}
              <button onClick={() => setError("")}><X size={16} /></button>
            </div>
          )}

          {success && (
            <div className="alert success-alert">
              {success}
              <button onClick={() => setSuccess("")}><X size={16} /></button>
            </div>
          )}

          <section className="welcome-banner">
            <div>
              <span className="welcome-tag">YOUR HEALTH OVERVIEW</span>
              <h1>Take care of your health, {user.name}!</h1>
              <p>Keep track of your glucose readings and stay informed.</p>
            </div>
            <div className="banner-icon">
              <HeartPulse size={75} />
            </div>
          </section>

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon purple"><Droplets /></div>
              <div>
                <p>Total Readings</p>
                <h2>{readings.length}</h2>
                <span>Recorded entries</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon teal"><Activity /></div>
              <div>
                <p>Average Glucose</p>
                <h2>{average || "--"} <small>{average ? "mg/dL" : ""}</small></h2>
                <span>Based on recorded readings</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon orange"><TrendingUp /></div>
              <div>
                <p>Latest Reading</p>
                <h2>
                  {latestReading
                    ? latestReading.glucose_level
                    : "--"}
                  <small>{latestReading ? " mg/dL" : ""}</small>
                </h2>
                <span>
                  {latestReading
                    ? formatDate(latestReading.reading_date)
                    : "No readings yet"}
                </span>
              </div>
            </div>
          </section>

          <section className="content-grid">
            <div className="panel chart-panel">
              <div className="panel-heading">
                <div>
                  <h3>Glucose Overview</h3>
                  <p>Your recorded glucose history</p>
                </div>
                <span className="chart-label">mg/dL</span>
              </div>

              {chartData.length > 0 ? (
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={260}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="glucose"
                        stroke="#18a999"
                        strokeWidth={3}
                        dot={{ r: 5 }}
                        activeDot={{ r: 7 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="empty-chart">
                  <Activity size={40} />
                  <p>No glucose data available yet.</p>
                  <span>Add your first reading to view your chart.</span>
                </div>
              )}
            </div>

            <div className="panel reading-panel" id="reading-form">
              <div className="panel-heading">
                <div>
                  <h3>{editingId ? "Edit Reading" : "Add New Reading"}</h3>
                  <p>Enter your glucose measurement</p>
                </div>
                <div className="small-panel-icon"><Droplets /></div>
              </div>

              <form onSubmit={saveReading} className="reading-form">
                <div className="input-group">
                  <label>Reading Date</label>
                  <input
                    type="date"
                    name="reading_date"
                    value={readingForm.reading_date}
                    max={new Date().toLocaleDateString("en-CA")}
                    onChange={handleReadingChange}
                    required
                  />
                </div>

                <div className="input-group">
                  <label>Reading Time</label>
                  <select
                    name="slot"
                    value={readingForm.slot}
                    onChange={handleReadingChange}
                    required
                  >
                    {slots.map((slot) => (
                      <option key={slot.value} value={slot.value}>
                        {slot.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="input-group">
                  <label>Glucose Level (mg/dL)</label>
                  <input
                    type="number"
                    name="glucose_level"
                    min="40"
                    max="600"
                    placeholder="Example: 110"
                    value={readingForm.glucose_level}
                    onChange={handleReadingChange}
                    required
                  />
                </div>

                <button className="primary-button" disabled={loading}>
                  <Plus size={18} />
                  {loading
                    ? "Saving..."
                    : editingId
                      ? "Update Reading"
                      : "Save Reading"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="cancel-button"
                    onClick={resetReadingForm}
                  >
                    Cancel Edit
                  </button>
                )}
              </form>
            </div>
          </section>

          <section className="panel history-panel" id="history">
            <div className="panel-heading">
              <div>
                <h3>Reading History</h3>
                <p>All your recorded glucose measurements</p>
              </div>
              <span className="history-count">{readings.length} records</span>
            </div>

            {loading && readings.length === 0 ? (
              <p className="loading-text">Loading readings...</p>
            ) : readings.length === 0 ? (
              <div className="empty-history">
                <Droplets size={35} />
                <h3>No readings yet</h3>
                <p>Add your first glucose reading to get started.</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Time Slot</th>
                      <th>Glucose Level</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...readings]
                      .sort(
                        (a, b) =>
                          new Date(b.reading_date) -
                          new Date(a.reading_date)
                      )
                      .map((reading) => (
                        <tr key={reading.id}>
                          <td>{formatDate(reading.reading_date)}</td>
                          <td>{getSlotLabel(reading.slot)}</td>
                          <td>
                            <strong className="glucose-value">
                              {reading.glucose_level} mg/dL
                            </strong>
                          </td>
                          <td>
                            <div className="action-buttons">
                              <button
                                className="edit-button"
                                title="Edit"
                                onClick={() => editReading(reading)}
                              >
                                <Edit3 size={17} />
                              </button>
                              <button
                                className="delete-button"
                                title="Delete"
                                onClick={() => deleteReading(reading.id)}
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <footer className="dashboard-footer">
            <p>© 2026 Sweety Blood Glucose Tracker. Made with care.</p>
            <span>Stay healthy. Stay informed. ❤️</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
