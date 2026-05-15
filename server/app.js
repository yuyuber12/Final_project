// ============================================================
// app.js — נקודת הכניסה הראשית של השרת (Server Entry Point)
// מה עושה: מפעיל את שרת Express, מגדיר middleware ומחבר את כל ה-routes
// קשורים: db/mongoConnect.js (חיבור DB), routes/configRoutes.js (כל הנתיבים)
// ============================================================

require('dotenv').config(); // טוען משתני סביבה מקובץ .env (PORT, MONGO_URL, TOKEN_KEY)

const express = require("express");
const cors = require("cors");
const path = require("path");
const { configRoutes } = require("./routes/configRoutes"); // מייבא את כל ה-routes
require("./db/mongoConnect"); // מחבר למסד הנתונים MongoDB Atlas

const app = express();

// middleware — מעבד כל בקשה לפני שהיא מגיעה ל-route
app.use(cors());            // מאפשר לדפדפן (localhost:5173) לשלוח בקשות לשרת (localhost:3001)
app.use(express.json());    // מאפשר קריאת body בפורמט JSON בכל בקשה
app.use(express.static(path.join(__dirname,"public"))); // מגיש קבצים סטטיים מתיקיית public

// נתיב ברירת מחדל — מגיש את index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/index.html'));
});

// רישום כל ה-routes: /users, /lessons, /reviews
// ראה routes/configRoutes.js לפירוט
configRoutes(app);

// הפעלת השרת — PORT מגיע מ-.env או 3001 כברירת מחדל
// הלקוח מתחבר ל-SERVER_URL שמוגדר ב-client/config.js
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});
