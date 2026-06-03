import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import "../styles/EventRegister.css";

function EventRegister() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", email: "", phone: "", eventName: "", eventDate: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const res = await API.post("/events/register", form);
      setMessage(res.data.message);
      setForm({ name: "", email: "", phone: "", eventName: "", eventDate: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="er-container">
      <div className="er-card">
        <h1 className="er-title">Vigasi Events</h1>
        <h2 className="er-subtitle">Register for an Event</h2>

        {message && <div className="er-success">{message}</div>}
        {error && <div className="er-error">{error}</div>}

        <form onSubmit={handleSubmit} className="er-form">
          <div className="er-field">
            <label>Full Name *</label>
            <input name="name" value={form.name} onChange={handleChange} placeholder="Enter your name" required />
          </div>
          <div className="er-field">
            <label>Email *</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Enter your email" required />
          </div>
          <div className="er-field">
            <label>Phone</label>
            <input name="phone" value={form.phone} onChange={handleChange} placeholder="Enter your phone number" />
          </div>
          <div className="er-field">
            <label>Event Name *</label>
            <input name="eventName" value={form.eventName} onChange={handleChange} placeholder="Enter event name" required />
          </div>
          <div className="er-field">
            <label>Event Date</label>
            <input name="eventDate" type="date" value={form.eventDate} onChange={handleChange} />
          </div>
          <button type="submit" className="er-btn" disabled={loading}>
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <p className="er-login-link">
          Already registered? <span onClick={() => navigate("/login")}>Login here</span>
        </p>
      </div>
    </div>
  );
}

export default EventRegister;