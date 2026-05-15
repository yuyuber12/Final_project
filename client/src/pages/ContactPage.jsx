import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../utils/api";
import './ContactPage.css';

const SUBJECTS = [
  "שאלה כללית",
  "בעיה טכנית",
  "בעיה עם שיעור",
  "בעיה עם תשלום",
  "דיווח על משתמש",
  "אחר",
];

export default function ContactPage() {
  const { user } = useAuth();

  const [form, setForm] = useState({
    name:    user?.name  || "",
    email:   user?.email || "",
    subject: "",
    message: "",
  });

  const [errors, setErrors]     = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading]   = useState(false);

  function validate() {
    const e = {};
    if (!form.name.trim())    e.name    = "נא למלא שם";
    if (!form.email.trim())   e.email   = "נא למלא אימייל";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "אימייל לא תקין";
    if (!form.subject)        e.subject = "נא לבחור נושא";
    if (!form.message.trim()) e.message = "נא למלא הודעה";
    else if (form.message.trim().length < 10) e.message = "ההודעה קצרה מדי (לפחות 10 תווים)";
    return e;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const res = await api("/users/support", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setLoading(false);
      if (res.ok) {
        setSubmitted(true);
      } else {
        setErrors({ message: "שגיאה בשליחה, נסה שוב" });
      }
    } catch {
      setLoading(false);
      setErrors({ message: "לא ניתן להתחבר לשרת" });
    }
  }

  function handleReset() {
    setForm({ name: user?.name || "", email: user?.email || "", subject: "", message: "" });
    setErrors({});
    setSubmitted(false);
  }

  return (
    <div className="contact-page" dir="rtl">

      {/* ===== כותרת ===== */}
      <div className="contact-hero">
        <h1 className="contact-hero-title">צרו קשר</h1>
        <p className="contact-hero-sub">נשמח לעזור! מלאו את הטופס ונחזור אליכם בהקדם.</p>
      </div>

      <div className="contact-layout">

        {/* ===== פרטי יצירת קשר ===== */}
        <aside className="contact-info-col">
          <div className="contact-info-card">
            <h2 className="contact-info-title">פרטי יצירת קשר</h2>

            <div className="contact-info-item">
              <span className="contact-info-icon">📧</span>
              <div>
                <div className="contact-info-label">אימייל</div>
                <div className="contact-info-value">support@tutorsite.co.il</div>
              </div>
            </div>

            <div className="contact-info-item">
              <span className="contact-info-icon">📞</span>
              <div>
                <div className="contact-info-label">טלפון</div>
                <div className="contact-info-value">03-1234567</div>
              </div>
            </div>

            <div className="contact-info-item">
              <span className="contact-info-icon">🕐</span>
              <div>
                <div className="contact-info-label">שעות פעילות</div>
                <div className="contact-info-value">א׳–ה׳ · 09:00–18:00</div>
              </div>
            </div>

            <div className="contact-info-item">
              <span className="contact-info-icon">📍</span>
              <div>
                <div className="contact-info-label">כתובת</div>
                <div className="contact-info-value">תל אביב, ישראל</div>
              </div>
            </div>
          </div>
        </aside>

        {/* ===== טופס יצירת קשר ===== */}
        <main className="contact-form-col">
          {submitted ? (
            <div className="contact-success">
              <div className="contact-success-icon">✅</div>
              <h2>ההודעה נשלחה!</h2>
              <p>תודה שפנית אלינו, {form.name}. נחזור אליך לכתובת <strong>{form.email}</strong> בהקדם.</p>
              <button className="btn-primary" onClick={handleReset}>שלח הודעה נוספת</button>
            </div>
          ) : (
            <form className="contact-form" onSubmit={handleSubmit} noValidate>

              {/* שם */}
              <div className="contact-field">
                <label className="contact-label">שם מלא</label>
                <input
                  className={`contact-input ${errors.name ? "contact-input-error" : ""}`}
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="הכנס שם מלא"
                />
                {errors.name && <small className="contact-error">{errors.name}</small>}
              </div>

              {/* אימייל */}
              <div className="contact-field">
                <label className="contact-label">אימייל</label>
                <input
                  className={`contact-input ${errors.email ? "contact-input-error" : ""}`}
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="example@email.com"
                  dir="ltr"
                />
                {errors.email && <small className="contact-error">{errors.email}</small>}
              </div>

              {/* נושא */}
              <div className="contact-field">
                <label className="contact-label">נושא הפנייה</label>
                <select
                  className={`contact-input ${errors.subject ? "contact-input-error" : ""}`}
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                >
                  <option value="">בחר נושא...</option>
                  {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                {errors.subject && <small className="contact-error">{errors.subject}</small>}
              </div>

              {/* הודעה */}
              <div className="contact-field">
                <label className="contact-label">הודעה</label>
                <textarea
                  className={`contact-input contact-textarea ${errors.message ? "contact-input-error" : ""}`}
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  rows={5}
                  placeholder="כתוב את הודעתך כאן..."
                  style={{ resize: "none" }}
                />
                <div className="contact-char-count">{form.message.length} תווים</div>
                {errors.message && <small className="contact-error">{errors.message}</small>}
              </div>

              <button type="submit" className="btn-primary contact-submit-btn" disabled={loading}>
                {loading ? "שולח..." : "שלח הודעה ✉️"}
              </button>

            </form>
          )}
        </main>

      </div>

    </div>
  );
}
