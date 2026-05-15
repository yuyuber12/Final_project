import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../utils/api";
import "./ProjectsPage.css";

export default function ProjectsPage() {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  function goToProfile(u) {
    navigate(u.hasOpenLessons ? `/tutor/${u._id}` : `/profile/${u._id}`);
  }

  useEffect(() => {
    api("/users/projects")
      .then(r => r.json())
      .then(data => { setUsers(Array.isArray(data) ? data : []); 
        setLoading(false); })
      .catch(() =>
        setLoading(false));
  }, []);

  return (
    <div className="projects-page" dir="rtl">
      <div className="projects-hero">
        <h1 className="projects-hero-title">הפרויקטים שלכם!</h1>
      </div>

      <div className="projects-grid-wrapper">
        {loading && <p className="projects-empty">טוען...</p>}
        {!loading && users.length === 0 && (
          <p className="projects-empty">אין פרויקטים להצגה עדיין.</p>
        )}
        <div className="projects-grid">
          {users.map(u => (
            <div key={u._id} className="project-card">
              <div className="project-card-header">
                <div className="project-card-avatar project-card-avatar-link" onClick={() => goToProfile(u)}>
                  {u.photo
                    ? <img src={u.photo} alt={u.name} />
                    : <span>{u.name?.charAt(0).toUpperCase() || "?"}</span>
                  }
                </div>
                <div className="project-card-name project-card-avatar-link" onClick={() => goToProfile(u)}>{u.name}</div>
              </div>

              <div className="project-card-links">
                {u.projects.map((p, i) => (
                  <a
                    key={i}
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-link-btn"
                  >
                    <span className="project-link-icon">🔗</span>
                    <span className="project-link-text">
                      {p.description?.trim() || p.url}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
