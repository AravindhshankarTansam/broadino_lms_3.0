"use client";

import "./login.css";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { loginApi } from "@/api/auth.api";
import { SHA256 } from "crypto-js";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, user, loading: authLoading, redirectToDashboard } = useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (!authLoading && user) {
      redirectToDashboard(user);
    }
  }, [user, authLoading, redirectToDashboard]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // 🔐 Hash password before sending (as per your current requirement)
      const hashedPassword = SHA256(password).toString();
      const res = await loginApi(email, hashedPassword);

      login(res.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* LEFT PANEL */}
      <div className="left-panel">
      <div className="logo-block">
  <img
    src="/images/broadino-img.png"
    alt="Broadino Logo"
    className="logo-img"
  />
</div>

        <form onSubmit={handleLogin} className="login-form">
          <div className="field">
            <label>Email or Registration Number</label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email or registration number"
            />
          </div>

          <div className="field">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          {error && <div className="error-box">{error}</div>}

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? "Signing in..." : "Log in"}
          </button>
        </form>
      </div>

      {/* RIGHT PANEL */}
      <div className="right-panel">
        <div className="characters-wrap">
          <img
            src="/images/internimg.webp"
            alt="Broadino Characters"
            className="characters-img"
          />
        </div>
      </div>
    </div>
  );
}