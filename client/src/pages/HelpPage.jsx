import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import './HelpPage.css';

// שאלות ותשובות לתלמיד
const STUDENT_FAQS = [
  {
    q: "איך מחפשים חונך?",
    a: 'לחצו על "חיפוש חונכים" בתפריט העליון. תוכלו לסנן לפי מקצוע, מחיר, ועיר, ולעיין בפרופילי החונכים הזמינים.',
  },
  {
    q: "איך קובעים שיעור?",
    a: 'היכנסו לפרופיל החונך שבחרתם ולחצו על "קבע שיעור". בחרו תאריך ושעה מהזמנים הפנויים ואשרו את הבקשה.',
  },
  {
    q: "איך מבטלים שיעור?",
    a: 'היכנסו ל"לוח הבקרה" שלכם, עברו ל-tab "שיעורים קרובים", ולחצו על "✕ בטל" ליד השיעור הרלוונטי. יש לציין סיבת ביטול.',
  },
  {
    q: "איך משאירים ביקורת על חונך?",
    a: 'לאחר שיעור שהושלם, היכנסו ללוח הבקרה ב-tab "שיעורים שהושלמו". לחצו על "השאר ביקורת" ודרגו את החונך.',
  },
  {
    q: "איך עורכים את הפרופיל שלי?",
    a: 'לחצו על אייקון הפרופיל בפינה העליונה ובחרו "ערוך פרופיל". תוכלו לעדכן שם, אימייל, טלפון, עיר ותמונה.',
  },
  {
    q: "כיצד ניתן לשלם על שיעור?",
    a: "התשלום מתבצע ישירות מול החונך. תוכלו לראות את מחיר השיעור בפרופיל החונך לפני ביצוע ההזמנה.",
  },
];

// שאלות ותשובות לחונך
const TUTOR_FAQS = [
  {
    q: "איך פותחים שיעור חדש?",
    a: 'היכנסו ל"פאנל חונך" בתפריט העליון. מלאו את טופס פרסום השיעור: שם, מקצוע, מחיר, תאריך ושעה, ולחצו "פרסם שיעור".',
  },
  {
    q: "מה קורה כשתלמיד מזמין שיעור?",
    a: 'הסטטוס של השיעור ישתנה מ"פתוח" ל"מוזמן". תוכלו לראות את פרטי התלמיד בפאנל החונך שלכם.',
  },
  {
    q: "איך מבטלים שיעור שפרסמתי?",
    a: 'בפאנל החונך, לחצו על "✕ בטל" ליד השיעור הרצוי. אם השיעור כבר הוזמן, ציינו סיבת ביטול שתועבר לתלמיד.',
  },
  {
    q: "איך עורכים את הפרופיל המקצועי שלי?",
    a: 'לחצו על אייקון הפרופיל ובחרו "ערוך פרופיל". תוכלו לעדכן תחום התמחות, תיאור, תמונה ופרטי יצירת קשר.',
  },
  {
    q: "איך קובעים מחיר לשיעור?",
    a: 'בעת פרסום שיעור חדש תוכלו להגדיר מחיר לשעה. מחיר מעל 80 ₪ יציג אזהרה, אך ניתן להמשיך עם המחיר שבחרתם.',
  },
  {
    q: "איך התלמידים מוצאים אותי?",
    a: 'הפרופיל שלכם מופיע בעמוד חיפוש החונכים. תלמידים יכולים לחפש לפי מקצוע ולעיין בפרופיל שלכם, כולל ביקורות וציון.',
  },
];

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`help-faq-item ${open ? "help-faq-open" : ""}`}>
      <button className="help-faq-question" onClick={() => setOpen(o => !o)}>
        <span>{q}</span>
        <span className="help-faq-arrow">{open ? "▲" : "▼"}</span>
      </button>
      {open && <div className="help-faq-answer">{a}</div>}
    </div>
  );
}

export default function HelpPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const isGuest = !user;

  const ALL_STEPS = [
    { icon: "🔍", title: "חפש חונך",      desc: "סנן לפי מקצוע, מחיר ועיר",        action: () => navigate("/searchteacher") },
    { icon: "📅", title: "פרסם שיעור",    desc: "הגדר תאריך, שעה ומחיר",           action: () => navigate("/tutor-panel") },
    { icon: "✏️", title: "ערוך פרופיל",  desc: "הוסף תמונה, התמחות ותיאור קצר",   action: () => navigate("/edit-profile") },
    { icon: "⭐", title: "השאר ביקורת",  desc: "עזור לאחרים לבחור חונך טוב",      action: () => navigate("/searchteacher") },
    
  ];

  return (
    <div className="help-page" dir="rtl">

      {/* ===== כותרת ===== */}
      <div className="help-hero">
        <div className="help-hero-icon">🎓</div>
        <h1 className="help-hero-title">מרכז העזרה</h1>
        {!isGuest && (
          <p className="help-hero-sub">
            ברוכים הבאים, <strong>{user.name}</strong>! כאן תמצאו מדריך לכל הפעולות באתר.
          </p>
        )}
        {isGuest && (
          <p className="help-hero-sub">
            לחצו על&nbsp;
            <button className="help-inline-link" onClick={() => navigate("/login")}>התחברות</button>
            &nbsp;כדי להתחיל.
          </p>
        )}
      </div>

      {/* ===== שלבים מהירים ===== */}
      {!isGuest && (
        <section className="help-steps">
          <h2 className="help-section-title">מה אפשר לעשות?</h2>
          <div className="help-steps-grid">
            {ALL_STEPS.map(({ icon, title, desc, action }) => (
              <div
                key={title}
                className={`help-step-card ${action ? "help-step-clickable" : ""}`}
                onClick={action || undefined}
              >
                <div className="help-step-icon">{icon}</div>
                <div className="help-step-title">{title}</div>
                <div className="help-step-desc">{desc}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ===== שאלות נפוצות ===== */}
      <section className="help-faq-section">
        <h2 className="help-section-title">שאלות נפוצות</h2>
        <div className="help-faq-list">
          <h3 className="help-role-subtitle">לתלמידים</h3>
          {STUDENT_FAQS.map(faq => <FaqItem key={faq.q} q={faq.q} a={faq.a} />)}
          <h3 className="help-role-subtitle">לחונכים</h3>
          {TUTOR_FAQS.map(faq => <FaqItem key={faq.q} q={faq.q} a={faq.a} />)}
        </div>
      </section>

      {/* ===== יצירת קשר ===== */}
      <section className="help-contact">
        <div className="help-contact-card">
          <div className="help-contact-icon">📧</div>
          <h3>לא מצאתם תשובה?</h3>
          <p>פנו אלינו בכל שאלה ונחזור אליכם בהקדם.</p>
          <div onClick={() => navigate("/contact")} className="btn btn-dark help-contact-btn">
            צרו קשר
          </div>
        </div>
      </section>

    </div>
  );
}
