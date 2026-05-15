// ============================================================
// mongoConnect.js — חיבור למסד הנתונים MongoDB Atlas
// מה עושה: פותח חיבור יחיד ל-MongoDB שנשאר פתוח כל עוד השרת רץ
// קשורים: נקרא מ-app.js פעם אחת בהפעלה, משמש את כל ה-Models (userModel, lessonModel, reviewModel)
// ============================================================

require('dotenv').config(); // MONGO_URL מגיע מ-.env

const mongoose = require('mongoose');

main().catch(err => console.log(err));

// חיבור א-סינכרוני — ממתין עד שהחיבור ל-Atlas מצליח
async function main() {
  await mongoose.connect(process.env.MONGO_URL);
  console.log("mongo connect FinalProject Atlas")
}
