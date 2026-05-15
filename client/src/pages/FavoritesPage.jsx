import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useFavorites } from "../context/FavoritesContext";
import TutorCard from "../components/TutorCard";
import './FavoritesPage.css';

export default function FavoritesPage() {
  const { user } = useAuth();
  const { favoriteTutors, loadingFavorites, fetchFavorites } = useFavorites();

  useEffect(() => {
    fetchFavorites();
  }, []);
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="fav-page" dir="rtl">
        <div className="fav-empty">
          <div className="fav-empty-icon">🔒</div>
          <h2>יש להתחבר כדי לראות חונכים מועדפים</h2>
          <button className="btn-primary" onClick={() => navigate("/login")}>
            התחברות
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fav-page" dir="rtl">

      {/* כותרת */}
      <div className="fav-hero">
        <h1 className="fav-hero-title">המועדפים עליי</h1>
      </div>

      {/* רשימה ריקה */}
      {!loadingFavorites && favoriteTutors.length === 0 && (
        <div className="fav-empty">
          <div className="fav-empty-icon" style={{ display: "flex", justifyContent: "center" }}>
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </div>
          <h2>הרשימה ריקה</h2>
          <p>לחצו על הלב בכרטיס חונך או בפרופיל שלו כדי להוסיף אותו לכאן.</p>
          <button className="btn-primary" onClick={() => navigate("/searchteacher")}>
            חפש חונכים 🔍
          </button>
        </div>
      )}

      {/* כרטיסי חונכים מועדפים */}
      {!loadingFavorites && favoriteTutors.length > 0 && (
        <div className="fav-grid">
          {favoriteTutors.map(tutor => (
            <TutorCard key={tutor._id} tutor={tutor} />
          ))}
        </div>
      )}

    </div>
  );
}
