import { useState, useRef, useEffect } from "react";
import { FaSearch } from "react-icons/fa";
import './SearchBar.css';

export default function SearchBar() {
  // האם סרגל החיפוש פתוח או סגור
  const [open, setOpen] = useState(false);

  // ערך שדה החיפוש
  // [SERVER] בעתיד: כשהמשתמש מקליד → GET /api/tutors?search=value (debounce מומלץ)
  const [value, setValue] = useState("");

  // ref לשדה הקלט — לפוקוס אוטומטי בפתיחה
  const inputRef = useRef(null);

  // ref לכל הקומפוננטה — לזיהוי קליק מחוץ לאזור
  const containerRef = useRef(null);

  // מפקס את שדה הקלט כשהחיפוש נפתח
  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  // סוגר את החיפוש בלחיצה מחוץ לקומפוננטה
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={`search-container ${open ? "search-open" : ""}`} ref={containerRef}>

      {/* כפתור סמל זכוכית המגדלת — פותח/סוגר את שדה החיפוש */}
      <button
        className="search-icon-btn"
        onClick={() => setOpen(prev => !prev)}
        aria-label="חיפוש"
        type="button"
      >
        <FaSearch />
      </button>

      {/* שדה החיפוש — מוצג רק כשהסרגל פתוח (מונפש ב-CSS) */}
      {/* [SERVER] בעתיד: onChange → GET /api/tutors?search=value */}
      <input
        ref={inputRef}
        type="text"
        placeholder="מה תרצו ללמוד?"
        value={value}
        onChange={e => setValue(e.target.value)}
        className="search-input"
      />

    </div>
  );
}
