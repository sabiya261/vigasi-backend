import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import "../styles/UserLogin.css";

function UserLogin() {
  const navigate = useNavigate();
  const [step, setStep] = useState("email"); // email → verify
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setLoading(true); setError(""); setMessage("");
    try {
      await API.post("/auth/send-otp", { email });
      setMessage("OTP sent to your email!");
      setStep("verify");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send OTP.");
    } finally { setLoading(false); }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true); setError(""); setMessage("");
    try {
      // Step 1: verify OTP
      const otpRes = await API.post("/auth/verify-otp", { email, otp });
      
      // Step 2: verify password
      const pwRes = await API.post("/auth/login", { email, password });
      
      localStorage.setItem("token", pwRes.data.token);
      localStorage.setItem("userEmail", email);
      localStorage.setItem("registrations", JSON.stringify(pwRes.data.registrations || otpRes.data.registrations || []));
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid OTP or password.");
    } finally { setLoading(false); }
  };

  return (
    <div className="ul-container">
      <div className="ul-card">
        <h1 className="ul-title">Vigasi Events</h1>
        <h2 className="ul-subtitle">User Login</h2>

        {message && <div className="ul-success">{message}</div>}
        {error && <div className="ul-error">{error}</div>}

        {step === "email" && (
          <form onSubmit={handleSendOTP} className="ul-form">
            <div className="ul-field">
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                required
              />
            </div>
            <button type="submit" className="ul-btn" disabled={loading}>
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>
        )}

        {step === "verify" && (
          <form onSubmit={handleLogin} className="ul-form">
            <div className="ul-field">
              <label>Email</label>
              <input type="email" value={email} disabled />
            </div>
            <div className="ul-field">
              <label>OTP</label>
              <input
                type="text"
                value={otp}
                onChange={e => setOtp(e.target.value)}
                placeholder="Enter OTP sent to your email"
                maxLength={6}
                required
              />
            </div>
            <div className="ul-field">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>
            <button type="submit" className="ul-btn" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
            <button
              type="button"
              className="ul-btn-outline"
              onClick={() => { setStep("email"); setOtp(""); setPassword(""); setMessage(""); setError(""); }}
            >
              ← Back
            </button>
          </form>
        )}

        <p className="ul-register-link">
          Not registered? <span onClick={() => navigate("/")}>Register here</span>
        </p>
      </div>
    </div>
  );
}

export default UserLogin;