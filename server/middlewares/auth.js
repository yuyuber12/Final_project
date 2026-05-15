// ============================================================
// auth.js — Middleware לאימות משתמש באמצעות JWT Token
// מה עושה: בודק שהבקשה כוללת טוקן תקין לפני שהיא מגיעה ל-route
// קשורים: משמש routes/users.js, routes/lessons.js, routes/reviews.js
//          הטוקן נוצר ב-userModel.js (createToken) בעת הרשמה/התחברות
//          הלקוח שולח את הטוקן דרך client/src/utils/api.js (header: x-api-key)
// ============================================================

const jwt = require("jsonwebtoken")
require("dotenv").config(); // TOKEN_KEY מגיע מ-.env


// auth — מאמת שהמשתמש מחובר (כל משתמש רשום)
// שימוש: router.get("/route", auth, handler) — מוסיפים לפני ה-handler
// אחרי אימות מוצלח: req.tokenData = { _id, role } — זמין ב-handler
exports.auth = (req,res,next) => {
   const token = req.header("x-api-key"); // הלקוח שולח את הטוקן בheader הזה (ראה utils/api.js)

   console.log("Token received:", token);
   if(!token){
     return res.status(401).json({error:"You must send token"})
   }
   try{
     const tokenData = jwt.verify(token,process.env.TOKEN_KEY) // פענוח הטוקן
     console.log("Decoded token:", tokenData);
     req.tokenData = tokenData // מוסיף לבקשה: { _id: userId, role: "student"/"admin" }
     next() // ממשיך ל-handler של ה-route
   }
   catch(err){
     return res.status(401).json({msg:"Token invalid or expired"})
   }
}

// authAdmin — מאמת שהמשתמש הוא אדמין בלבד
// שימוש: router.get("/list", authAdmin, handler)
exports.authAdmin = (req,res,next) => {
   const token = req.header("x-api-key");

   console.log("Token received:", token);
   if(!token){
     return res.status(401).json({error:"You must send token"})
   }
   try{
     const tokenData = jwt.verify(token,process.env.TOKEN_KEY)
     console.log("Decoded token:", tokenData);
     if(tokenData.role != "admin"){
        return res.status(401).json({msg:"you must be an admin in this endpiont"})
     }
     req.tokenData = tokenData
     next()
   }
   catch(err){
     return res.status(401).json({msg:"Token invalid or expired"})
   }
}
