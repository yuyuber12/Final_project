// ============================================================
// api.js — פונקציה מרכזית לשליחת בקשות לשרת
// מה עושה: עוטפת את fetch עם URL בסיסי וHeaders אוטומטיים
// קשורים: config.js (SERVER_URL), כל הדפים והקונטקסטים משתמשים בה
// שימוש: api("/users/login", { method: "POST", body: JSON.stringify({...}) })
// ============================================================

import { SERVER_URL } from "../../config";

// api(path, options) — שולחת בקשה HTTP לשרת
// path: הנתיב היחסי, לדוגמה "/users/login"
// options: אובייקט אופציונלי כמו fetch רגיל (method, body, headers)
// מוסיפה אוטומטית:
//   - Content-Type: application/json
//   - x-api-key: הטוקן מ-localStorage (אם קיים) — auth middleware בשרת מצפה לו
export async function api(path, options = {}) {
  const token = localStorage.getItem("token"); // נשמר ב-AuthContext.login()
  return fetch(`${SERVER_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { "x-api-key": token }), // מוסיף טוקן רק אם קיים
      ...options.headers,
    },
  });
}
// export async function api(path, options = {}) {
//   const token = localStorage.getItem("token");
  
//   const headers = {
//     "Content-Type": "application/json",
//   };
  
//   if (token) {
//     headers["x-api-key"] = token;
//   }
  
//   if (options.headers) {
//     const extraHeaders = options.headers;
//     for (const key in extraHeaders) {
//       headers[key] = extraHeaders[key];
//     }
//   }
  
//   return fetch(`${SERVER_URL}${path}`, {
//     method: options.method,
//     body: options.body,
//     headers: headers,
//   });
// }

