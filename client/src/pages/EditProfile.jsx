import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../utils/api";
import './EditProfile.css';

// רשימת מקצועות זמינים לבחירת חונך
const SUBJECTS = [
  "מתמטיקה", "פיזיקה", "כימיה", "ביולוגיה",
  "תכנות", "פיתוח Web", "Python", "JavaScript",
  "אנגלית", "עברית", "היסטוריה", "גיאוגרפיה",
  "הנדסת חשמל", "הנדסת מכונות", "תוכנה", "אחר",
];

// מגמות לימוד — אוניברסיטת אריאל ומוסדות אחרים
const MAJORS = [
  "הנדסת תוכנה",
  "מדעי המחשב",
  "הנדסת חשמל",
  "הנדסת מכונות",
  "הנדסת תעשייה וניהול",
  "הנדסה אזרחית",
  "הנדסה כימית",
  "מתמטיקה",
  "פיזיקה",
  "כימיה",
  "ביולוגיה",
  "ביואינפורמטיקה",
  "כלכלה",
  "מינהל עסקים",
  "חשבונאות",
  "מדע המדינה",
  "פסיכולוגיה",
  "תקשורת",
  "סוציולוגיה",
  "היסטוריה",
  "אנגלית",
  "אדריכלות",
  "משפטים",
  "רפואה",
  "סיעוד",
  "אופטומטריה",
  "פרמקולוגיה",
  "גיאוגרפיה וסביבה",
  "אחר",
];

async function uploadImage(file) {
  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", "my_uploads_finalProject");
  const res = await fetch("https://api.cloudinary.com/v1_1/dze0kdpyg/image/upload", {
    method: "POST",
    body: data,
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.error?.message || "Upload failed");
  return result.secure_url;
}

export default function EditProfile() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [photoFile, setPhotoFile] = useState(null);
    // מציג אזהרה אם המחיר גבוה מ-80 ₪
  const [priceWarning, setPriceWarning] = useState(false);
  // ref לשדה הקלט המוסתר של בחירת קובץ תמונה
  const fileInputRef = useRef(null);

  // state לכל שדות הטופס — מאוכלסים בהתחלה מנתוני המשתמש הנוכחי
  const [form, setForm] = useState({
    name:        user?.name        || "",
    phone:       user?.phone       || "",
    about:       user?.about       || "",
    subjects:    user?.subjects    || [],
    city:        user?.city        || "",
    institution: user?.institution || "",
    major:       user?.major       || "",
    courses:     user?.courses     || [],
    projects:    user?.projects    || [],
  });
  const [courseInput, setCourseInput] = useState("");

  // state לתצוגה מקדימה של תמונת הפרופיל (base64 או null)
  const [photoPreview, setPhotoPreview] = useState(user?.photo || null);

  // state שמציג את הודעת "נשמר בהצלחה" אחרי שמירה
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (name === "hourlyRate") setPriceWarning(Number(value) > 80);
  }

  function handlePhotoChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = ev => setPhotoPreview(ev.target.result);
    reader.readAsDataURL(file);
  }

  // בודק אם אחד מהשדות שונה לעומת הנתונים המקוריים של המשתמש
  // אם לא השתנה כלום — לא מבצע שמירה
  function toggleSubject(s) {
    setForm(f => ({
      ...f,
      subjects: f.subjects.includes(s)
        ? f.subjects.filter(x => x !== s)
        : [...f.subjects, s],
    }));
  }

  function hasChanged() {
    const fields = ["name", "phone", "about", "hourlyRate", "city", "institution", "major"];
    const formChanged = fields.some(f => form[f] !== (user?.[f] ?? ""));
    const subjectsChanged = JSON.stringify(form.subjects) !== JSON.stringify(user?.subjects ?? []);
    const photoChanged = photoPreview !== (user?.photo || null);
    return formChanged || subjectsChanged || photoChanged;
  }

  async function handleSave(e) {
    e.preventDefault();

    let photoUrl = user?.photo || "";
    if (photoFile) {
      try {
        photoUrl = await uploadImage(photoFile);
      } catch (err) {
        alert("שגיאה בהעלאת התמונה: " + err.message);
        return;
      }
    }

    try {
      const res = await api("/users/me", {
        method: "PATCH",
        body: JSON.stringify({ ...form, photo: photoUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveError(typeof data.err === "string" ? data.err : "שגיאה בשמירה");
        return;
      }
      setSaveError("");
      updateUser({ ...data, photo: photoUrl });
      setSaved(true);
      setTimeout(() => navigate("/profile"), 1500);
    } catch {
      alert("לא ניתן להתחבר לשרת");
    }
  }
  

  // אם המשתמש לא מחובר — הצג הודעה עם כפתור לדף התחברות
  if (!user) {
    return (
      <div className="edit-profile-page">
        <h3>יש להתחבר קודם.</h3>
        <button className="btn-primary" onClick={() => navigate("/login")}>
          התחברות
        </button>
      </div>
    );
  }

  return (
    <div className="edit-profile-page">
      <div className="edit-profile-card">
        <h2>עריכת פרופיל</h2>

        <form onSubmit={handleSave}>

          {/* ===== תמונת פרופיל ===== */}
          <div className="profile-photo-section">
            {/* לחיצה על העיגול פותחת את בורר הקבצים */}
            <div
              className="profile-photo-circle"
              onClick={() => fileInputRef.current.click()}
              title="לחץ להחלפת תמונה"
            >
              {photoPreview ? (
                <img src={photoPreview} alt="תמונת פרופיל" />
              ) : (
                <span className="profile-photo-placeholder">
                  {form.name ? form.name.charAt(0).toUpperCase() : "?"}
                </span>
              )}
              <div className="photo-overlay">📷</div>
            </div>

            {/* שדה קלט קובץ מוסתר — נפתח ע"י לחיצה על העיגול */}
            {/* [SERVER] קובץ זה יועלה ל-API בעת שמירה */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handlePhotoChange}
            />
            <p className="photo-hint">לחץ על התמונה לשינוי</p>
            {photoPreview && (
              <button
                type="button"
                className="btn-remove-photo"
                onClick={() => setPhotoPreview(null)}
              >
                הסר תמונה
              </button>
            )}
          </div>

          {/* ===== שדות טופס בסיסיים ===== */}

          <div className="form-field">
            <label>שם מלא</label>
            <input name="name" value={form.name} onChange={handleChange} placeholder="שם מלא" />
          </div>

          <div className="form-field">
            <label>טלפון</label>
            <input name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="050-0000000" />
          </div>

          <div className="form-field">
            <label>עיר מגורים</label>
            <input name="city" value={form.city} onChange={handleChange} placeholder="תל אביב" />
          </div>

          <div className="form-field">
            <label>מוסד לימודים</label>
            <input name="institution" value={form.institution} onChange={handleChange} placeholder="לדוגמה: אוניברסיטת אריאל" />
          </div>

          <div className="form-field">
            <label>מגמה / תחום לימוד</label>
            <select name="major" value={form.major} onChange={handleChange}>
              <option value="">בחר מגמה...</option>
              {MAJORS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

              <div className="form-field">
                <label>התמחויות (ניתן לבחור מספר)</label>
                <div className="subjects-picker">
                  {SUBJECTS.map(s => (
                    <button
                      key={s}
                      type="button"
                      className={`subject-pick-btn ${form.subjects.includes(s) ? "subject-pick-active" : ""}`}
                      onClick={() => toggleSubject(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-field">
                <label>אודות (ביוגרפיה)</label>
                <textarea
                  name="about"
                  value={form.about}
                  onChange={handleChange}
                  placeholder="ספר על עצמך, הניסיון שלך, ושיטת ההוראה..."
                  rows={4}
                  style={{ resize: "none" }}
                />
              </div>

          <>
              <div className="form-field">
                <label>קורסים / שיעורים שאתה מציע</label>
                <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                  <input
                    value={courseInput}
                    onChange={e => setCourseInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const trimmed = courseInput.trim();
                        if (trimmed && !form.courses.includes(trimmed)) {
                          setForm(f => ({ ...f, courses: [...f.courses, trimmed] }));
                        }
                        setCourseInput("");
                      }
                    }}
                    placeholder='לדוגמה: "חשבון דיפרנציאלי" — Enter להוספה'
                  />
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {form.courses.map(c => (
                    <span
                      key={c}
                      className="subject-pick-btn subject-pick-active"
                      style={{ cursor: "pointer" }}
                      onClick={() => setForm(f => ({ ...f, courses: f.courses.filter(x => x !== c) }))}
                    >
                      {c} ✕
                    </span>
                  ))}
                </div>
              </div>
          </>

          {/* ===== פרויקטים / קישורים אישיים ===== */}
          <div className="form-field">
            <label>פרויקטים שלי (קישורים אישיים)</label>
            {form.projects.map((p, i) => (
              <div key={i} className="project-input-row">
                <input
                  dir="ltr"
                  placeholder="קישור (https://...)"
                  value={p.url}
                  onChange={e => {
                    const updated = form.projects.map((item, j) => j === i ? { ...item, url: e.target.value } : item);
                    setForm(f => ({ ...f, projects: updated }));
                  }}
                />
                <input
                  placeholder="תיאור הקישור"
                  value={p.description}
                  onChange={e => {
                    const updated = form.projects.map((item, j) => j === i ? { ...item, description: e.target.value } : item);
                    setForm(f => ({ ...f, projects: updated }));
                  }}
                />
                <button
                  type="button"
                  className="btn-remove-project"
                  onClick={() => setForm(f => ({ ...f, projects: f.projects.filter((_, j) => j !== i) }))}
                >✕</button>
              </div>
            ))}
            <button
              type="button"
              className="btn-secondary btn-add-project"
              onClick={() => setForm(f => ({ ...f, projects: [...f.projects, { url: "", description: "" }] }))}
            >
              + הוסף קישור
            </button>
          </div>

          <div className="edit-profile-actions">
            {/* [SERVER] כפתור שמירה — יפעיל PATCH /api/users/me */}
            {/* מופעל רק אם משהו השתנה (hasChanged) */}
            <button type="submit" className="btn-primary">
               שמור שינויים 💾
            </button>

            {/* כפתור ביטול — חוזר לדף הקודם ללא שמירה */}
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate(-1)}
            >
              ביטול
            </button>
          </div>

          {saveError && (
            <div style={{ color: "#e74c3c", fontSize: 13, marginTop: 8, textAlign: "center" }}>{saveError}</div>
          )}

          {/* מוצג 1.5 שניות לאחר שמירה מוצלחת, אז מנווט לדשבורד */}
          {saved && (
            <div className="profile-saved-banner">✅ הפרופיל נשמר בהצלחה!</div>
          )}

        </form>
      </div>

    </div>
  );
}
