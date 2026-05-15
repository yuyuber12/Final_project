// ============================================================
// userModel.js — מודל משתמש (חונך ותלמיד זהים — role מבדיל)
// מה עושה: מגדיר את מבנה הנתונים של משתמש ב-MongoDB
// קשורים: routes/users.js משתמש בו לכל פעולות משתמש
//          lessonModel.js מקושר דרך tutorId / studentId
//          reviewModel.js מקושר דרך tutorId / studentId
//          AuthContext.jsx (לקוח) שומר את נתוני המשתמש ב-localStorage
// ============================================================

const mongoose = require("mongoose");
const Joi = require("joi");      // ולידציה של קלט לפני שמירה ל-DB
const jwt = require("jsonwebtoken"); // יצירת טוקן התחברות
require("dotenv").config();

// סכמת המשתמש — כל השדות שנשמרים ב-MongoDB
const schema = new mongoose.Schema({
  photo:       { type: String, default: "" },       // URL של תמונה מ-Cloudinary (נשמר ב-EditProfile.jsx)
  name:        String,
  email:       { type: String, unique: true },       // חייב להיות ייחודי — כניסה כפולה מחזירה שגיאה 11000
  password:    String,                               // מוצפן ב-bcrypt (ראה routes/users.js)
  role:        { type: String, default: "student" }, // "student" / "admin" — role קובע הרשאות
  phone:       String,
  about:       String,                               // ביוגרפיה — מוצגת בפרופיל (TutorProfile.jsx)
  subjects:    [String],                             // מערך התמחויות — משמש לסינון ב-SearchPage.jsx
  city:        String,
  institution: { type: String, default: "" },
  major:       { type: String, default: "" },
  hourlyRate:  Number,                               // מחיר לשעה — מוצג ב-TutorCard.jsx
  courses:     [String],                             // קורסים שהחונך מציע
  rating:      { type: Number, default: 0 },         // ממוצע כוכבים — מחושב מחדש בכל ביקורת (routes/reviews.js)
  reviewCount: { type: Number, default: 0 },         // ספירת ביקורות — מוצגת ב-TutorCard.jsx
  favorites:       [{ type: mongoose.Schema.Types.ObjectId, ref: "users" }],
  projects:        [{ url: { type: String, default: "" }, description: { type: String, default: "" } }],
  isVerified:        { type: Boolean, default: false },
  verifyToken:       { type: String,  default: null },
  verifyTokenExpiry: { type: Date,    default: null },
  resetToken:        { type: String,  default: null },
  resetTokenExpiry:  { type: Date,    default: null },
});

exports.UserModel = mongoose.model("users", schema);

// יוצר JWT Token — נשלח ללקוח בהרשמה/התחברות ונשמר ב-localStorage
// הטוקן מכיל: { _id, role } — ניתן לפענח ב-middlewares/auth.js
exports.createToken = (_user_id, _role) => {
  return jwt.sign({ _id: _user_id, role: _role }, process.env.TOKEN_KEY, { expiresIn: "600mins" });
};

// ולידציה לטופס הרשמה (RegisterPage.jsx) — מוודא שדות חובה לפני שמירה
exports.validUser = (_reqBody) => {
  const joiSchema = Joi.object({
    name:     Joi.string().min(2).max(99).required(),
    email:    Joi.string().min(2).max(99).email().required(),
    password: Joi.string().min(6).max(99).required(),
  });
  return joiSchema.validate(_reqBody);
};

// ולידציה לטופס התחברות (LoginPage.jsx)
exports.validLogin = (_reqBody) => {
  const joiSchema = Joi.object({
    email:    Joi.string().min(2).max(99).email().required(),
    password: Joi.string().min(6).max(99).required(),
  });
  return joiSchema.validate(_reqBody);
};
