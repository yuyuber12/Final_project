import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useFavorites } from "../context/FavoritesContext";
import { useContacted } from "../context/ContactedContext";
import { api } from "../utils/api";
import './TutorProfile.css';
import HeartIcon from "../components/HeartIcon";

export default function TutorProfile() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { isFavorite, toggleFavorite } = useFavorites();
    const { contactCount, markContacted, confirmContactedLesson, getBookedLessonIds } = useContacted();

    const [tutor, setTutor] = useState(null);
    const [lessons, setLessons] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    const fav = isFavorite(id);
    const msgCount = contactCount(id);

    const [showContact, setShowContact] = useState(false);
    const [contactMsg, setContactMsg] = useState("");
    const [contactSent, setContactSent] = useState(false);
    const [selectedLesson, setSelectedLesson] = useState(null);
    const [bookError, setBookError] = useState("");

    useEffect(() => {
        setLoading(true);
        Promise.all([
            api(`/users/${id}`).then(r => r.json()),
            api(`/lessons/tutor/${id}`).then(r => r.json()),
            api(`/reviews/${id}`).then(r => r.json()),
        ]).then(([userData, lessonsData, reviewsData]) => {
            if (userData && !userData.err) setTutor(userData);
            if (Array.isArray(lessonsData)) {
                setLessons(lessonsData);
                // בדוק מיד אם שיעורים שהוזמנו נמחקו — שחרר חריץ
                const bookedIds = getBookedLessonIds(id);
                bookedIds.forEach(lessonId => {
                    const found = lessonsData.find(l => l._id === lessonId);
                    if (!found || found.status !== "booked") {
                        confirmContactedLesson(id, lessonId);
                    }
                });
            }
            if (Array.isArray(reviewsData)) setReviews(reviewsData);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, [id]);

    // polling — מרענן שיעורים כל 25 שניות + בודק אם שיעורים מוזמנים נמחקו
    useEffect(() => {
        const interval = setInterval(() => {
            api(`/lessons/tutor/${id}`).then(r => r.json()).then(data => {
                if (!Array.isArray(data)) return;
                setLessons(data);
                // אם שיעור שהוזמן נמחק או חזר לפתוח — שחרר את החריץ
                const bookedIds = getBookedLessonIds(id);
                bookedIds.forEach(lessonId => {
                    const found = data.find(l => l._id === lessonId);
                    if (!found || found.status !== "booked") {
                        confirmContactedLesson(id, lessonId);
                    }
                });
            }).catch(() => { });
        }, 10000);
        return () => clearInterval(interval);
    }, [id]);

    // בדיקת כל השיעורים שהוזמנו — מפנה חריץ ומסיר מרשימה כשמאושר/בוטל/נמחק
    useEffect(() => {
        if (!user) return;
        const bookedIds = getBookedLessonIds(id);
        if (bookedIds.length === 0) return;

        bookedIds.forEach(lessonId => {
            api(`/lessons/${lessonId}`)
                .then(r => r.json())
                .then(lesson => {
                    if (!lesson || lesson.err) {
                        confirmContactedLesson(id, lessonId);
                        setLessons(prev => prev.filter(l => l._id !== lessonId));
                    } else if (lesson.status === "confirmed" || lesson.status === "cancelled") {
                        confirmContactedLesson(id, lessonId);
                        setLessons(prev => prev.filter(l => l._id !== lessonId));
                    } else if (lesson.status === "open") {
                        confirmContactedLesson(id, lessonId);
                    }
                    // status === "booked" → ממתין לאישור, לא עושים כלום
                })
                .catch(() => {
                    confirmContactedLesson(id, lessonId);
                    setLessons(prev => prev.filter(l => l._id !== lessonId));
                });
        });
    }, [id, user?._id]);

    function handleFav() {
        if (!user) { navigate("/login"); return; }
        toggleFavorite(id);
    }

    function handleLessonClick(lesson) {
        if (!user || user._id === tutor?._id) return;
        if (lesson.status === "booked") return;
        setSelectedLesson(prev => prev?._id === lesson._id ? null : lesson);
    }

    async function handleSendContact() {
        if (!contactMsg.trim()) return;

        let bookedLessonId = null;
        if (selectedLesson) {
            const res = await api(`/lessons/${selectedLesson._id}/book`, {
                method: "PATCH",
                body: JSON.stringify({ studentMessage: contactMsg.trim() }),
            }).catch(() => null);
            if (!res || !res.ok) {
                const freshData = await api(`/lessons/tutor/${id}`).then(r => r.json()).catch(() => null);
                if (Array.isArray(freshData)) setLessons(freshData);
                setSelectedLesson(null);
                setBookError("השיעור שבחרת כבר הוזמן על ידי תלמיד אחר. הרשימה עודכנה — בחר שיעור אחר.");
                return;
            }
            setLessons(prev => prev.filter(l => l._id !== selectedLesson._id));
            bookedLessonId = selectedLesson._id;
        } else {
            api("/users/contact", {
                method: "POST",
                body: JSON.stringify({
                    tutorId: id,
                    message: contactMsg.trim(),
                    lessonTitle: null,
                }),
            }).catch(() => { });
        }

        markContacted(id, bookedLessonId);
        setContactSent(true);
    }

    function handleCloseContact() {
        setShowContact(false);
        setContactMsg("");
        setContactSent(false);
        setSelectedLesson(null);
        setBookError("");
    }

    if (loading) {
        return <div className="page-404"><p>טוען...</p></div>;
    }

    if (!tutor) {
        return (
            <div className="page-404">
                <h2>החונך לא נמצא</h2>
                <button className="btn-primary" style={{ marginTop: 20 }} onClick={() => navigate("/searchteacher")}>
                    חזור לחיפוש
                </button>
            </div>
        );
    }

    const initial = tutor.name ? tutor.name.charAt(0).toUpperCase() : "?";

    // שיעורים שהוזמנו מוצגים רק לחונך ולתלמיד שהזמין — אחרים רואים רק פתוחים
    const visibleLessons = lessons.filter(l =>
        l.status === "open" ||
        user?._id === tutor._id ||
        user?._id === l.studentId
    );

    return (
        <div className="profile-page">
            <div className="profile-header-card">
                <div className="profile-avatar">
                    {tutor.photo
                        ? <img src={tutor.photo} alt={tutor.name} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} />
                        : initial
                    }
                </div>

                <div className="profile-info">
                    <h1>{tutor.name}</h1>

                    <div className="profile-tags">
                        {tutor.subjects?.map(s => (
                            <span key={s} className="profile-tag">{s}</span>
                        ))}
                    </div>

                    <div className="profile-meta">
                        <span className="meta-rating">⭐ {tutor.rating ?? 0} ({tutor.reviewCount ?? 0} ביקורות)</span>
                        {tutor.hourlyRate && <span className="meta-price">₪{tutor.hourlyRate} לשעה</span>}
                        {tutor.email && <span>{tutor.email}</span>}
                        {tutor.phone && <span> {tutor.phone} 📞</span>}
                        {tutor.city && <span> {tutor.city}📍</span>}
                    </div>

                    {user?._id !== tutor._id && (
                        <button
                            className={`fav-heart-btn fav-heart-profile ${fav ? "fav-heart-active" : ""}`}
                            onClick={handleFav}
                            title={fav ? "הסר ממועדפים" : "שמור למועדפים"}
                        >
                            <HeartIcon filled={fav} size={18} />
                            <span className="fav-heart-label">{fav ? "שמור במועדפים" : "הוסף למועדפים"}</span>
                        </button>
                    )}
                </div>
            </div>

            <div className="profile-body">
                <div>
                    {tutor.about && (
                        <div className="profile-section profile-about">
                            <h3> אודות 📖 </h3>
                            <p>{tutor.about}</p>
                        </div>
                    )}
                    {visibleLessons.length > 0 && (
                        <div className="profile-section">
                            <h3>{user?._id === tutor._id ? "השיעורים שלי 📅" : "שיעורים 📅"}</h3>
                            <div className="profile-lessons-list">
                                {visibleLessons.map(l => {
                                    const isSelected = selectedLesson?._id === l._id;
                                    const isBooked = l.status === "booked";
                                    return (
                                        <div
                                            key={l._id}
                                            className={`profile-lesson-item${isSelected ? " profile-lesson-item-selected" : ""}${isBooked ? " profile-lesson-item-booked" : ""}`}
                                            onClick={() => handleLessonClick(l)}
                                        >
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                                                <div className="profile-lesson-title">{l.title}</div>
                                                {isBooked
                                                    ? <span className="lesson-status-badge badge-booked-label">הוזמן 🔒</span>
                                                    : isSelected && <span style={{ fontSize: 13, color: "var(--green-mid)", fontWeight: 700 }}>✔ נבחר</span>
                                                }
                                            </div>
                                            <div className="profile-lesson-meta">
                                                <span>📚 {l.subject}</span>
                                                <span>₪{l.price}</span>
                                                <span>📅 {new Date(l.date).toLocaleDateString("he-IL")}</span>
                                                <span>🕐 {new Date(l.date).toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" })}</span>
                                                <span>
                                                    {{ zoom: "זום 💻", frontal: "פרונטלי 🏫", both: "זום / פרונטלי 🔀" }[l.lessonMode]}
                                                </span>
                                            </div>
                                            {l.notes && <p className="profile-lesson-notes">{l.notes}</p>}
                                            {isSelected && (
                                                <p style={{ margin: "8px 0 0", fontSize: 12, color: "var(--green-mid)" }}>
                                                    לחץ על כפתור צור קשר לשליחת הודעה בקשר לשיעור זה
                                                </p>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {tutor.courses?.length > 0 && (
                        <div className="profile-section">
                            <h3> קורסים מוצעים 📚</h3>
                            <div className="courses-grid">
                                {tutor.courses.map(course => (
                                    <div key={course} className="course-item">
                                        <span className="course-dot"></span>
                                        {course}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="profile-section">
                        <h3>ביקורות ⭐</h3>
                        {reviews.length === 0 ? (
                            <p style={{ fontSize: 14, color: "var(--text-muted)" }}>עדיין אין ביקורות לחונך זה.</p>
                        ) : (
                            reviews.map(r => (
                                <div key={r._id} className="review-item">
                                    <div className="review-header">
                                        <span className="review-name">{r.studentName}</span>
                                        <span>{"★".repeat(r.stars)}{"☆".repeat(5 - r.stars)}</span>
                                    </div>
                                    <p className="review-text">{r.text}</p>
                                </div>
                            ))
                        )}
                        {user?._id !== tutor._id && (
                            <div style={{ marginTop: 16 }}>
                                <button className="btn-secondary" onClick={() => navigate(`/tutor/${id}/review`)}>
                                    כתוב ביקורת ✍️
                                </button>
                            </div>
                        )}
                    </div>

                </div>

                <div className="schedule-card">

                    {tutor.hourlyRate && (
                        <div className="schedule-price-box">
                            <span className="price-amount">₪{tutor.hourlyRate}</span>
                            <span className="price-label"> לשעה</span>
                        </div>
                    )}
                    {user && user._id === tutor._id ? (
                        <div className="contacted-badge">זה הפרופיל שלך</div>
                    ) : lessons.length === 0 ? (
                        msgCount < 2 ? (
                            <button
                                className="btn-contact-tutor"
                                onClick={() => {
                                    if (!user) { navigate("/login"); return; }
                                    setShowContact(true);
                                }}
                            >
                                צור קשר עם תלמיד זה ✉️
                            </button>
                        ) : (
                            <div className="contacted-badge">שלחת כבר הודעה — נחזור אליך בהקדם ✅</div>
                        )
                    ) : msgCount < 2 ? (
                        <>
                            <button
                                className="btn-contact-tutor"
                                onClick={() => {
                                    if (!user) { navigate("/login"); return; }
                                    setShowContact(true);
                                }}
                            >
                                {selectedLesson
                                    ? "שלח הודעה בקשר לשיעור זה"
                                    : msgCount > 0
                                        ? "שלח הודעה נוספת"
                                        : "צור קשר עם החונכ/ת"
                                } ✉️
                            </button>
                            {msgCount === 0 && !selectedLesson && (
                                <p className="schedule-note contact-required-note">
                                    בחר שיעור מהרשימה כדי להזמין אותו, או שלח הודעה כללית
                                </p>
                            )}
                            {msgCount === 1 && (
                                <div className="contacted-badge">
                                    {selectedLesson
                                        ? `✅ בחרת שיעור — לחץ לשליחת הבקשה`
                                        : `✅ שיעור אחד ממתין — בחר שיעור נוסף מהרשימה לשליחה נוספת`
                                    }
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="contacted-badge"> שלחת כבר הודעה בקשר לשיעור אחד — החונך יחזור אליך בהקדם ✅</div>
                    )}
                </div>

            </div>

            {showContact && (
                <div className="contact-modal-overlay" onClick={handleCloseContact}>
                    <div className="contact-modal" onClick={e => e.stopPropagation()} dir="rtl">

                        {contactSent ? (
                            <div className="contact-modal-success">
                                <div className="contact-modal-success-icon">✅</div>
                                <h3>ההודעה נשלחה!</h3>
                                <p>{lessons.length === 0 ? `${tutor.name} קיבל/ה את הודעתך ויחזור אליך בהקדם.` : `${tutor.name} מאוד שמח/ה להתחיל ללמד אותך.`}</p>
                                <button className="btn-primary" onClick={handleCloseContact}>סגור</button>
                            </div>
                        ) : (
                            <>
                                <div className="contact-modal-header">
                                    <h3>✉️ {selectedLesson ? `הודעה בקשר לשיעור: ${selectedLesson.title}` : `שלח הודעה ל${tutor.name}`}</h3>
                                    <button className="contact-modal-close" onClick={handleCloseContact}>✕</button>
                                </div>

                                <p className="contact-modal-sub">
                                    {selectedLesson
                                        ? `בחרת בשיעור "${selectedLesson.title}". לאחר שליחת ההודעה השיעור יישמר עבורך והחונך יאשר אותו.`
                                        : lessons.length === 0
                                            ? "שלח הודעה ישירה לתלמיד זה."
                                            : "הציג את עצמך וספר על מה אתה צריך עזרה. לאחר שליחת ההודעה תוכל לקבוע שיעור."
                                    }
                                </p>

                                {bookError && (
                                    <div style={{
                                        background: "rgba(231,76,60,0.1)", border: "1px solid rgba(231,76,60,0.35)",
                                        borderRadius: 10, padding: "10px 14px", marginBottom: 12,
                                        color: "#c0392b", fontSize: 13, fontWeight: 600,
                                    }}>
                                        ⚠️ {bookError}
                                    </div>
                                )}

                                <textarea
                                    style={{ resize: "none" }}
                                    className="contact-modal-textarea"
                                    rows={5}
                                    placeholder={selectedLesson ? `שלום ${tutor.name}, אני מעוניין/ת בשיעור "${selectedLesson.title}"...` : lessons.length === 0 ? `שלום ${tutor.name}, רציתי ליצור קשר...` : `שלום ${tutor.name}, אני מעוניין/ת בעזרה בנושא...`}
                                    value={contactMsg}
                                    onChange={e => setContactMsg(e.target.value)}
                                />

                                <div className="contact-modal-actions">
                                    <button
                                        className="btn-primary"
                                        onClick={handleSendContact}
                                        disabled={!contactMsg.trim()}
                                    >
                                        שלח הודעה
                                    </button>
                                    <button className="btn-secondary" onClick={handleCloseContact}>ביטול</button>
                                </div>
                            </>
                        )}

                    </div>
                </div>
            )}

        </div>
    );
}
