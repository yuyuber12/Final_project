import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";

const ContactedContext = createContext(null);

function storageKey(email) {
  return `contacted_${email ?? "guest"}`;
}

// תמיכה בכל הפורמטים הישנים: מספר, { count, lastBookedLessonId }, { count, bookedLessonIds }
function getEntry(data, tutorId) {
  const raw = data[String(tutorId)];
  if (!raw) return { count: 0, bookedLessonIds: [] };
  if (typeof raw === "number") return { count: raw, bookedLessonIds: [] };
  const ids = raw.bookedLessonIds
    ?? (raw.lastBookedLessonId ? [raw.lastBookedLessonId] : []);
  return { count: raw.count ?? 0, bookedLessonIds: ids };
}

export function ContactedProvider({ children }) {
  const { user } = useAuth();

  // קריאה סינכרונית מ-localStorage — מונע flash של msgCount=0 בריענון
  const [contacted, setContacted] = useState(() => {
    try {
      const stored = localStorage.getItem(storageKey(user?.email));
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  // טעינה מחדש כשמשתמש מתחלף (התחברות / יציאה)
  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey(user?.email));
      setContacted(stored ? JSON.parse(stored) : {});
    } catch {
      setContacted({});
    }
  }, [user?.email]);

  useEffect(() => {
    localStorage.setItem(storageKey(user?.email), JSON.stringify(contacted));
  }, [contacted, user?.email]);

  function contactCount(tutorId) {
    return getEntry(contacted, tutorId).count;
  }

  function getBookedLessonIds(tutorId) {
    return getEntry(contacted, tutorId).bookedLessonIds;
  }

  // lessonId אופציונלי — נשמר כדי לדעת אילו שיעורים הוזמנו
  function markContacted(tutorId, lessonId = null) {
    const id = String(tutorId);
    setContacted(prev => {
      const entry = getEntry(prev, id);
      const newIds = lessonId && !entry.bookedLessonIds.includes(lessonId)
        ? [...entry.bookedLessonIds, lessonId]
        : entry.bookedLessonIds;
      return {
        ...prev,
        [id]: { count: Math.min(entry.count + 1, 2), bookedLessonIds: newIds },
      };
    });
  }

  // שיעור אחד אושר — מפנה חריץ אחד (מקטין ספירה ב-1, מסיר את ה-ID)
  function confirmContactedLesson(tutorId, lessonId) {
    const id = String(tutorId);
    setContacted(prev => {
      const entry = getEntry(prev, id);
      return {
        ...prev,
        [id]: {
          count: Math.max(entry.count - 1, 0),
          bookedLessonIds: entry.bookedLessonIds.filter(lid => lid !== lessonId),
        },
      };
    });
  }

  return (
    <ContactedContext.Provider value={{ contactCount, markContacted, confirmContactedLesson, getBookedLessonIds }}>
      {children}
    </ContactedContext.Provider>
  );
}

export function useContacted() {
  return useContext(ContactedContext);
}
