// ============================================================
// configRoutes.js — רישום כל ה-routes בשרת
// מה עושה: מחבר כל קובץ routes לנתיב (prefix) מסוים
// קשורים: נקרא מ-app.js פעם אחת בהפעלה
//          כל קריאה מהלקוח (client/src/utils/api.js) מגיעה לכאן לפי הנתיב
// ============================================================

const indexR   = require("./index");   // GET / — בדיקת תקינות
const usersR   = require("./users");   // /users — הרשמה, התחברות, פרופיל, מועדפים
const lessonsR = require("./lessons"); // /lessons — יצירה, הזמנה, ביטול שיעורים
const reviewsR = require("./reviews"); // /reviews — ביקורות על חונכים

exports.configRoutes = (app) => {
  app.use("/", indexR);        // ראה index.js
  app.use("/users", usersR);   // ראה users.js
  app.use("/lessons", lessonsR); // ראה lessons.js
  app.use("/reviews", reviewsR); // ראה reviews.js
}
