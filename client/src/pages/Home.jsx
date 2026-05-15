import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import './Home.css';

const STATS_TARGETS = [
  { label: "חונכים מוסמכים", value: 200, suffix: "+" },
  { label: "תלמידים מרוצים", value: 1500, suffix: "+" },
  { label: "שיעורים הושלמו", value: 10000, suffix: "+" },
  { label: "דירוג ממוצע", value: 4.9, suffix: "★", isDecimal: true },
];

const SUBJECTS = [
  { name: "מתמטיקה",    color: "#1a472a", light: "#d4edda" },
  { name: "פיזיקה",     color: "#1b3a6b", light: "#d0e4f7" },
  { name: "כימיה",      color: "#6b1a1a", light: "#f7d0d0" },
  { name: "ביולוגיה",   color: "#2d6a1a", light: "#d6f0c8" },
  { name: "תכנות",      color: "#1a3a5c", light: "#c8dff5" },
  { name: "פיתוח Web",  color: "#4a1a6b", light: "#e8d0f7" },
  { name: "Python",     color: "#1a5c3a", light: "#c8f0de" },
  { name: "JavaScript", color: "#5c4a00", light: "#f5e8a0" },
  { name: "אנגלית",     color: "#5c1a3a", light: "#f0c8de" },
  { name: "עברית",      color: "#1a4a5c", light: "#c8e8f0" },
  { name: "היסטוריה",   color: "#5c3a1a", light: "#f0dec8" },
  { name: "הנדסת חשמל", color: "#3a1a5c", light: "#dec8f0" },
];

const BENEFITS = [
  { icon: "🎓", title: "חונכים סטודנטים", desc: "חונכים שעברו את הקורסים לאחרונה — מכירים את החומר מקרוב ויכולים להסביר בשפה שמובנת לך" },
  { icon: "💰", title: "מחירים הוגנים", desc: "בלי תיווך ובלי עמלות — המחיר שתראה הוא המחיר שתשלם ישירות לחונך" },
  { icon: "📍", title: "חונך קרוב אליך", desc: "סנן לפי עיר מגורים ומצא חונך שנוח לפגוש, או בחר שיעור מקוון" },
  { icon: "⭐", title: "ביקורות אמיתיות", desc: "כל ביקורת נכתבה על ידי תלמיד שלמד עם החונך — אין ביקורות מזויפות" },
  { icon: "🔍", title: "חיפוש מתקדם", desc: "סנן לפי מקצוע, מחיר לשעה, מיקום ואופן שיעור כדי למצוא את ההתאמה המושלמת" },
  { icon: "📅", title: "קביעת שיעור פשוטה", desc: "תאמו שיעור ישירות דרך הפלטפורמה — ללא שיחות טלפון מיותרות" },
];

function useCountUp(target, duration = 1800, isDecimal = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const steps = 60;
    const interval = duration / steps;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(isDecimal ? +(target * eased).toFixed(1) : Math.round(target * eased));
      if (step >= steps) clearInterval(timer);
    }, interval);
    return () => clearInterval(timer);
  }, [target, duration, isDecimal]);
  return count;
}

function StatBubble({ label, value, suffix, isDecimal }) {
  const count = useCountUp(value, 1800, isDecimal);
  return (
    <div className="stat-bubble">
      <span className="stat-num">{count}{suffix}</span>
      <span className="stat-desc">{label}</span>
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [faqOpen, setFaqOpen] = useState(null);

  useEffect(() => {
    if (user) navigate('/searchteacher', { replace: true });
  }, [user, navigate]);

  const faqs = [
    { q: "כמה עולה שיעור?", a: "המחיר נקבע על ידי החונך — בדרך כלל בין ₪40 ל-₪80 לשעה. ניתן לראות את המחיר בפרופיל כל חונך." },
    { q: "איך קובעים שיעור?", a: "לוחצים על פרופיל החונך, יוצרים קשר, ומתאמים זמן שנוח לשניכם. לאחר מכן ניתן לקבוע שיעור ישירות דרך הפלטפורמה." },
    { q: "האם אפשר לשיעורים בזום?", a: "כן! חלק מהחונכים מציעים שיעורים בזום בלבד, חלק פרונטליים, וחלק שניהם. ניתן לסנן לפי אופן שיעור בעמוד החיפוש." },
    { q: "מה אם החונך לא מתאים לי?", a: "פשוט חזרו לחיפוש ומצאו חונך אחר. אין התחייבות ואין חוזה — כל שיעור מוזמן בנפרד." },
    { q: "האם אני יכול להיות גם חונך?", a: "בהחלט! כל סטודנט יכול להירשם כחונך, להגדיר את התחומים שלו ולהתחיל לקבל תלמידים." },
  ];

  return (
    <div className="home">

      {/* ===== CTA ===== */}
      <section className="tutor-cta">
        <div className="tutor-cta-inner">
          <div className="tutor-cta-emoji">🎓</div>
          <h2>מצא חונך סטודנט — מהיר, קרוב ובמחיר הוגן</h2>
          <p>TutorConnect מחברת בין סטודנטים שצריכים עזרה לסטודנטים שיכולים לעזור. בלי עמלות, בלי בירוקרטיה.</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn-primary tutor-cta-btn" onClick={() => navigate("/register")}>הרשמה בחינם</button>
            <button
              className="btn-primary tutor-cta-btn"
              style={{ background: "rgba(255,255,255,0.15) !important", border: "2px solid rgba(255,255,255,0.6)" }}
              onClick={() => navigate("/login")}
            >כבר רשום? התחבר</button>
          </div>
        </div>
      </section>

      {/* ===== STATS ===== */}
      <section className="home-stats">
        {STATS_TARGETS.map(s => <StatBubble key={s.label} {...s} />)}
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="how-it-works">
        <h2 className="section-title">איך זה עובד?</h2>
        <p className="section-sub">ארבעה צעדים פשוטים לשיעור הראשון שלך</p>
        <div className="how-steps">
          {[
            { icon: "📝", num: "1", title: "הירשם בחינם", desc: "צור חשבון בכמה שניות — ללא עלות ואין צורך בכרטיס אשראי" },
            { icon: "🔍", num: "2", title: "חפש חונך", desc: "סנן לפי מקצוע, מחיר ואזור מגורים" },
            { icon: "💬", num: "3", title: "צור קשר", desc: "שלח הודעה ישירות לחונך שמצאת" },
            { icon: "📅", num: "4", title: "קבע שיעור", desc: "תאמו זמן שמתאים לשניכם והתחל ללמוד" },
          ].map((step, i, arr) => (
            <div key={step.num} className="how-step-wrap">
              <div className="how-step">
                <div className="how-icon">{step.icon}</div>
                <div className="how-badge">{step.num}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
              {i < arr.length - 1 && <div className="how-connector">←</div>}
            </div>
          ))}
        </div>
      </section>

      {/* ===== SUBJECTS ===== */}
      <section className="subject-explorer">
        <h2 className="section-title">גלה חונכים לפי תחום</h2>
        <p className="section-sub">לחץ על תחום כדי לחפש חונכים מתאימים</p>
        <div className="explorer-cards" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }}>
          {SUBJECTS.map(sub => (
            <div
              key={sub.name}
              className="explorer-tutor-card"
              style={{ alignItems: "center", textAlign: "center", padding: "0", overflow: "hidden", gap: 0 }}
              onClick={() => navigate(`/searchteacher?subject=${encodeURIComponent(sub.name)}`)}
            >
              <div style={{
                background: sub.color,
                width: "100%",
                padding: "20px 12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}>
                <span style={{
                  color: sub.light,
                  fontWeight: 800,
                  fontSize: 15,
                  letterSpacing: "0.3px",
                  textAlign: "center",
                  lineHeight: 1.3,
                }}>{sub.name}</span>
              </div>
              <div style={{ padding: "10px 12px", width: "100%" }}>
                <button className="explorer-btn" style={{ width: "100%", textAlign: "center" }}>חפש חונך ←</button>
              </div>
            </div>
          ))}
        </div>
        <div style={{ textAlign: "center", marginTop: 24 }}>
          <button className="btn-secondary" onClick={() => navigate("/searchteacher")}>ראה את כל החונכים ←</button>
        </div>
      </section>

      {/* ===== BENEFITS ===== */}
      <section className="how-it-works">
        <h2 className="section-title">למה TutorConnect?</h2>
        <p className="section-sub">הפלטפורמה שנבנתה בשביל סטודנטים, על ידי סטודנטים</p>
        <div className="features" style={{ marginTop: 8 }}>
          {BENEFITS.map(b => (
            <div key={b.title} className="feature-card">
              <div style={{ fontSize: 32, marginBottom: 10 }}>{b.icon}</div>
              <h4>{b.title}</h4>
              <p>{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="home-faq">
        <h2 className="section-title">שאלות נפוצות</h2>
        <div className="home-faq-list">
          {faqs.map((faq, i) => (
            <div key={i} className={`home-faq-item${faqOpen === i ? " open" : ""}`}>
              <button className="home-faq-question" onClick={() => setFaqOpen(faqOpen === i ? null : i)}>
                <span>{faq.q}</span>
                <span className="home-faq-arrow">{faqOpen === i ? "▲" : "▼"}</span>
              </button>
              {faqOpen === i && <div className="home-faq-answer">{faq.a}</div>}
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
