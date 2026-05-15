// ============================================================
// AuthContext.jsx — ניהול מצב המשתמש המחובר
// מה עושה: שומר את פרטי המשתמש וה-token בזיכרון ובlocalStorage
// קשורים: utils/api.js שולח את הטוקן בכל בקשה (header x-api-key)
//          App.jsx עוטף את כל האפליקציה עם AuthProvider
//          כל דף/קומפוננטה משתמש ב-useAuth() לבדוק מי מחובר
// ============================================================

import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // טעינה סינכרונית מ-localStorage — מונעת flash של "לא מחובר" ברענון
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // login — נקרא מ-LoginPage.jsx ו-RegisterPage.jsx אחרי תשובה מוצלחת מהשרת
  // שומר token ו-user ב-localStorage + מעדכן state
  function login(userData, token) {
    if (token) localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  }

  // logout — נקרא מ-Header.jsx (כפתור "התנתק")
  // מוחק token ו-user מ-localStorage ומאפס state
  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }

  // updateUser — נקרא מ-EditProfile.jsx אחרי שמירת פרופיל מוצלחת
  // מעדכן רק את השדות שהשתנו — שאר השדות נשמרים
  function updateUser(updatedData) {
    setUser(prev => {
      const updated = { ...prev, ...updatedData };
      localStorage.setItem("user", JSON.stringify(updated));
      return updated;
    });
  }

  // value — מה שזמין לכל קומפוננטה שקוראת ל-useAuth()
  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

// useAuth — hook נוח לשימוש בכל קומפוננטה
// שימוש: const { user, login, logout } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
