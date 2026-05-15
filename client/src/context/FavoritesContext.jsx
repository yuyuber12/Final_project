import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { api } from "../utils/api";

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const [favoriteTutors, setFavoriteTutors] = useState([]);
  const [loadingFavorites, setLoadingFavorites] = useState(false);

  const fetchFavorites = useCallback(async () => {
    if (!user) { setFavoriteTutors([]); return; }
    setLoadingFavorites(true);
    try {
      const res = await api("/users/favorites");
      if (res.ok) {
        const data = await res.json();
        setFavoriteTutors(data);
      }
    } catch {
      setFavoriteTutors([]);
    }
    setLoadingFavorites(false);
  }, [user?._id]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const favorites = favoriteTutors.map(t => String(t._id));

  function isFavorite(tutorId) {
    return favorites.includes(String(tutorId));
  }

  async function toggleFavorite(tutorId) {
    const id = String(tutorId);
    const alreadyFav = isFavorite(id);

    // עדכון אופטימיסטי
    if (alreadyFav) {
      setFavoriteTutors(prev => prev.filter(t => String(t._id) !== id));
    } else {
      setFavoriteTutors(prev => [...prev, { _id: id }]);
    }

    try {
      const method = alreadyFav ? "DELETE" : "POST";
      await api(`/users/favorites/${id}`, { method });
      // לאחר שינוי — טעינה מחדש כדי לקבל את הנתונים המלאים
      if (!alreadyFav) await fetchFavorites();
    } catch {
      // במקרה של שגיאה — חזרה למצב הקודם
      await fetchFavorites();
    }
  }

  return (
    <FavoritesContext.Provider value={{ favorites, favoriteTutors, loadingFavorites, isFavorite, toggleFavorite, fetchFavorites }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  return useContext(FavoritesContext);
}
