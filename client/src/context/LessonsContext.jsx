import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { api } from "../utils/api";

const LessonsContext = createContext(null);

export function LessonsProvider({ children }) {
  const { user } = useAuth();
  const [tutorLessons, setTutorLessons] = useState([]);
  const [studentLessons, setStudentLessons] = useState([]);

  useEffect(() => {
    if (!user) {
      setTutorLessons([]);
      setStudentLessons([]);
      return;
    }
    api("/lessons/my").then(r => r.json()).then(data => {
      if (Array.isArray(data)) setTutorLessons(data);
    }).catch(() => {});
    api("/lessons/student").then(r => r.json()).then(data => {
      if (Array.isArray(data)) setStudentLessons(data);
    }).catch(() => {});
  }, [user?._id]);

  function addTutorLesson(lesson) {
    setTutorLessons(prev => [lesson, ...prev]);
  }

  function confirmTutorLesson(id) {
    setTutorLessons(prev =>
      prev.map(l => l._id === id ? { ...l, status: "confirmed" } : l)
    );
  }

  function cancelTutorLesson(id) {
    setTutorLessons(prev => prev.filter(l => l._id !== id));
  }

  return (
    <LessonsContext.Provider value={{
      tutorLessons, studentLessons,
      addTutorLesson, confirmTutorLesson, cancelTutorLesson,
    }}>
      {children}
    </LessonsContext.Provider>
  );
}

export function useLessons() {
  return useContext(LessonsContext);
}
