// ============================================================
// lessons.js — כל ה-routes הקשורים לשיעורים
// prefix: /lessons  (מוגדר ב-configRoutes.js)
// קשורים: models/lessonModel.js (סכמת שיעור וסטטוסים)
//          middlewares/auth.js (אימות לפעולות רגישות)
// לקוח: TutorPanel.jsx (יצירה/מחיקה), TutorProfile.jsx (הזמנה), Dashboard.jsx (ביטול תלמיד)
// n8n: כל שינוי סטטוס שולח webhook ל-N8N_WEBHOOK_URL שמשלח מייל
// ============================================================

const express = require("express");
const { LessonModel } = require("../models/lessonModel");
const { UserModel }   = require("../models/userModel");
const { auth } = require("../middlewares/auth");
const router = express.Router();

// שולח webhook ל-n8n — fire and forget (לא מחכה, לא מכשיל בקשה אם n8n לא זמין)
// N8N_WEBHOOK_URL מוגדר ב-.env
function notifyEmail(data) {
  const url = process.env.N8N_WEBHOOK_URL;
  if (!url) return;
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).catch(err => console.log("n8n notify failed:", err.message));
}

// עזר — מחזיר תאריך מעוצב בעברית
function formatDate(date) {
  return new Date(date).toLocaleString("he-IL", {
    day: "2-digit", month: "2-digit", year: "2-digit",
    hour: "2-digit", minute: "2-digit",
  });
}

// POST /lessons — פתיחת שיעור חדש ע"י החונך המחובר
// נקרא מ: TutorPanel.jsx → api("/lessons", { method: "POST", body: {...} })
router.post("/", auth, async (req, res) => {
  const { title, subject, date, time, price, notes, lessonMode } = req.body;

  if (!title || !subject || !date || !time || !price || !lessonMode) {
    return res.status(400).json({ err: "חסרים שדות חובה" });
  }

  try {
    const [year, month, day] = date.split("-").map(Number);
    const [hours, minutes]   = time.split(":").map(Number);
    const fullDate = new Date(year, month - 1, day, hours, minutes);

    const lesson = new LessonModel({
      title,
      tutorId:    req.tokenData._id,
      subject,
      date:       fullDate,
      lessonMode,
      price:      Number(price),
      notes:      notes || "",
    });
    await lesson.save();
    res.status(201).json(lesson);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// GET /lessons/my — שיעורים של החונך המחובר
router.get("/my", auth, async (req, res) => {
  try {
    const lessons = await LessonModel.find({ tutorId: req.tokenData._id })
      .populate("studentId", "name email")
      .sort({ date: 1 });
    res.json(lessons);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// GET /lessons/student — שיעורים שהתלמיד המחובר הזמין
router.get("/student", auth, async (req, res) => {
  try {
    const lessons = await LessonModel.find({ studentId: req.tokenData._id })
      .populate("tutorId", "name photo")
      .sort({ date: 1 });
    res.json(lessons);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// GET /lessons/:id — שיעור בודד לפי ID
router.get("/:id", auth, async (req, res) => {
  try {
    const lesson = await LessonModel.findById(req.params.id);
    if (!lesson) return res.status(404).json({ err: "שיעור לא נמצא" });
    res.json(lesson);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// GET /lessons/tutor/:tutorId — שיעורים פתוחים/הוזמנו של חונך ספציפי (ציבורי)
router.get("/tutor/:tutorId", async (req, res) => {
  try {
    const lessons = await LessonModel.find({
      tutorId: req.params.tutorId,
      status: { $in: ["open", "booked"] },
    }).sort({ date: 1 });
    res.json(lessons);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// DELETE /lessons/:id — מחיקת שיעור
// 📧 אם השיעור היה booked — שולח מייל לתלמיד שהשיעור בוטל
router.delete("/:id", auth, async (req, res) => {
  try {
    const lesson = await LessonModel.findById(req.params.id);
    if (!lesson) return res.status(404).json({ err: "שיעור לא נמצא" });

    if (lesson.tutorId.toString() !== req.tokenData._id.toString()) {
      return res.status(401).json({ err: "אין הרשאה למחוק שיעור זה" });
    }

    // אם היה תלמיד שהזמין — מודיעים לו על ביטול
    if (lesson.studentId) {
      const [tutor, student] = await Promise.all([
        UserModel.findById(lesson.tutorId,   { name: 1, email: 1 }),
        UserModel.findById(lesson.studentId, { name: 1, email: 1 }),
      ]);
      if (student?.email) {
        notifyEmail({
          type:          "lesson_cancelled",
          toEmail:       student.email,
          toName:        student.name,
          fromName:      tutor?.name || "החונך",
          fromEmail:     tutor?.email || "",
          lessonTitle:   lesson.title,
          lessonSubject: lesson.subject,
          date:          formatDate(lesson.date),
          reason:        "החונך ביטל את השיעור",
        });
      }
    }

    await LessonModel.findByIdAndDelete(req.params.id);
    res.json({ msg: "השיעור נמחק" });
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// PATCH /lessons/:id/book — הזמנת שיעור ע"י תלמיד
// 📧 שולח מייל לחונך: "תלמיד הזמין את השיעור שלך"
router.patch("/:id/book", auth, async (req, res) => {
  try {
    const lesson = await LessonModel.findById(req.params.id);
    if (!lesson) return res.status(404).json({ err: "שיעור לא נמצא" });

    if (lesson.tutorId.toString() === req.tokenData._id.toString()) {
      return res.status(400).json({ err: "לא ניתן להזמין שיעור שלך" });
    }

    if (lesson.status !== "open") {
      return res.status(400).json({ err: "השיעור אינו פתוח להזמנה" });
    }

    lesson.status    = "booked";
    lesson.studentId = req.tokenData._id;
    await lesson.save();
    res.json(lesson);

    const { studentMessage } = req.body;
    const [tutor, student] = await Promise.all([
      UserModel.findById(lesson.tutorId,    { name: 1, email: 1 }),
      UserModel.findById(req.tokenData._id, { name: 1, email: 1 }),
    ]);
    if (tutor?.email) {
      notifyEmail({
        type:           "lesson_booked",
        toEmail:        tutor.email,
        toName:         tutor.name,
        fromName:       student?.name || "תלמיד",
        fromEmail:      student?.email || "",
        lessonTitle:    lesson.title,
        lessonSubject:  lesson.subject,
        date:           formatDate(lesson.date),
        studentMessage: studentMessage || "",
      });
    }
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// PATCH /lessons/:id/status — עדכון סטטוס (אישור / ביטול / דחייה)
// 📧 confirmed  → מייל לתלמיד: "השיעור אושר"
// 📧 cancelled  → מייל לצד השני: "השיעור בוטל"
router.patch("/:id/status", auth, async (req, res) => {
  const { status, reason } = req.body;
  if (!["open", "booked", "confirmed", "cancelled"].includes(status)) {
    return res.status(400).json({ err: "סטטוס לא תקין" });
  }

  try {
    const lesson = await LessonModel.findById(req.params.id);
    if (!lesson) return res.status(404).json({ err: "שיעור לא נמצא" });

    const isTutor   = lesson.tutorId.toString()    === req.tokenData._id.toString();
    const isStudent = lesson.studentId?.toString() === req.tokenData._id.toString();

    if (!isTutor && !(isStudent && status === "cancelled")) {
      return res.status(401).json({ err: "אין הרשאה לעדכן שיעור זה" });
    }

    const prevStudentId = lesson.studentId;
    lesson.status = status;
    if (status === "open") lesson.studentId = null;
    await lesson.save();
    res.json(lesson);

    // שליחת מיילים אחרי התשובה ללקוח
    if (status === "confirmed" && prevStudentId) {
      // חונך אישר → מייל לתלמיד
      const [tutor, student] = await Promise.all([
        UserModel.findById(lesson.tutorId,  { name: 1, email: 1 }),
        UserModel.findById(prevStudentId,   { name: 1, email: 1 }),
      ]);
      if (student?.email) {
        notifyEmail({
          type:          "lesson_confirmed",
          toEmail:       student.email,
          toName:        student.name,
          fromName:      tutor?.name || "החונך",
          fromEmail:     tutor?.email || "",
          lessonTitle:   lesson.title,
          lessonSubject: lesson.subject,
          date:          formatDate(lesson.date),
        });
      }

    } else if (status === "cancelled") {
      if (isTutor && prevStudentId) {
        // חונך ביטל → מייל לתלמיד
        const [tutor, student] = await Promise.all([
          UserModel.findById(lesson.tutorId, { name: 1, email: 1 }),
          UserModel.findById(prevStudentId,  { name: 1, email: 1 }),
        ]);
        if (student?.email) {
          notifyEmail({
            type:          "lesson_cancelled",
            toEmail:       student.email,
            toName:        student.name,
            fromName:      tutor?.name || "החונך",
            fromEmail:     tutor?.email || "",
            lessonTitle:   lesson.title,
            lessonSubject: lesson.subject,
            date:          formatDate(lesson.date),
            reason:        reason || "",
          });
        }
      } else if (isStudent) {
        const [tutor, student] = await Promise.all([
          UserModel.findById(lesson.tutorId,    { name: 1, email: 1 }),
          UserModel.findById(req.tokenData._id, { name: 1, email: 1 }),
        ]);
        if (tutor?.email) {
          notifyEmail({
            type:          "lesson_cancelled",
            toEmail:       tutor.email,
            toName:        tutor.name,
            fromName:      student?.name || "התלמיד",
            fromEmail:     student?.email || "",
            lessonTitle:   lesson.title,
            lessonSubject: lesson.subject,
            date:          formatDate(lesson.date),
            reason:        reason || "",
          });
        }
      }
    }
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

module.exports = router;
