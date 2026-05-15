import { useNavigate } from 'react-router-dom';
import './TutorCard.css';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import HeartIcon from './HeartIcon';

const MODE_LABEL = { zoom: "זום 💻", frontal: "פרונטלי 🏫", both: "זום / פרונטלי 🔀" };

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("he-IL", { day: "2-digit", month: "2-digit", year: "2-digit" });
}
function formatTime(dateStr) {
  return new Date(dateStr).toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" });
}

export default function TutorCard({ tutor }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();

  const fav = isFavorite(tutor._id);

  function handleFav(e) {
    e.stopPropagation();
    if (!user) { navigate("/login"); return; }
    toggleFavorite(tutor._id);
  }

  const lessons = tutor.openLessons || [];

  return (
    <div className="tutor-card">

      <div className="tutor-header">
        <div className="avatar">
          {tutor.photo
            ? <img src={tutor.photo} alt={tutor.name} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} />
            : <span style={{ color: "#fff", fontWeight: 800, fontSize: 20 }}>{tutor.name?.charAt(0)?.toUpperCase() || "?"}</span>
          }
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h5>{tutor.name}</h5>
          {tutor.about
            ? <p className="desc">{tutor.about.length > 80 ? tutor.about.slice(0, 80) + "..." : tutor.about}</p>
            : <p className="desc" style={{ fontStyle: "italic", opacity: 0.6 }}>חונך ב-TutorConnect</p>
          }
        </div>
        <div className="tutor-header-actions">
          <span className="rating">{tutor.rating ?? 0} ⭐</span>
          {user?._id !== tutor._id && (
            <button
              className={`fav-heart-btn ${fav ? "fav-heart-active" : ""}`}
              onClick={handleFav}
              aria-label={fav ? "הסר ממועדפים" : "הוסף למועדפים"}
              title={fav ? "הסר ממועדפים" : "הוסף למועדפים"}
            >
              <HeartIcon filled={fav} size={18} />
            </button>
          )}
        </div>
      </div>

      {/* מידע כללי — עיר ומחיר */}
      <div className="tutor-card-meta">
        {tutor.city && <span className="tutor-meta-item">📍 {tutor.city}</span>}
        {tutor.hourlyRate && <span className="tutor-meta-item">₪{tutor.hourlyRate} / שעה</span>}
        {tutor.reviewCount > 0 && <span className="tutor-meta-item">💬 {tutor.reviewCount} ביקורות</span>}
      </div>

      {tutor.subjects?.length > 0 && (
        <div className="tutor-subjects">
          {tutor.subjects.map((sub, i) => (
            <span key={i} className="tag">{sub}</span>
          ))}
        </div>
      )}

      {/* שיעורים פתוחים */}
      {lessons.length > 0 ? (
        <div className="tutor-card-lessons">
          {lessons.map(l => (
            <div key={l._id} className="tutor-card-lesson-row">
              <span className="lesson-row-title">{l.title}</span>
              <div className="lesson-row-details">
                <span>₪{l.price}</span>
                <span>📅 {formatDate(l.date)}</span>
                <span>🕐 {formatTime(l.date)}</span>
                <span>{MODE_LABEL[l.lessonMode] || l.lessonMode}</span>
              </div>
              {l.notes && <p className="lesson-row-notes">{l.notes}</p>}
            </div>
          ))}
        </div>
      ) : (
        <div className="tutor-no-lessons">
          אין שיעורים פתוחים כרגע — ניתן ליצור קשר דרך הפרופיל
        </div>
      )}

      <div className="tutor-footer">
        <button
          className="btn-view"
          onClick={() => user ? navigate(`/tutor/${tutor._id}`) : navigate("/login")}
        >
          צפה בפרופיל
        </button>
      </div>

    </div>
  );
}
