import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLessons } from "../context/LessonsContext";
import './TutorProfile.css';
import './ProfilePage.css';

function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString("he-IL", { day: "2-digit", month: "2-digit", year: "2-digit" });
}

function isUpcoming(lesson) {
    return lesson.status !== "cancelled" && new Date(lesson.date) >= new Date();
}

function isDone(lesson) {
    return lesson.status !== "cancelled" && new Date(lesson.date) < new Date();
}

export default function ProfilePage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { tutorLessons, studentLessons } = useLessons();

    if (!user) {
        return (
            <div className="prof-page" dir="rtl">
                <div className="prof-empty" style={{ marginTop: 60 }}>
                    <p>יש להתחבר כדי לצפות בפרופיל</p>
                    <button className="btn-primary" onClick={() => navigate("/login")}>התחברות</button>
                </div>
            </div>
        );
    }

    const open      = tutorLessons.filter(l => l.status === "open");
    const booked    = tutorLessons.filter(l => l.status === "booked");
    const confirmed = tutorLessons.filter(l => l.status === "confirmed");
    const upcoming  = studentLessons.filter(isUpcoming);
    const done      = studentLessons.filter(isDone);
    const totalLessons = tutorLessons.length + studentLessons.length;

    return (
        <div className="prof-page" dir="rtl">

            {/* HERO */}
            <div className="prof-hero-card">
                <div className="prof-avatar-wrap">
                    {user.photo
                        ? <img src={user.photo} alt="פרופיל" className="prof-avatar-img" />
                        : <div className="prof-avatar-initials">{user.name?.charAt(0)?.toUpperCase() || "?"}</div>
                    }
                </div>

                <div className="prof-hero-info">
                    <h1 className="prof-hero-name">{user.name || "—"}</h1>

                    <div className="prof-details-grid">
                        {user.email && (
                            <div className="prof-detail">
                                <span className="prof-detail-icon">✉️</span>
                                <span>{user.email}</span>
                            </div>
                        )}
                        {user.phone && (
                            <div className="prof-detail">
                                <span className="prof-detail-icon">📞</span>
                                <span>{user.phone}</span>
                            </div>
                        )}
                        {user.city && (
                            <div className="prof-detail">
                                <span className="prof-detail-icon">📍</span>
                                <span>{user.city}</span>
                            </div>
                        )}
                        {user.subjects?.length > 0 && (
                            <div className="prof-detail">
                                <span className="prof-detail-icon">📚</span>
                                <span>התמחות: {user.subjects.join(", ")}</span>
                            </div>
                        )}
                        {user.hourlyRate && (
                            <div className="prof-detail">
                                <span className="prof-detail-icon"></span>
                                <span>₪{user.hourlyRate} לשעה</span>
                            </div>
                        )}
                    </div>
                </div>

                <button className="prof-edit-btn" onClick={() => navigate("/edit-profile")}>
                     ערוך פרופיל ✏️
                </button>
            </div>

            {/* ABOUT */}
            <div className="profile-section profile-about">
                <h3> אודות 📖</h3>
                <p>{user.about || "ספר על עצמך, הניסיון שלך, ושיטת ההוראה, בעריכת פרופיל למעלה."}</p>
            </div>

            {/* COURSES */}
            {user.courses?.length > 0 && (
                <div className="profile-section">
                    <h3>קורסים שאני מציע 📚</h3>
                    <div className="courses-grid">
                        {user.courses.map(course => (
                            <div key={course} className="course-item">
                                <span className="course-dot"></span>
                                {course}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* STATS */}
            <div className="prof-stats-row">
                <div className="prof-stat">
                    <div className="prof-stat-value">{totalLessons}</div>
                    <div className="prof-stat-label">סה״כ שיעורים</div>
                </div>

                <div className="prof-stat prof-stat-accent">
                    <div className="prof-stat-value">{open.length}</div>
                    <div className="prof-stat-label">שיעורים פתוחים</div>
                </div>

                <div className="prof-stat">
                    <div className="prof-stat-value">{booked.length}</div>
                    <div className="prof-stat-label">שיעורים שהוזמנו</div>
                </div>

                <div className="prof-stat">
                    <div className="prof-stat-value">{confirmed.length}</div>
                    <div className="prof-stat-label">שיעורים שאושרו</div>
                </div>

                <div className="prof-stat">
                    <div className="prof-stat-value">{upcoming.length}</div>
                    <div className="prof-stat-label">שיעורים קרובים</div>
                </div>

                <div className="prof-stat">
                    <div className="prof-stat-value">{done.length}</div>
                    <div className="prof-stat-label">שיעורים שהושלמו</div>
                </div>
            </div>

            {/* שיעורים כחונך */}
            <section className="prof-section">
                <div className="prof-section-header">
                    <h2 className="prof-section-title"> השיעורים שלי (חונך) 📋</h2>
                    <button className="btn-secondary prof-manage-btn" onClick={() => navigate("/tutor-panel")}>
                        ניהול שיעורים
                    </button>
                </div>

                {tutorLessons.length === 0 ? (
                    <p style={{ fontSize: 14, color: "var(--text-muted)" }}>עדיין לא פתחת שיעורים.</p>
                ) : (
                    <div className="prof-lessons-list">
                        {tutorLessons.map(l => (
                            <div key={l._id} className="prof-lesson-item">
                                <div className="prof-lesson-main">
                                    <div className="prof-lesson-subject">{l.title}</div>
                                    <div className="prof-lesson-meta">
                                        {l.subject} · {formatDate(l.date)} · ₪{l.price}
                                        {l.studentId?.name && <span> · 👤 {l.studentId.name}</span>}
                                    </div>
                                </div>
                                <span className={`lesson-badge ${
                                    l.status === "open"      ? "badge-upcoming" :
                                    l.status === "booked"    ? "badge-booked"   : "badge-done"
                                }`}>
                                    {l.status === "open" ? "פתוח" : l.status === "booked" ? "הוזמן" : "אושר"}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* שיעורים כתלמיד */}
            <section className="prof-section">
                <div className="prof-section-header">
                    <h2 className="prof-section-title"> שיעורים שלי (תלמיד) 📅</h2>
                    <button className="btn-secondary prof-manage-btn" onClick={() => navigate("/dashboard")}>
                        ניהול שיעורים
                    </button>
                </div>

                {studentLessons.length === 0 ? (
                    <p style={{ fontSize: 14, color: "var(--text-muted)" }}>עדיין לא הזמנת שיעורים.</p>
                ) : (
                    <div className="prof-lessons-list">
                        {studentLessons.map(l => (
                            <div key={l._id} className="prof-lesson-item">
                                <div className="prof-lesson-main">
                                    <div className="prof-lesson-subject">{l.subject}</div>
                                    <div className="prof-lesson-meta">עם {l.tutorId?.name || "חונך"} · {formatDate(l.date)}</div>
                                </div>
                                <span className={`lesson-badge ${isUpcoming(l) ? "badge-upcoming" : "badge-done"}`}>
                                    {isUpcoming(l) ? "קרוב" : "הושלם"}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </section>

        </div>
    );
}
