// ============================================================
// reviews.js — כל ה-routes הקשורים לביקורות
// prefix: /reviews  (מוגדר ב-configRoutes.js)
// קשורים: models/reviewModel.js, models/userModel.js (עדכון rating)
//          middlewares/auth.js (POST דורש טוקן)
// לקוח: LeaveReview.jsx (כתיבת ביקורת), TutorProfile.jsx (הצגת ביקורות)
// n8n: אחרי שמירת ביקורת שולח מייל לחונך
// ============================================================

const express = require("express");
const { ReviewModel } = require("../models/reviewModel");
const { UserModel }   = require("../models/userModel");
const { auth } = require("../middlewares/auth");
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

// GET /reviews/:tutorId — כל הביקורות של חונך ספציפי
// נקרא מ: TutorProfile.jsx → api(`/reviews/${id}`)
router.get("/:tutorId", async (req, res) => {
  try {
    const reviews = await ReviewModel.find({ tutorId: req.params.tutorId }).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

// POST /reviews/:tutorId — שליחת ביקורת חדשה
// נקרא מ: LeaveReview.jsx → api(`/reviews/${id}`, { method: "POST", body: { stars, text } })
// 📧 אחרי שמירה שולח מייל לחונך: "קיבלת ביקורת חדשה"
router.post("/:tutorId", auth, async (req, res) => {
  const { stars, text } = req.body;
  if (!stars || !text?.trim()) {
    return res.status(400).json({ err: "חסרים נתונים" });
  }

  try {
    const student = await UserModel.findById(req.tokenData._id, { name: 1, email: 1 });
    if (!student) return res.status(404).json({ err: "משתמש לא נמצא" });

    const review = new ReviewModel({
      tutorId:     req.params.tutorId,
      studentId:   req.tokenData._id,
      studentName: student.name,
      stars,
      text: text.trim(),
    });
    await review.save();

    // עדכון דירוג ממוצע וספירת ביקורות בפרופיל החונך
    const allReviews = await ReviewModel.find({ tutorId: req.params.tutorId });
    const avg = allReviews.reduce((sum, r) => sum + r.stars, 0) / allReviews.length;
    await UserModel.findByIdAndUpdate(req.params.tutorId, {
      rating:      Math.round(avg * 10) / 10,
      reviewCount: allReviews.length,
    });

    res.status(201).json(review);

    // 📧 מייל לחונך — אחרי res אדי לא לעכב
    const tutor = await UserModel.findById(req.params.tutorId, { name: 1, email: 1 });
    if (tutor?.email) {
      notifyEmail({
        type:       "new_review",
        toEmail:    tutor.email,
        toName:     tutor.name,
        fromName:   student.name,
        fromEmail:  student.email || "",
        stars:      Number(stars),
        reviewText: text.trim(),
      });
    }
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ err: "כבר כתבת ביקורת על חונך זה" });
    }
    console.log(err);
    res.status(502).json({ err: err.message || "שגיאת שרת" });
  }
});

module.exports = router;
