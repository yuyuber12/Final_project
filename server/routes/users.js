// ============================================================
// users.js — כל ה-routes הקשורים למשתמשים
// prefix: /users  (מוגדר ב-configRoutes.js)
// קשורים: models/userModel.js (סכמת משתמש)
//          middlewares/auth.js (אימות טוקן)
//          models/lessonModel.js (שיעורים פתוחים לטעינה עם חונכים)
// לקוח: AuthContext.jsx, FavoritesContext.jsx, SearchPage.jsx, EditProfile.jsx
// ============================================================

const express = require("express");
const Bcrypt = require("bcrypt");
const crypto = require("crypto");
const { UserModel, validUser, validLogin, createToken } = require("../models/userModel");
const { LessonModel } = require("../models/lessonModel");
const { auth, authAdmin } = require("../middlewares/auth");
const router = express.Router();

// שולח webhook ל-n8n — fire and forget
function notifyEmail(data) {
  const url = process.env.N8N_WEBHOOK_URL;
  if (!url) return;
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).catch(err => console.log("n8n notify failed:", err.message));
}

// GET /users — בדיקת תקינות
router.get("/", async (req, res) => {
  res.json({ msg: "users work" });
});

// POST /users — הרשמת משתמש חדש
// נקרא מ: RegisterPage.jsx → api("/users", { method: "POST", body: {...} })
// מחזיר: { token, user } — הלקוח שומר אותם ב-localStorage
router.post("/", async (req, res) => {
  const validBody = validUser(req.body); // ולידציה Joi — name, email, password
  if (validBody.error) {
    return res.status(400).json({ err: validBody.error.details[0].message });
  }

  try {
    const user = new UserModel(validBody.value);
    user.password = await Bcrypt.hash(user.password, 10);

    const verifyToken = crypto.randomBytes(32).toString("hex");
    user.verifyToken       = verifyToken;
    user.verifyTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 שעות
    await user.save();

    res.status(201).json({ msg: "נשלח מייל לאימות — יש ללחוץ על הקישור לפני ההתחברות" });

    const verifyLink = `${process.env.CLIENT_URL || "http://localhost:5174"}/verify-email?token=${verifyToken}`;
    notifyEmail({
      type:       "verify_email",
      toEmail:    user.email,
      toName:     user.name,
      verifyLink,
    });
  } catch (err) {
    if (err.code === 11000) { // אימייל כפול — unique constraint
      return res.status(400).json({ err: "האימייל כבר קיים במערכת" });
    }
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// POST /users/login — התחברות
// נקרא מ: LoginPage.jsx → api("/users/login", { method: "POST", body: {...} })
// מחזיר: { token, user } — הלקוח שומר ב-localStorage דרך AuthContext.login()
router.post("/login", async (req, res) => {
  const validBody = validLogin(req.body); // ולידציה email + password
  if (validBody.error) {
    return res.status(400).json({ err: "אחד הפרטים שהזנת אינו נכון" });
  }

  try {
    const user = await UserModel.findOne({ email: req.body.email });
    if (!user) {
      return res.status(401).json({ err: "אחד הפרטים שהזנת אינו נכון" });
    }

    const passValid = await Bcrypt.compare(req.body.password, user.password);
    if (!passValid) {
      return res.status(401).json({ err: "אחד הפרטים שהזנת אינו נכון" });
    }

    if (!user.isVerified) {
      return res.status(403).json({ err: "אחד הפרטים שהזנת אינו נכון" });
    }

    const token = createToken(user._id, user.role);
    const { password: _, ...userWithoutPassword } = user.toObject(); // לא שולח סיסמה ללקוח
    res.json({ token, user: userWithoutPassword });
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// GET /users/tutors — חונכים שיש להם לפחות שיעור פתוח אחד
// נקרא מ: SearchPage.jsx + FavoritesPage.jsx (דרך FavoritesContext)
// מחזיר: מערך של חונכים, כל אחד עם שדה openLessons עם שיעוריו הפתוחים
// TutorCard.jsx מציג את openLessons ברשימת הכרטיסיות
router.get("/tutors", async (req, res) => {
  try {
    const openLessons = await LessonModel.find({ status: "open" }).sort({ date: 1 });
    const tutorIds = [...new Set(openLessons.map(l => l.tutorId.toString()))];
    const users = await UserModel.find({ _id: { $in: tutorIds } }, { password: 0 });

    // מחבר לכל חונך את רשימת השיעורים הפתוחים שלו
    const tutors = users.map(u => ({
      ...u.toObject(),
      openLessons: openLessons.filter(l => l.tutorId.toString() === u._id.toString()),
    }));

    res.json(tutors);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// PATCH /users/me — עדכון פרופיל המשתמש המחובר
// נקרא מ: EditProfile.jsx → api("/users/me", { method: "PATCH", body: {...} })
// דורש auth (טוקן) — מזהה את המשתמש דרך req.tokenData._id
// השדה photo מגיע כ-URL מ-Cloudinary (מועלה מראש ב-EditProfile.jsx)
router.patch("/me", auth, async (req, res) => {
  // רשימת שדות מותרים לעדכון — מונע עדכון שדות רגישים כמו password ו-role
  const allowed = ["name", "phone", "about", "subjects", "hourlyRate", "courses", "city", "institution", "major", "photo", "projects"];
  const updates = {};
  for (const field of allowed) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }

  try {
    const user = await UserModel.findByIdAndUpdate(
      req.tokenData._id,
      { $set: updates },
      { new: true, select: "-password" } // מחזיר את המסמך המעודכן ללא סיסמה
    );
    res.json(user);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ err: "האימייל כבר קיים במערכת" });
    }
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// GET /users/userInfo — מידע על המשתמש המחובר
// נקרא מ: קריאה ישירה לפי token (לא נמצא שימוש ישיר בלקוח כרגע)
router.get("/userInfo", auth, async (req, res) => {
  try {
    const user = await UserModel.findOne({ _id: req.tokenData._id }, { password: 0 });
    res.json(user);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// GET /users/list — רשימת כל המשתמשים (אדמין בלבד)
// דורש authAdmin — רק role:"admin" יכול לגשת
router.get("/list", authAdmin, async (req, res) => {
  try {
    const limit = 10;
    const skip = req.query.skip || 0;
    const data = await UserModel.find({}, { password: 0 }).limit(limit).skip(skip);
    res.json(data);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// POST /users/forgot-password — שולח מייל עם קישור איפוס סיסמה
// מייצר טוקן אקראי, שומר אותו ב-DB עם תפוגה של שעה, ושולח קישור למייל דרך n8n
router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ err: "נתונים לא תקינים" });

  try {
    const user = await UserModel.findOne({ email });
    if (!user) return res.status(404).json({ err: "אימייל לא נמצא במערכת" });

    const token = crypto.randomBytes(32).toString("hex");
    user.resetToken = token;
    user.resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    res.json({ msg: "נשלח מייל לאיפוס סיסמה" });

    const resetLink = `${process.env.CLIENT_URL || "http://localhost:5174"}/reset-password?token=${token}`;
    notifyEmail({
      type:      "password_reset",
      toEmail:   user.email,
      toName:    user.name,
      resetLink,
    });
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// GET /users/verify-email?token=... — מאמת את המייל לאחר לחיצה על הקישור
router.get("/verify-email", async (req, res) => {
  const { token } = req.query;
  if (!token) return res.status(400).json({ err: "טוקן חסר" });

  try {
    const user = await UserModel.findOne({
      verifyToken: token,
      verifyTokenExpiry: { $gt: new Date() },
    });
    if (!user) return res.status(400).json({ err: "הקישור לא תקין או פג תוקף" });

    user.isVerified        = true;
    user.verifyToken       = null;
    user.verifyTokenExpiry = null;
    await user.save();

    res.json({ msg: "המייל אומת בהצלחה! ניתן להתחבר" });
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// POST /users/reset-password — מאפס סיסמה לאחר אימות הטוקן מהמייל
router.post("/reset-password", async (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ err: "נתונים לא תקינים" });
  }

  try {
    const user = await UserModel.findOne({
      resetToken: token,
      resetTokenExpiry: { $gt: new Date() },
    });
    if (!user) return res.status(400).json({ err: "הקישור לא תקין או פג תוקף" });

    user.password = await Bcrypt.hash(newPassword, 10);
    user.resetToken = null;
    user.resetTokenExpiry = null;
    await user.save();

    res.json({ msg: "הסיסמה עודכנה בהצלחה" });
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// GET /users/favorites — מועדפים של המשתמש המחובר
// נקרא מ: FavoritesContext.jsx → api("/users/favorites")
// מחזיר: מערך חונכים מועדפים עם השיעורים הפתוחים שלהם (כמו /tutors)
// TutorCard.jsx מציג אותם ב-FavoritesPage.jsx
router.get("/favorites", auth, async (req, res) => {
  try {
    const user = await UserModel.findById(req.tokenData._id, { favorites: 1 });
    if (!user) return res.status(404).json({ err: "משתמש לא נמצא" });

    const tutors = await UserModel.find({ _id: { $in: user.favorites } }, { password: 0 });
    const openLessons = await LessonModel.find({ tutorId: { $in: user.favorites }, status: "open" });

    const result = tutors.map(t => ({
      ...t.toObject(),
      openLessons: openLessons.filter(l => l.tutorId.toString() === t._id.toString()),
    }));

    res.json(result);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// POST /users/favorites/:tutorId — הוספה למועדפים
// נקרא מ: FavoritesContext.toggleFavorite() → api("/users/favorites/:id", { method: "POST" })
// $addToSet מונע כפילויות במערך favorites
router.post("/favorites/:tutorId", auth, async (req, res) => {
  try {
    await UserModel.findByIdAndUpdate(
      req.tokenData._id,
      { $addToSet: { favorites: req.params.tutorId } }
    );
    res.json({ msg: "נוסף למועדפים" });
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// DELETE /users/favorites/:tutorId — הסרה מהמועדפים
// נקרא מ: FavoritesContext.toggleFavorite() → api("/users/favorites/:id", { method: "DELETE" })
router.delete("/favorites/:tutorId", auth, async (req, res) => {
  try {
    await UserModel.findByIdAndUpdate(
      req.tokenData._id,
      { $pull: { favorites: req.params.tutorId } }
    );
    res.json({ msg: "הוסר מהמועדפים" });
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// POST /users/contact — שליחת הודעת יצירת קשר לחונך
// נקרא מ: TutorProfile.jsx → api("/users/contact", { method: "POST", body: {...} })
// שולח מייל לחונך דרך n8n עם תוכן ההודעה מהתלמיד
router.post("/contact", auth, async (req, res) => {
  const { tutorId, message, lessonTitle } = req.body;
  if (!tutorId || !message?.trim()) {
    return res.status(400).json({ err: "חסרים נתונים" });
  }

  try {
    const [tutor, student] = await Promise.all([
      UserModel.findById(tutorId, { name: 1, email: 1 }),
      UserModel.findById(req.tokenData._id, { name: 1, email: 1 }),
    ]);
    if (!tutor) return res.status(404).json({ err: "חונך לא נמצא" });

    res.json({ msg: "ההודעה נשלחה" });

    if (tutor.email) {
      notifyEmail({
        type:        "contact_message",
        toEmail:     tutor.email,
        toName:      tutor.name,
        fromName:    student?.name || "תלמיד",
        fromEmail:   student?.email || "",
        message:     message.trim(),
        lessonTitle: lessonTitle || null,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// GET /users/search?q=... — חיפוש משתמשים לפי שם (כל המשתמשים, לא רק עם שיעורים פתוחים)
// נקרא מ: SearchPage.jsx כשיש טקסט בשדה החיפוש
// מחזיר: עד 20 משתמשים ששמם מכיל את מחרוזת החיפוש (case-insensitive)
router.get("/search", async (req, res) => {
  const { q } = req.query;
  if (!q || q.trim().length < 2) return res.json([]);
  try {
    const users = await UserModel.find(
      { name: { $regex: q.trim(), $options: "i" } },
      { password: 0 }
    ).limit(20);

    // מוסיף openLessons ריק לכל משתמש שלא הגיע עם שיעורים — TutorCard מצפה לשדה זה
    const result = users.map(u => ({ ...u.toObject(), openLessons: [] }));
    res.json(result);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// GET /users/projects — כל המשתמשים שיש להם לפחות קישור פרויקט אחד
// מוסיף hasOpenLessons לכל משתמש — ProjectsPage משתמש בזה לניווט
router.get("/projects", async (req, res) => {
  try {
    const users = await UserModel.find(
      { "projects.0": { $exists: true } },
      { password: 0 }
    );
    const userIds = users.map(u => u._id);
    const openLessons = await LessonModel.find({ tutorId: { $in: userIds }, status: "open" }, { tutorId: 1 });
    const tutorSet = new Set(openLessons.map(l => l.tutorId.toString()));

    const result = users.map(u => ({
      ...u.toObject(),
      hasOpenLessons: tutorSet.has(u._id.toString()),
    }));

    res.json(result);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// GET /users/:id — פרופיל חונך ספציפי לפי ID
// נקרא מ: TutorProfile.jsx + LeaveReview.jsx → api(`/users/${id}`)
// ציבורי — לא דורש טוקן
router.get("/:id", async (req, res) => {
  try {
    const user = await UserModel.findById(req.params.id, { password: 0 });
    if (!user) return res.status(404).json({ err: "משתמש לא נמצא" });
    res.json(user);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// PATCH /users/changeRole/:user_id/:role — שינוי תפקיד (אדמין בלבד)
router.patch("/changeRole/:user_id/:role", authAdmin, async (req, res) => {
  try {
    const { user_id, role } = req.params;
    const data = await UserModel.updateOne({ _id: user_id }, { role });
    res.json(data);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// POST /users/support — שליחת הודעת צרו קשר לצוות האתר
// נקרא מ: ContactPage.jsx — שולח מייל ל-yonigames12@gmail.com דרך n8n
router.post("/support", async (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
    return res.status(400).json({ err: "חסרים נתונים" });
  }

  try {
    res.json({ msg: "ההודעה נשלחה" });
    notifyEmail({
      type:      "support_contact",
      toEmail:   "yonigames12@gmail.com",
      toName:    "TutorConnect Support",
      fromName:  name.trim(),
      fromEmail: email.trim(),
      subject:   subject.trim(),
      message:   message.trim(),
    });
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

module.exports = router;
