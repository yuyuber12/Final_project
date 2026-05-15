import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Header.css';
import { useAuth } from "../context/AuthContext";
import { useFavorites } from "../context/FavoritesContext";
import HeartIcon from './HeartIcon';

export default function Header() {
    const navigate  = useNavigate();
    const { user, logout } = useAuth();
    const { favorites } = useFavorites();

    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);

    // סגירה בלחיצה מחוץ לתפריט
    useEffect(() => {
        function handleClickOutside(e) {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    function handleLogout() {
        logout();
        setMenuOpen(false);
        navigate("/");
    }

    function goTo(path) {
        setMenuOpen(false);
        navigate(path);
    }

    // Avatar — תמונה או ראשית שם
    function Avatar({ size = 36 }) {
        if (user?.photo) {
            return (
                <img
                    src={user.photo}
                    alt="פרופיל"
                    style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover" }}
                />
            );
        }
        const initials = user?.name?.charAt(0)?.toUpperCase() || "?";
        return (
            <div className="hamburger-avatar-initials" style={{ width: size, height: size }}>
                {initials}
            </div>
        );
    }

    return (
        <header className="site-header">
            <div className="header-inner">

                {/* לוגו — שמאל */}
                <div className="logo">
                    <Link to="/searchteacher">
                        <img src="/images/Logo.png" alt="Logo" height="70" />
                    </Link>
                </div>

                {/* ניווט — ימין */}
                <nav className="header-nav">

                    {/* עזרה */}
                    <Link to="/help" className="header-link">עזרה</Link>

                    {/* חיפוש חונכים — לכולם (חונך רואה להשוואה בלבד) */}
                    <Link to="/searchteacher" className="header-link">חיפוש חונכים</Link>

                    {/* פרויקטים — רק למחוברים */}
                    {user && (
                        <Link to="/projects" className="header-link">הפרויקטים שלכם</Link>
                    )}

                    {/* מועדפים — רק לתלמיד מחובר */}
                    {user && (
                        <Link to="/favorites" className="header-link header-fav-link">
                            מועדפים
                            <HeartIcon filled={favorites.length > 0} size={16} />
                        </Link>
                    )}

                    {/* ===== המבורגר + פרופיל ===== */}
                    <div className="hamburger-wrap" ref={menuRef}>

                        {/* כפתור פתיחה */}
                        <button
                            className={`hamburger-btn ${menuOpen ? "hamburger-open" : ""}`}
                            onClick={() => setMenuOpen(o => !o)}
                            aria-label="תפריט"
                        >
                            {/* תמונת פרופיל / ראשית */}
                            {user ? (
                                <Avatar size={40} />
                            ) : (
                                <div className="hamburger-guest-icon">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="12" cy="8" r="4" />
                                        <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                                    </svg>
                                </div>
                            )}
                            {/* שלושה קווים */}
                            <div className="hamburger-lines">
                                <span /><span /><span />
                            </div>
                        </button>

                        {/* ===== תפריט Dropdown ===== */}
                        {menuOpen && (
                            <div className="hamburger-dropdown" dir="rtl">

                                {user ? (
                                    <>
                                        {/* כרטיס משתמש */}
                                        <div className="hd-user-card">
                                            <Avatar size={40} />
                                            <div className="hd-user-info">
                                                <div className="hd-user-name">{user.name}</div>
                                            </div>
                                        </div>

                                        <div className="hd-divider" />

                                        {/* פרופיל */}
                                        <button className="hd-item" onClick={() => goTo("/profile")}>
                                            <span className="hd-icon">
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                                                </svg>
                                            </span>
                                            פרופיל
                                        </button>

                                        {/* עריכת פרופיל */}
                                        <button className="hd-item" onClick={() => goTo("/edit-profile")}>
                                            <span className="hd-icon">
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                                </svg>
                                            </span>
                                            עריכת פרופיל
                                        </button>

                                        <button className="hd-item" onClick={() => goTo("/dashboard")}>
                                            <span className="hd-icon">
                                                 <svg
                                                    width="18"
                                                    height="18"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    >
                                                    <path d="M22 10L12 5 2 10l10 5 10-5z" />
                                                    <path d="M6 12v5c0 1.5 3 3 6 3s6-1.5 6-3v-5" />
                                                    </svg>
                                                </span>
                                           פאנל תלמיד
                                        </button>

                                       
                                            <button className="hd-item" onClick={() => goTo("/tutor-panel")}>
                                                <span className="hd-icon">
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                                        <line x1="16" y1="2" x2="16" y2="6" />
                                                        <line x1="8" y1="2" x2="8" y2="6" />
                                                        <line x1="3" y1="10" x2="21" y2="10" />
                                                    </svg>
                                                </span>
                                              פאנל מורה
                                            </button>
                                        
                                    
                                        {/* פרויקטים */}
                                        {/* צרו קשר */}
                                        <button className="hd-item" onClick={() => goTo("/contact")}>
                                            <span className="hd-icon">
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                                                    <polyline points="22,6 12,13 2,6" />
                                                </svg>
                                            </span>
                                            צרו קשר
                                        </button>

                                        <div className="hd-divider" />

                                        {/* התנתק */}
                                        <button className="hd-item hd-logout" onClick={handleLogout}>
                                            <span className="hd-icon">
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                                    <polyline points="16 17 21 12 16 7" />
                                                    <line x1="21" y1="12" x2="9" y2="12" />
                                                </svg>
                                            </span>
                                            התנתק
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        {/* אורח */}
                                        <button className="hd-item hd-login" onClick={() => goTo("/login")}>
                                            <span className="hd-icon">
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                                                    <polyline points="10 17 15 12 10 7" />
                                                    <line x1="15" y1="12" x2="3" y2="12" />
                                                </svg>
                                            </span>
                                            התחברות
                                        </button>

                                        <button className="hd-item" onClick={() => goTo("/contact")}>
                                            <span className="hd-icon">
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                                                    <polyline points="22,6 12,13 2,6" />
                                                </svg>
                                            </span>
                                            צרו קשר
                                        </button>

                                    </>
                                )}

                            </div>
                        )}
                    </div>

                </nav>
            </div>
        </header>
    );
}
