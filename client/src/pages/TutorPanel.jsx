import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../utils/api";
import './TutorPanel.css';

// רשימת מקצועות לבחירה בפתיחת שיעור
const SUBJECTS = [
  "מתמטיקה", "פיזיקה", "כימיה", "ביולוגיה",
  "תכנות", "פיתוח Web", "Python", "JavaScript",
  "אנגלית", "עברית", "היסטוריה", "גיאוגרפיה",
  "הנדסת חשמל", "הנדסת מכונות", "תוכנה", "אחר",
];

export default function TutorPanel() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [lessons, setLessons] = useState([]);
  const [form, setForm] = useState({
    name: "", subject: "", price: "", date: "", time: "", description: "", lessonMode: "",
  });
  const [success, setSuccess]       = useState(false);
  const [priceWarning, setPriceWarning] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState("");

  useEffect(() => {
    api("/lessons/my").then(r => r.json()).then(data => {
      if (Array.isArray(data)) setLessons(data);
    });
  }, []);

  async function confirmLesson(id) {
    const res = await api(`/lessons/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: "confirmed" }),
    });
    const data = await res.json();
    if (res.ok) setLessons(prev => prev.map(l => l._id === id ? data : l));
    setCancelTarget(null);
    setCancelReason("");
  }

  async function renewLesson(id) {
    const res = await api(`/lessons/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: "open" }),
    });
    const data = await res.json();
    if (res.ok) setLessons(prev => prev.map(l => l._id === id ? data : l));
  }

  async function cancelLesson(id) {
    try {
      const res = await api(`/lessons/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setLessons(prev => prev.filter(l => l._id !== id));
      } else {
        alert(typeof data.err === "string" ? data.err : `שגיאה ${res.status}`);
      }
    } catch {
      alert("לא ניתן להתחבר לשרת");
    }
    setCancelTarget(null);
    setCancelReason("");
  }

  const total     = lessons.length;
  const booked    = lessons.filter(l => l.status === "booked").length;
  const open      = lessons.filter(l => l.status === "open").length;
  const confirmed = lessons.filter(l => l.status === "confirmed").length;

  // מעדכן שדה בטופס ובודק אזהרת מחיר
  function handleChange(e) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (name === "price") {
      setPriceWarning(Number(value) > 80);
    }
  }

  // כפתור פרסום שיעור מופעל רק אם כל השדות החובה מלאים
  const canSubmit = form.name && form.subject && form.price && form.date && form.time && form.lessonMode;

  async function handleSubmit(e) {
    e.preventDefault();
    const res = await api("/lessons", {
      method: "POST",
      body: JSON.stringify({
        title:      form.name,
        subject:    form.subject,
        price:      form.price,
        date:       form.date,
        time:       form.time,
        lessonMode: form.lessonMode,
        notes:      form.description,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setLessons(prev => [...prev, data]);
      setForm({ name: "", subject: "", price: "", date: "", time: "", description: "", lessonMode: "" });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }
  }

  async function confirmCancel() {
    try {
      const res = await api(`/lessons/${cancelTarget}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "cancelled", reason: cancelReason.trim() }),
      });
      const data = await res.json();
      if (res.ok) setLessons(prev => prev.map(l => l._id === cancelTarget ? data : l));
    } catch {}
    setCancelTarget(null);
    setCancelReason("");
  }

  async function handleCancelClick(lesson) {
    if (lesson.status === "open") {
      try {
        const res = await api(`/lessons/${lesson._id}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status: "cancelled", reason: "" }),
        });
        const data = await res.json();
        if (res.ok) setLessons(prev => prev.map(l => l._id === lesson._id ? data : l));
      } catch {}
    } else {
      setCancelTarget(lesson._id);
      setCancelReason("");
    }
  }

  return (
    <div className="tutor-panel-page">
      {/* [SERVER] שם החונך יגיע מ-GET /api/users/me */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <h2>פאנל חונך</h2>
      </div>
      <p>ברוך שובך, {user?.name}! נהל את השיעורים שלך</p>
      

      {/* ===== כרטיסי סטטיסטיקה ===== */}
      {/* [SERVER] הספירות יגיעו מהשרת — GET /api/lessons/stats */}
      <div className="tutor-stats">
        <div className="stat-card stat-total">
          <div className="stat-label">סה״כ שיעורים</div>
          <div className="stat-value">{total}</div>
        </div>
        <div className="stat-card stat-upcoming">
          <div className="stat-label">שיעורים פתוחים</div>
          <div className="stat-value">{open}</div>
        </div>
        <div className="stat-card stat-done">
          <div className="stat-label">שיעורים שהוזמנו</div>
          <div className="stat-value">{booked}</div>
        </div>
        <div className="stat-card stat-confirmed">
          <div className="stat-label">שיעורים שאושרו</div>
          <div className="stat-value">{confirmed}</div>
        </div>
      </div>

      <div className="tutor-panel-layout">

        {/* ===== טופס פתיחת שיעור חדש ===== */}
        <div className="open-lesson-card">
          <h3> פתח שיעור חדש ➕</h3>

          {/* הודעת הצלחה — מוצגת 3 שניות לאחר פרסום */}
          {success && (
            <div style={{
              background: "rgba(82,183,136,0.15)", border: "1px solid rgba(82,183,136,0.4)",
              borderRadius: 12, padding: "12px 16px", marginBottom: 18,
              color: "var(--green-mid)", fontWeight: 600, fontSize: 14,
            }}>
               השיעור נפתח בהצלחה! ✅
            </div>
          )}
        
          {/* [SERVER] הגשת הטופס תשלח POST /api/lessons */}
          <form onSubmit={handleSubmit}>

            <div className="form-field">
              <label>שם השיעור</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder='לדוגמה: "חשבון דיפרנציאלי למתחילים"' />
            </div>

            <div className="form-field">
              {/* [SERVER] המקצוע ישמש לסינון בחיפוש — GET /api/lessons?subject=... */}
              <label>מקצוע</label>
              <select name="subject" value={form.subject} onChange={handleChange}>
                <option value="">בחר מקצוע</option>
                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div className="form-row">
              <div className="form-field">
                <label>תאריך</label>
                {/* מונע בחירת תאריך עבר */}
                <input name="date" type="date" value={form.date} onChange={handleChange} min={new Date().toISOString().split("T")[0]} />
              </div>
              <div className="form-field">
                <label>שעה</label>
                <input name="time" type="time" value={form.time} onChange={handleChange} />
              </div>
            </div>
            

            <div className="form-field">
              <label>מיקום השיעור</label>
              <div className="lesson-mode-picker">
                {[
                  { value: "zoom",    icon: "💻", label: "ZOOM", sub: "שיעור מקוון" },
                  { value: "frontal", icon: "🏫", label: "פרונטלי", sub: "פגישה פיזית" },
                  { value: "both",    icon: "🔀", label: "ZOOM / פרונטלי" },
                ].map(opt => (
                  <div
                    key={opt.value}
                    className={`lesson-mode-option ${form.lessonMode === opt.value ? "mode-active" : ""}`}
                    onClick={() => setForm(f => ({ ...f, lessonMode: opt.value }))}
                  >
                    <span className="mode-option-icon">{opt.icon}</span>
                    <span className="mode-option-label">{opt.label}</span>
                    <span className="mode-option-sub">{opt.sub}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="form-field">
              <label>מחיר לשעה (₪)</label>
              <input name="price" type="number" min="1" value={form.price} onChange={handleChange} placeholder="45" />
              {/* אזהרה אם מחיר גבוה מ-80 ₪ */}
              {priceWarning && (
                <div className="price-warning">
                   המחיר גבוה מ-80 ₪. האתר שלנו מציע מחירים מוזלים — מומלץ להוריד את המחיר כדי למשוך יותר תלמידים. ⚠️
                </div>
              )}
            </div>

            <div className="form-field">
              <label>תיאור (אופציונלי)</label>
              <textarea  style={{ resize: "none" }} name="description" value={form.description} onChange={handleChange} placeholder="תאר את תוכן השיעור, מה הסטודנט ילמד..." />
              
            </div>

            {/* [SERVER] כפתור פרסום — מופעל רק כשכל שדות החובה מלאים → POST /api/lessons */}
            <button type="submit" className="btn-open-lesson" disabled={!canSubmit}>
               פרסם שיעור 📢
            </button>

          </form>
        </div>

        {/* ===== רשימת השיעורים של החונך ===== */}
        {/* [SERVER] רשימה זו תגיע מ-GET /api/lessons?tutorId=me */}
        <div className="my-lessons-card">
          <h3>השיעורים שלי ({lessons.length})</h3>

          {lessons.length === 0 ? (
            <div className="empty-state" style={{ padding: "30px 10px" }}>
              <span className="empty-icon">📚</span>
              <p>עדיין לא פתחת שיעורים</p>
            </div>
          ) : (
            lessons.map(l => (
              <div key={l._id} className="my-lesson-item">
                <div className="lesson-name">{l.title}</div>
                <div className="lesson-details">
                  <span>📚 {l.subject}</span>
                  <span>₪{l.price}/שעה</span>
                  <span>📅 {new Date(l.date).toLocaleDateString("he-IL")}</span>
                  <span>🕐 {new Date(l.date).toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" })}</span>
                </div>
                {(l.status === "booked" || l.status === "confirmed") && l.studentId && (
                  <div className="lesson-student">👤 תלמיד: <strong>{l.studentId.name}</strong></div>
                )}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 6 }}>
                  <span className={`lesson-badge ${
                    l.status === "open"      ? "badge-upcoming"  :
                    l.status === "booked"    ? "badge-booked"    :
                    l.status === "confirmed" ? "badge-done"      : "badge-cancelled"
                  }`}>
                    {l.status === "open" ? "פתוח" : l.status === "booked" ? "הוזמן" : l.status === "confirmed" ? "אושר" : "בוטל"}
                  </span>

                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {l.status === "booked" && (
                      <>
                        <button
                          onClick={() => confirmLesson(l._id)}
                          style={{ background: "none", border: "none", color: "#27ae60", fontSize: 13, cursor: "pointer", fontWeight: 600 }}
                        >
                          ✔ אשר
                        </button>
                        <button
                          onClick={() => renewLesson(l._id)}
                          style={{ background: "none", border: "none", color: "#e67e22", fontSize: 13, cursor: "pointer", fontWeight: 600 }}
                        >
                          ↩ דחה הזמנה
                        </button>
                      </>
                    )}
                    {l.status === "cancelled" && (
                      <>
                        <button
                          onClick={() => renewLesson(l._id)}
                          style={{ background: "none", border: "none", color: "#3b82f6", fontSize: 13, cursor: "pointer", fontWeight: 600 }}
                        >
                           חדש פירסום
                        </button>
                        <button
                          onClick={() => cancelLesson(l._id)}
                          style={{ background: "none", border: "none", color: "#e74c3c", fontSize: 13, cursor: "pointer", fontWeight: 600 }}
                        >
                         מחק</button>
                      </>
                    )}
                    {l.status !== "cancelled" && (
                      <button
                        onClick={() => handleCancelClick(l)}
                        style={{ background: "none", border: "none", color: "#e74c3c", fontSize: 13, cursor: "pointer", fontWeight: 600 }}
                      >
                        ✕ מחק שיעור
                      </button>
                    )}
                  </div>
                </div>

                {cancelTarget === l._id && l.status !== "open" && (
                  <div className="cancel-reason-box">
                    <label className="cancel-reason-label">סיבת הביטול</label>
                    {/* [SERVER] הסיבה תישלח לשרת ותועבר לתלמיד שהזמין */}
                    <textarea
                      className="cancel-reason-input"
                      rows={2}
                      placeholder="נא לציין סיבה קצרה לביטול..."
                      value={cancelReason}
                      onChange={e => setCancelReason(e.target.value)}
                    />
                    <div className="cancel-reason-actions">
                      {/* [SERVER] כפתור אישור ביטול → DELETE/PATCH /api/lessons/:id */}
                      <button className="btn-cancel-confirm" onClick={confirmCancel}>
                        אשר ביטול
                      </button>
                      {/* כפתור חזרה — סוגר תיבת ביטול ללא פעולה */}
                      <button className="btn-cancel-abort" onClick={() => { setCancelTarget(null); setCancelReason(""); }}>
                        חזרה
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

      </div>

    </div>
  );
}
