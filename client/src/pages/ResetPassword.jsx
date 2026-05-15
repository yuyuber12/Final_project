import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { api } from "../utils/api";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirm,  setConfirm]  = useState("");
  const [error,    setError]    = useState("");
  const [success,  setSuccess]  = useState(false);
  const [loading,  setLoading]  = useState(false);

  if (!token) {
    return (
      <div className="register-page">
        <div className="register-card">
          <h2>קישור לא תקין</h2>
          <p>הקישור לאיפוס סיסמה חסר או לא תקין.</p>
          <Link to="/forgot-password">
            <button className="btn btn-dark" style={{ marginTop: 16, width: "100%" }}>
              בקש קישור חדש
            </button>
          </Link>
        </div>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("סיסמה חייבת להכיל לפחות 6 תווים");
      return;
    }
    if (password !== confirm) {
      setError("הסיסמאות אינן תואמות");
      return;
    }

    setLoading(true);
    try {
      const res  = await api("/users/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, newPassword: password }),
      });
      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        setError(typeof data.err === "string" ? data.err : "שגיאה, נסה שוב");
        return;
      }

      setSuccess(true);
      setTimeout(() => navigate("/login"), 2000);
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
            <h2>✅ הסיסמה עודכנה!</h2>
            <p>מעביר אותך לדף ההתחברות...</p>
          </>
        ) : (
          <>
            <h2>בחר סיסמה חדשה</h2>

            <form onSubmit={handleSubmit}>
              <label>סיסמה חדשה</label>
              <input
                type="password"
                placeholder="••••••"
                value={password}
                onChange={e => { setPassword(e.target.value); setError(""); }}
                required
              />

              <label>אימות סיסמה</label>
              <input
                type="password"
                placeholder="••••••"
                value={confirm}
                onChange={e => { setConfirm(e.target.value); setError(""); }}
                required
              />

              {error && <span className="field-error">{error}</span>}

              <button type="submit" className="btn btn-dark" disabled={loading}>
                {loading ? "מעדכן..." : "עדכן סיסמה"}
              </button>
            </form>
          </>
        )}

      </div>
    </div>
  );
}
