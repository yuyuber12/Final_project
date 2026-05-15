// ============================================================
// reviewModel.js — מודל ביקורת
// מה עושה: מגדיר את מבנה הביקורת ב-MongoDB
// קשורים: routes/reviews.js מנהל GET/POST ביקורות
//          LeaveReview.jsx (לקוח) — טופס כתיבת ביקורת
//          TutorProfile.jsx (לקוח) — מציג ביקורות של חונך
//          אחרי כל ביקורת: routes/reviews.js מעדכן rating ו-reviewCount בפרופיל החונך (userModel)
// ============================================================

const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
  // tutorId — מקושר לחונך שעליו נכתבת הביקורת (userModel)
  tutorId:     { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },
  // studentId — מקושר לתלמיד שכתב את הביקורת
  studentId:   { type: mongoose.Schema.Types.ObjectId, ref: "users", required: true },
  studentName: { type: String, required: true }, // נשמר ישירות כדי לא לצטט שוב מ-DB
  stars:       { type: Number, min: 1, max: 5, required: true },
  text:        { type: String, required: true },
}, { timestamps: true }); // createdAt משמש למיון ביקורות מהחדש לישן

// אילוץ ייחודיות — סטודנט לא יוכל לכתוב יותר מביקורת אחת לאותו חונך
reviewSchema.index({ tutorId: 1, studentId: 1 }, { unique: true });

exports.ReviewModel = mongoose.model("reviews", reviewSchema);
