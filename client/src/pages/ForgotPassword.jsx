import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../utils/api";

export default function ForgotPassword() {
  const [email,   setEmail]   = useState("");
  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res  = await api("/users/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setLoading(false);
      if (!res.ok) {
        setError(typeof data.err === "string" ? data.err : "שגיאה, נסה שוב");
        return;
      }
      setSuccess(true);
    } catch {
      setLoading(false);
      setError("לא ניתן להתחבר לשרת, נסה שוב מאוחר יותר");
    }
  }

  return (
    <div className="register-page">
      <div className="register-card">

        {success ? (
          <>
            <h2>✅ המייל נשלח!</h2>
            <p>שלחנו לך קישור לאיפוס סיסמה לכתובת <strong>{email}</strong></p>
            <p style={{ fontSize: 13, color: "#888", marginTop: 8 }}>הקישור תקף לשעה אחת</p>
            <Link to="/login">
              <button className="btn btn-dark" style={{ marginTop: 16, width: "100%" }}>
                חזרה להתחברות
              </button>
            </Link>
          </>
        ) : (
          <>
            <h2>איפוס סיסמה</h2>
            <p>הזן את האימייל שלך ונשלח לך קישור לאיפוס</p>

            <form onSubmit={handleSubmit}>
              <label>אימייל</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => { setEmail(e.target.value); setError(""); }}
                required
              />

              {error && <span className="field-error">{error}</span>}

              <button type="submit" className="btn btn-dark" disabled={loading}>
                {loading ? "שולח..." : "שלח קישור לאיפוס"}
              </button>
            </form>

            <p className="login-link">
              נזכרת בסיסמה? <Link to="/login">התחבר כאן</Link>
            </p>
          </>
        )}

      </div>
    </div>
  );
}
