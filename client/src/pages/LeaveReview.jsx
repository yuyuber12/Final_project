import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../utils/api";
import './LeaveReview.css';

export default function LeaveReview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [tutor, setTutor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hovered, setHovered] = useState(0);
  const [selected, setSelected] = useState(0);
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    api(`/users/${id}`)
      .then(r => r.json())
      .then(data => { if (!data.err) setTutor(data); })
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSubmit() {
    if (selected === 0 || !text.trim()) return;
    setSending(true);
    setError("");
    try {
      const res = await api(`/reviews/${id}`, {
        method: "POST",
        body: JSON.stringify({ stars: selected, text }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.err || "שגיאה בשליחה"); setSending(false); return; }
      setSubmitted(true);
    } catch {
      setError("שגיאת שרת, נסה שוב");
    }
    setSending(false);
  }

  if (loading) return <div className="page-404"><p>טוען...</p></div>;

  if (!tutor) {
    return <div className="page-404"><h2>החונך לא נמצא</h2></div>;
  }

  const activeStars = hovered || selected;
  const initial = tutor.name ? tutor.name.charAt(0).toUpperCase() : "?";

  return (
    <div className="review-page">

      <span className="back-link" onClick={() => navigate(`/tutor/${id}`)}>
        → חזרה לפרופיל החונך
      </span>

      <div className="review-form-card">

        {submitted ? (
          <div className="review-success">
            <div className="success-icon">⭐</div>
            <h3>תודה על הביקורת!</h3>
            <p>הביקורת שלך נשמרה ותעזור לתלמידים אחרים.</p>
            <br />
            <button className="btn-submit-review" onClick={() => navigate(`/tutor/${id}`)}>
              חזרה לפרופיל
            </button>
          </div>
        ) : (
          <>
            <div className="review-tutor-row">
              <div className="review-tutor-avatar">{initial}</div>
              <div>
                <h2>כתוב ביקורת</h2>
                <p>שתף את החוויה שלך עם {tutor.name}</p>
              </div>
            </div>

            <div className="star-picker-label">דירוג כללי</div>
            <div className="star-picker">
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  className={`star-btn ${n <= activeStars ? "star-lit" : "star-dim"}`}
                  onMouseEnter={() => setHovered(n)}
                  onMouseLeave={() => setHovered(0)}
                  onClick={() => setSelected(n)}
                  aria-label={`${n} כוכבים`}
                >
                  ★
                </button>
              ))}
            </div>

            {selected > 0 && (
              <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 16 }}>
                {["", "חוויה גרועה", "לא ממליץ", "בסדר", "טוב מאוד", "מצוין!"][selected]}
              </p>
            )}

            <label className="review-textarea-label">הביקורת שלך</label>
            <textarea
              style={{ resize: "none" }}
              className="review-textarea"
              placeholder="ספר על החוויה שלך עם החונך..."
              value={text}
              onChange={e => setText(e.target.value)}
            />

            {error && <p style={{ color: "red", fontSize: 13, marginBottom: 10 }}>{error}</p>}

            <button
              className="btn-submit-review"
              disabled={selected === 0 || !text.trim() || sending}
              onClick={handleSubmit}
            >
              {sending ? "שולח..." : "פרסם ביקורת"}
            </button>
          </>
        )}

      </div>

    </div>
  );
}
