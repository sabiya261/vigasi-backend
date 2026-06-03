import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import "../styles/UserDashboard.css";

function UserDashboard() {
  const navigate = useNavigate();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwMessage, setPwMessage] = useState("");
  const [pwError, setPwError] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const email = localStorage.getItem("userEmail");

  useEffect(() => {
    if (!email) { navigate("/login"); return; }
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      const res = await API.post("/auth/verify-otp", {});
    } catch {
      // fetch using token — get registrations via dashboard
    }
    try {
      // We get registrations from login response, stored in localStorage
      const stored = localStorage.getItem("registrations");
      if (stored) {
        setRegistrations(JSON.parse(stored));
      }
    } catch {
      setError("Failed to load registrations.");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwError(""); setPwMessage("");
    if (newPassword !== confirmPassword) {
      setPwError("Passwords do not match."); return;
    }
    if (newPassword.length < 6) {
      setPwError("Password must be at least 6 characters."); return;
    }
    setPwLoading(true);
    try {
      const res = await API.post("/auth/change-password", { email, newPassword });
      setPwMessage(res.data.message);
      setNewPassword(""); setConfirmPassword("");
      setTimeout(() => setShowChangePassword(false), 2000);
    } catch (err) {
      setPwError(err.response?.data?.message || "Failed to change password.");
    } finally { setPwLoading(false); }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="ud-container">
      <div className="ud-header">
        <h1 className="ud-title">Vigasi Events</h1>
        <div className="ud-header-actions">
          <button className="ud-btn-outline" onClick={() => setShowChangePassword(!showChangePassword)}>
            Change Password
          </button>
          <button className="ud-btn-danger" onClick={handleLogout}>Logout</button>
        </div>
      </div>

      <div className="ud-welcome">
        <p>Welcome, <strong>{email}</strong></p>
      </div>

      {showChangePassword && (
        <div className="ud-pw-card">
          <h3>Change Password</h3>
          {pwMessage && <div className="ud-success">{pwMessage}</div>}
          {pwError && <div className="ud-error">{pwError}</div>}
          <form onSubmit={handleChangePassword} className="ud-pw-form">
            <div className="ud-field">
              <label>New Password</label>
              <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Min 6 characters" required />
            </div>
            <div className="ud-field">
              <label>Confirm Password</label>
              <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Repeat new password" required />
            </div>
            <button type="submit" className="ud-btn" disabled={pwLoading}>
              {pwLoading ? "Saving..." : "Save Password"}
            </button>
          </form>
        </div>
      )}

      <div className="ud-section">
        <h2 className="ud-section-title">My Registrations</h2>
        {loading ? (
          <p className="ud-loading">Loading...</p>
        ) : error ? (
          <p className="ud-error">{error}</p>
        ) : registrations.length === 0 ? (
          <div className="ud-empty">
            <p>No registrations found.</p>
            <button className="ud-btn" onClick={() => navigate("/")}>Register for an Event</button>
          </div>
        ) : (
          <div className="ud-cards">
            {registrations.map((reg) => (
              <div key={reg._id} className="ud-reg-card">
                <div className="ud-reg-header">
                  <h3>{reg.eventName}</h3>
                  <span className="ud-badge">Registered</span>
                </div>
                <div className="ud-reg-details">
                  <p><span>Name:</span> {reg.name}</p>
                  <p><span>Email:</span> {reg.email}</p>
                  {reg.phone && <p><span>Phone:</span> {reg.phone}</p>}
                  {reg.eventDate && <p><span>Date:</span> {reg.eventDate}</p>}
                  <p><span>Registered on:</span> {new Date(reg.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default UserDashboard;