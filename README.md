# TutorMatch 🎓

A full stack web platform connecting students who need affordable tutoring with fellow students looking to earn while studying.

## 🌟 Features

- **Authentication** — User registration and login with secure session management
- **Tutor Search** — Real-time filtering to find the right tutor by subject, price, and availability
- **Favorites** — Save and manage your favorite tutors
- **Reviews** — Leave and read reviews for tutors
- **Projects Board** — Students can share their own projects with links for others to explore
- **Automated Notifications** — Scheduling and notifications powered by N8N workflows

## 🛠️ Tech Stack

**Frontend**
- React (component-based architecture)
- HTML5, CSS3, JavaScript

**Backend**
- Node.js + Express
- RESTful API design

**Database**
- MongoDB (structured schemas for users, tutors, and sessions)

**Automation**
- N8N — automated workflow management for notifications and scheduling

## 🚀 Getting Started

### Prerequisites
- Node.js installed
- MongoDB connection (local or Atlas)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yuyuber12/Final_project.git
cd Final_project
```

2. Install backend dependencies:
```bash
cd server
npm install
```

3. Install frontend dependencies:
```bash
cd ../client
npm install
```

4. Create a `.env` file in the `server` folder with your MongoDB connection string:
```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

5. Run the backend:
```bash
cd server
npm start
```

6. Run the frontend:
```bash
cd client
npm run dev
```

## 📁 Project Structure

```
Final_project/
├── client/          # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── context/
└── server/          # Node.js backend
    ├── models/
    ├── routes/
    ├── middlewares/
    └── db/
```

## 👨‍💻 Author

Yonatan Ber — [GitHub](https://github.com/yuyuber12)
