// ============================================================
// main.jsx — נקודת הכניסה של האפליקציה (Client Entry Point)
// מה עושה: רנדר את קומפוננטת App לתוך div#root שב-index.html
// קשורים: App.jsx (קומפוננטת שורש), index.css (עיצוב גלובלי)
// ============================================================

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// StrictMode — מפעיל בדיקות נוספות בפיתוח (גורם לרינדור כפול במצב dev)
createRoot(document.getElementById('root')).render(
    <StrictMode>
        <App />
    </StrictMode>,
)
