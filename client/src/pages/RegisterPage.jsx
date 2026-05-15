import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../utils/api";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");

  function validate() {
    const errs = {};
    if (form.name.trim().length < 2)
      errs.name = "שם חייב להכיל לפחות 2 תווים";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = "כתובת אימייל לא תקינה";
    if (form.password.length < 6)
      errs.password = "סיסמה חייבת להכיל לפחות 6 תווים";
    if (form.password !== form.confirm)
      errs.confirm = "הסיסמאות אינן תואמות";
    return errs;
  }

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setErrors(errs => ({ ...errs, [e.target.name]: undefined }));
    setServerError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      const res = await api("/users", {
        method: "POST",
        body: JSON.stringify({ name: form.name, email: form.email, password: form.password }),
      });
      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        setServerError(typeof data.err === "string" ? data.err : "שגיאה בהרשמה, נסה שוב");
        return;
      }

      setRegisteredEmail(form.email);
      setRegistered(true);
    } catch {
      setLoading(false);
      setServerError("לא ניתן להתחבר לשרת, נסה שוב מאוחר יותר");
    }
  }

  if (registered) {
    return (
      <div className="register-page">
        <div className="register-card" style={{ textAlign: "center" }}>
          <h2>✉️ בדוק את המייל שלך!</h2>
          <p>שלחנו קישור אימות לכתובת <strong>{registeredEmail}</strong></p>
          <p style={{ fontSize: 13, color: "#888", marginTop: 8 }}>
            יש ללחוץ על הקישור לפני ההתחברות. הקישור תקף ל-24 שעות.
          </p>
          <Link to="/login">
            <button className="btn btn-dark" style={{ marginTop: 20, width: "100%" }}>
              לדף ההתחברות
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="register-page">
      <div className="register-card">
        <h2>יצירת חשבון</h2>
        <p>הצטרף ל-TutorConnect היום</p>

        <form onSubmit={handleSubmit}>

          <label>שם מלא</label>
          <input
            name="name"
            type="text"
            placeholder="ישראל ישראלי"
            value={form.name}
            onChange={handleChange}
          />
          {errors.name && <span className="field-error">{errors.name}</span>}

          <label>אימייל</label>
          <input
            name="email"
            type="text"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
          />
          {errors.email && <span className="field-error">{errors.email}</span>}

          <label>סיסמה</label>
          <input
            name="password"
            type="password"
            placeholder="••••••"
            value={form.password}
            onChange={handleChange}
          />
          {errors.password && <span className="field-error">{errors.password}</span>}

          <label>אימות סיסמה</label>
          <input
            name="confirm"
            type="password"
            placeholder="••••••"
            value={form.confirm}
            onChange={handleChange}
          />
          {errors.confirm && <span className="field-error">{errors.confirm}</span>}

          {serverError && <span className="field-error">{serverError}</span>}

          <button type="submit" className="btn btn-dark" disabled={loading}>
            {loading ? "נרשם..." : "צור חשבון"}
          </button>

        </form>

        <p className="login-link">
          כבר יש לך חשבון? <Link to="/login">התחבר כאן</Link>
        </p>
      </div>
    </div>
  );
}
