import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../utils/api";
import './Dashboard.css';

function lessonStatus(lesson) {
  if (lesson.status === "cancelled") return "cancelled";
  return new Date(lesson.date) >= new Date() ? "upcoming" : "done";
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState("upcoming");
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState("");

  useEffect(() => {
    api("/lessons/student")
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setLessons(data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const upcoming = lessons.filter(l => lessonStatus(l) === "upcoming");
  const done     = lessons.filter(l => lessonStatus(l) === "done");

  async function confirmCancel() {
    if (!cancelReason.trim()) return;
    try {
      const res = await api(`/lessons/${cancelTarget}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "cancelled", reason: cancelReason.trim() }),
      });
      if (res.ok) {
        setLessons(prev => prev.filter(l => l._id !== cancelTarget));
      }
    } catch {}
    setCancelTarget(null);
    setCancelReason("");
  }

  function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString("he-IL", { day: "2-digit", month: "2-digit", year: "2-digit" });
  }
  function formatTime(dateStr) {
    return new Date(dateStr).toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" });
  }

  function renderLessons(list, showCancel = false) {
    if (list.length === 0) {
      return (
        <div className="empty-state">
          <span className="empty-icon">📅</span>
          <p>אין שיעורים להצגה</p>
          <button className="btn-primary" onClick={() => navigate("/searchteacher")}>
            🔍 מצא חונך
          </button>
        </div>
      );
    }
    return list.map(l => (
      <div key={l._id} className="lesson-card" style={{ flexDirection: "column", alignItems: "stretch" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div className="lesson-avatar">
            {l.tutorId?.photo
              ? <img src={l.tutorId.photo} alt={l.tutorId.name} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} />
              : l.tutorId?.name?.charAt(0)?.toUpperCase() || "?"
            }
          </div>
          <div className="lesson-info">
            <div className="lesson-title">{l.subject}</div>
            <div className="lesson-meta">
              עם {l.tutorId?.name || "חונך"} · {formatDate(l.date)} · {formatTime(l.date)}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginRight: "auto" }}>
            <span className={`lesson-badge ${lessonStatus(l) === "upcoming" ? "badge-upcoming" : "badge-done"}`}>
              {lessonStatus(l) === "upcoming" ? "קרוב" : "הושלם"}
            </span>
            {showCancel && (
              <button
                onClick={() => { setCancelTarget(l._id); setCancelReason(""); }}
                style={{ background: "none", border: "none", color: "#e74c3c", fontSize: 13, cursor: "pointer", fontWeight: 600 }}
              >
                 בטל הזמנה
               ✕</button>
            )}
          </div>
        </div>

        {cancelTarget === l._id && (
          <div className="cancel-reason-box">
            <label className="cancel-reason-label">סיבת הביטול</label>
            <textarea
              className="cancel-reason-input"
              rows={2}
              placeholder="נא לציין סיבה קצרה לביטול..."
              value={cancelReason}
              onChange={e => setCancelReason(e.target.value)}
            />
            <div className="cancel-reason-actions">
              <button
                className="btn-cancel-confirm"
                onClick={confirmCancel}
                disabled={!cancelReason.trim()}
              >
                אשר ביטול
              </button>
              <button
                className="btn-cancel-abort"
                onClick={() => { setCancelTarget(null); setCancelReason(""); }}
              >
                חזרה
              </button>
            </div>
          </div>
        )}
      </div>
    ));
  }

  return (
    <div className="dashboard-page">
      <h2>פאנל תלמיד</h2>
      <p>ברוך שובך, {user?.name}!</p>

      <div className="stat-cards">
        <div className="stat-card stat-total">
          <div className="stat-label">סה״כ שיעורים</div>
          <div className="stat-value">{loading ? "..." : lessons.filter(l => lessonStatus(l) !== "cancelled").length}</div>
        </div>
        <div className="stat-card stat-upcoming">
          <div className="stat-label">שיעורים קרובים</div>
          <div className="stat-value">{loading ? "..." : upcoming.length}</div>
        </div>
        <div className="stat-card stat-done">
          <div className="stat-label">שיעורים שהושלמו</div>
          <div className="stat-value">{loading ? "..." : done.length}</div>
        </div>
      </div>

      <div className="dash-tabs">
        <button className={`dash-tab ${activeTab === "upcoming" ? "tab-active" : ""}`} onClick={() => setActiveTab("upcoming")}>
          שיעורים קרובים
        </button>
        <button className={`dash-tab ${activeTab === "done" ? "tab-active" : ""}`} onClick={() => setActiveTab("done")}>
          שיעורים שהושלמו
        </button>
      </div>

      <div className="dash-panel">
        {loading ? (
          <div className="empty-state"><p>טוען שיעורים...</p></div>
        ) : (
          <>
            {activeTab === "upcoming" && renderLessons(upcoming, true)}
            {activeTab === "done"     && renderLessons(done)}
          </>
        )}
      </div>
    </div>
  );
}
