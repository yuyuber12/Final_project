// ============================================================
// lessonModel.js — מודל שיעור
// מה עושה: מגדיר את מבנה השיעור ב-MongoDB
// קשורים: routes/lessons.js מנהל את כל פעולות השיעור
//          TutorPanel.jsx (לקוח) — החונך יוצר/מוחק שיעורים
//          TutorProfile.jsx (לקוח) — התלמיד רואה שיעורים ומזמין
//          Dashboard.jsx (לקוח) — התלמיד רואה שיעורים שהוזמנו
//          ContactedContext.jsx (לקוח) — עוקב אחרי lessonId שהוזמן
// ============================================================

const mongoose = require("mongoose");

const lessonSchema = new mongoose.Schema({
  title:      { type: String, required: true },
  // tutorId — מקושר למשתמש (userModel) שפרסם את השיעור
  tutorId:    { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },
  // studentId — מקושר למשתמש שהזמין. null כשהשיעור פתוח
  studentId:  { type: mongoose.Schema.Types.ObjectId, ref: "users", default: null },
  subject:    { type: String, required: true },
  date:       { type: Date, required: true },
  // lessonMode — אופן השיעור: zoom / frontal / both. משמש גם לסינון ב-SearchPage.jsx
  lessonMode: { type: String, enum: ["zoom", "frontal", "both"], default: "both" },
  // status — מחזור חיים של שיעור:
  //   open → (תלמיד מזמין) → booked → (חונך מאשר) → confirmed
  //                                  → (חונך דוחה) → open (מחדש)
  //   כל סטטוס → cancelled (ביטול), מחיקה → נמחק לגמרי מ-DB
  status:     { type: String, enum: ["open", "booked", "confirmed", "cancelled"], default: "open" },
  price:      { type: Number, required: true },
  notes:      { type: String, default: "" },
}, { timestamps: true }); // מוסיף createdAt / updatedAt אוטומטית

exports.LessonModel = mongoose.model("lessons", lessonSchema);
