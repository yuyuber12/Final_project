import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../utils/api";

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");
  const called = useRef(false);

  useEffect(() => {
    if (called.current) return;
    called.current = true;

    if (!token) { setStatus("error"); setMessage("קישור לא תקין"); return; }

    api(`/users/verify-email?token=${token}`)
      .then(r => r.json())
      .then(data => {
        if (data.msg) { setStatus("success"); setMessage(data.msg); }
        else          { setStatus("error");   setMessage(data.err || "שגיאה"); }
      })
      .catch(() => { setStatus("error"); setMessage("לא ניתן להתחבר לשרת"); });
  }, [token]);

  return (
    <div className="register-page">
      <div className="register-card" style={{ textAlign: "center" }}>
        {status === "loading" && <p>מאמת...</p>}

        {status === "success" && (
          <>
            <h2>✅ המייל אומת בהצלחה!</h2>
            <p>{message}</p>
            <Link to="/login">
              <button className="btn btn-dark" style={{ marginTop: 16, width: "100%" }}>
                התחבר לאתר
              </button>
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <h2>❌ אימות נכשל</h2>
            <p>{message}</p>
            <Link to="/register">
              <button className="btn btn-dark" style={{ marginTop: 16, width: "100%" }}>
                הירשם מחדש
              </button>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
