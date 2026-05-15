import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../utils/api";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setServerError("");
    setLoading(true);

    try {
      const res = await api("/users/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        setServerError(typeof data.err === "string" ? data.err : "שגיאה בהתחברות, נסה שוב");
        return;
      }

      login(data.user, data.token);
      navigate("/dashboard");
    } catch {
      setLoading(false);
      setServerError("לא ניתן להתחבר לשרת, נסה שוב מאוחר יותר");
    }
  }

  return (
    <div className="register-page">
      <div className="register-card">
        <h2>ברוך שובך</h2>
        <p>התחבר לחשבון TutorConnect שלך</p>

        <form onSubmit={handleLogin}>

          <label>אימייל</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={e => { setEmail(e.target.value); setServerError(""); }}
            required
          />

          <label>סיסמה</label>
          <input
            type="password"
            placeholder="••••••"
            value={password}
            onChange={e => { setPassword(e.target.value); setServerError(""); }}
            required
          />

          {serverError && <span className="field-error">{serverError}</span>}

          <button type="submit" className="btn btn-dark" disabled={loading}>
            {loading ? "מתחבר..." : "התחברות"}
          </button>

        </form>

        <p className="login-link">
          אין לך חשבון?{" "}
          <Link to="/register">הירשם כאן</Link>
        </p>
        <p className="login-link">
          <Link to="/forgot-password">שכחתי סיסמה</Link>
        </p>
      </div>
    </div>
  );
}
