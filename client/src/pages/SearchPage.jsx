// ============================================================
// SearchPage.jsx — עמוד חיפוש חונכים
// מה עושה: מציג רשימת כרטיסי חונכים עם סינון לפי שם / מקצוע / סוג שיעור
// שני מצבים:
//   1. אין חיפוש שם → GET /users/tutors (חונכים עם שיעורים פתוחים)
//   2. יש חיפוש שם  → GET /users/search?q=... (כל המשתמשים לפי שם)
// קשורים: TutorCard.jsx (מציג כל כרטיס), api.js (קריאות שרת)
// ============================================================

import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import TutorCard from "../components/TutorCard";
import { api } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import './SearchPage.css';

export default function SearchPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // רשימת חונכים עם שיעורים פתוחים — נטענת פעם אחת בכניסה לעמוד
  const [tutors,        setTutors]        = useState([]);
  // תוצאות חיפוש לפי שם — מתעדכנת בעת הקלדה
  const [searchResults, setSearchResults] = useState([]);
  const [search,        setSearch]        = useState(searchParams.get("subject") ? "" : "");
  const [subjectFilter, setSubjectFilter] = useState(searchParams.get("subject") || "");
  const [modeFilter,    setModeFilter]    = useState("");
  const [cityFilter,    setCityFilter]    = useState("");
  const [majorFilter,   setMajorFilter]   = useState("");
  const [searching,     setSearching]     = useState(false);

  // טעינת חונכים עם שיעורים פתוחים — בסיס הרשימה כשאין חיפוש
  useEffect(() => {
    api("/users/tutors").then(r => r.json()).then(data => {
      if (Array.isArray(data)) setTutors(data);
    });
  }, []);

  // חיפוש לפי שם — קורא ל-GET /users/search?q=... בכל שינוי בשדה החיפוש
  useEffect(() => {
    if (!search.trim() || search.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    api(`/users/search?q=${encodeURIComponent(search.trim())}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setSearchResults(data);
        setSearching(false);
      })
      .catch(() => setSearching(false));
  }, [search]);

  // בסיס הרשימה: אם יש טקסט בחיפוש — תוצאות החיפוש, אחרת — חונכים עם שיעורים פתוחים
  const baseList = search.trim().length >= 2 ? searchResults : tutors;

  // סינון נוסף על הרשימה הבסיסית: מקצוע + סוג שיעור + עיר + מגמה
  const filtered = baseList.filter(t => {
    if (subjectFilter && !t.subjects?.includes(subjectFilter)) return false;
    if (cityFilter    && t.city  !== cityFilter)  return false;
    if (majorFilter   && t.major !== majorFilter) return false;

    if (modeFilter) {
      const hasMode = t.openLessons?.some(l =>
        l.lessonMode === modeFilter || l.lessonMode === "both"
      );
      if (!hasMode) return false;
    }

    return true;
  }).sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));

  const allSubjects = [...new Set(tutors.flatMap(t => t.subjects || []))].sort();
  const allCities   = [...new Set(tutors.map(t => t.city).filter(Boolean))].sort();
  const allMajors   = [...new Set(tutors.map(t => t.major).filter(Boolean))].sort();

  return (
    <div className="search-page-bg">
    <div className="search-page" dir="rtl">
      <h2>מצא חונך</h2>
      <p>חפש חונכים לפי שם, מקצוע או סוג שיעור</p>

      <div className="search-bar">
        <div className="search-filters-row">

          {/* חיפוש לפי שם — מחפש את כל המשתמשים ב-DB */}
          <input
            type="text"
            className="form-control"
            placeholder="חפש לפי שם..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          {/* סינון לפי מקצוע — עובד על הרשימה הנוכחית */}
          <select
            className="form-select"
            value={subjectFilter}
            onChange={e => setSubjectFilter(e.target.value)}
          >
            <option value="">כל המקצועות</option>
            {allSubjects.map(s => <option key={s} value={s}>{s}</option>)}
          </select>

          {/* סינון לפי עיר */}
          <select
            className="form-select"
            value={cityFilter}
            onChange={e => setCityFilter(e.target.value)}
          >
            <option value="">כל הערים</option>
            {allCities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          {/* סינון לפי מגמה */}
          <select
            className="form-select"
            value={majorFilter}
            onChange={e => setMajorFilter(e.target.value)}
          >
            <option value="">כל המגמות</option>
            {allMajors.map(m => <option key={m} value={m}>{m}</option>)}
          </select>

          {/* סינון לפי סוג שיעור — עובד רק על חונכים עם שיעורים פתוחים */}
          <select
            className="form-select"
            value={modeFilter}
            onChange={e => setModeFilter(e.target.value)}
          >
            <option value="">כל סוגי השיעור</option>
            <option value="zoom">זום 💻</option>
            <option value="frontal">פרונטלי 🏫</option>
            <option value="both">זום / פרונטלי 🔀</option>
          </select>

        </div>
      </div>

      {searching && <p style={{ textAlign: "center", color: "var(--text-muted)", marginTop: 20 }}>מחפש...</p>}

      {!searching && filtered.length === 0 ? (
        <div className="search-empty">
          <div style={{ fontSize: 40, marginBottom: 10 }}>🔍</div>
          <p>לא נמצאו חונכים התואמים את החיפוש</p>
          <button
            className="btn-secondary"
            style={{ marginTop: 12 }}
            onClick={() => { setSearch(""); setSubjectFilter(""); setModeFilter(""); setCityFilter(""); setMajorFilter(""); }}
          >
            נקה סינונים
          </button>
        </div>
      ) : (
        !searching && (
          <div className="tutors-grid mt-4">
            {filtered.map(tutor => (
              <TutorCard key={tutor._id} tutor={tutor} />
            ))}
          </div>
        )
      )}

    </div>
    </div>
  );
}
