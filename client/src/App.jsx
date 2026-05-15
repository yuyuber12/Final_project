// ============================================================
// App.jsx — קומפוננטת השורש — ניתוב + עטיפת כל ה-Providers
// מה עושה: מגדיר את כל ה-routes של האפליקציה ומחבר את כל ה-Context Providers
// קשורים:
//   AuthContext     — ניהול משתמש מחובר (user, login, logout)
//   FavoritesContext — ניהול מועדפים (favoriteTutors, toggleFavorite)
//   ContactedContext — ניהול ספירת קשר עם חונכים (localStorage)
//   LessonsContext  — ניהול שיעורי החונך/תלמיד לדף הפרופיל
// ============================================================

import { useEffect } from "react"
import {BrowserRouter,Routes,Route,useLocation} from "react-router-dom"
import Header from './components/Header'
import { AuthProvider }      from './context/AuthContext'
import { FavoritesProvider } from './context/FavoritesContext'
import { ContactedProvider } from './context/ContactedContext'
import { LessonsProvider }   from './context/LessonsContext'
import './App.css'
import Page404         from './pages/Page404'
import Home            from './pages/Home'
import SearchPage      from './pages/SearchPage'
import Register        from "./pages/RegisterPage"
import Login           from './pages/LoginPage'
import TutorProfile    from './pages/TutorProfile'
import LeaveReview     from './pages/LeaveReview'
import Dashboard       from './pages/Dashboard'
import TutorPanel      from './pages/TutorPanel'
import EditProfile     from './pages/EditProfile'
import HelpPage        from './pages/HelpPage'
import ContactPage     from './pages/ContactPage'
import FavoritesPage   from './pages/FavoritesPage'
import ProfilePage     from './pages/ProfilePage'
import ForgotPassword  from './pages/ForgotPassword'
import ResetPassword   from './pages/ResetPassword'
import VerifyEmail     from './pages/VerifyEmail'
import ProjectsPage    from './pages/ProjectsPage'

const PAGE_CLASSES = {
  '/':             'page-home',
  '/dashboard':    'page-dashboard',
  '/edit-profile': 'page-edit-profile',
  '/favorites':    'page-favorites',
  '/help':         'page-help',
  '/contact':      'page-contact',
  '/profile':      'page-profile',
  '/tutor-panel':  'page-tutor-panel',
  '/register':     'page-register',
  '/login':        'page-login',
  '/searchteacher':'page-search',
  '/projects':     'page-projects',
};

function getPageClass(pathname) {
  if (PAGE_CLASSES[pathname]) return PAGE_CLASSES[pathname];
  if (pathname.startsWith('/tutor/') && pathname.includes('/review')) return 'page-review';
  if (pathname.startsWith('/tutor/')) return 'page-tutor-profile';
  if (pathname.startsWith('/profile/')) return 'page-tutor-profile';
  return 'page-home';
}

// AppContent — הקומפוננטה הפנימית שיש לה גישה ל-useLocation (חייבת להיות בתוך BrowserRouter)
function AppContent() {
  const { pathname } = useLocation();

  useEffect(() => {
    const block = (e) => { 
        if (e.target.tagName === "IMG") e.preventDefault(); 
    };
    document.addEventListener("contextmenu", block);
    return () => document.removeEventListener("contextmenu", block);
  }, []);

  return (
    // page-bg-wrapper + class ספציפי → מאפשר CSS לבחור תמונת רקע לפי עמוד
    <div className={`page-bg-wrapper ${getPageClass(pathname)}`}>
      <Header />
      <Routes>
        {/* דף בית — גלוי לאורחים, מועדף מחובר מועבר ל-SearchPage */}
        <Route path="/"              element={<Home />} />
        {/* חיפוש חונכים — טוען GET /users/tutors */}
        <Route path="/searchteacher" element={<SearchPage />} />
        {/* הרשמה — שולח POST /users */}
        <Route path="/register"      element={<Register />} />
        {/* התחברות — שולח POST /users/login */}
        <Route path="/login"         element={<Login />} />
        {/* פאנל תלמיד — מציג שיעורים מ-GET /lessons/student */}
        <Route path="/dashboard"     element={<Dashboard />} />
        {/* פאנל חונך — מציג שיעורים מ-GET /lessons/my, יוצר שיעורים */}
        <Route path="/tutor-panel"   element={<TutorPanel />} />
        {/* פרופיל חונך — טוען GET /users/:id, GET /lessons/tutor/:id, GET /reviews/:id */}
        <Route path="/tutor/:id"     element={<TutorProfile />} />
        <Route path="/profile/:id"   element={<TutorProfile />} />
        {/* כתיבת ביקורת — שולח POST /reviews/:tutorId */}
        <Route path="/tutor/:id/review"   element={<LeaveReview />} />
        {/* עריכת פרופיל — שולח PATCH /users/me */}
        <Route path="/edit-profile"  element={<EditProfile />} />
        <Route path="/help"          element={<HelpPage />} />
        <Route path="/contact"       element={<ContactPage />} />
        {/* מועדפים — טוען GET /users/favorites דרך FavoritesContext */}
        <Route path="/favorites"     element={<FavoritesPage />} />
        {/* פרופיל אישי — משתמש ב-LessonsContext (ללא קריאת API נוספת) */}
        <Route path="/profile"          element={<ProfilePage />} />
        <Route path="/forgot-password"  element={<ForgotPassword />} />
        <Route path="/reset-password"   element={<ResetPassword />} />
        <Route path="/verify-email"     element={<VerifyEmail />} />
        <Route path="/projects"         element={<ProjectsPage />} />
        <Route path="/*"                element={<Page404 />} />
      </Routes>
    </div>
  );
}

// App — עוטף את כל ה-Providers לפני BrowserRouter
// סדר החשוב: AuthProvider ראשון → שאר ה-Providers תלויים ב-useAuth()
function App() {
  return (
    <AuthProvider>
    <FavoritesProvider>
    <ContactedProvider>
    <LessonsProvider>
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
    </LessonsProvider>
    </ContactedProvider>
    </FavoritesProvider>
    </AuthProvider>
  )
}

export default App
