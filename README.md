# 🎓 ACADEXIA Backend

Assistant IA pour étudiants - Backend Node.js avec MongoDB + Groq API

## 🚀 Quick Start

### 1. Installation

```bash
npm install
```

### 2. Configuration `.env`

Copie `.env.example` vers `.env` et configure:

```env
# MongoDB Atlas (Gratuit - https://www.mongodb.com/cloud/atlas)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/acadexia

# Groq API (Gratuit - https://console.groq.com)
GROQ_API_KEY=your-groq-api-key

# JWT Secret (Change this!)
JWT_SECRET=your-secret-key-change-in-production
```

### 3. Démarrer

**Mode développement:**
```bash
npm run dev
```

**Mode production:**
```bash
npm start
```

Le serveur démarre sur `http://localhost:5000`

---

## 📋 Structure du Projet

```
src/
├── config/           # Configuration (DB, Groq, Env)
├── models/          # Mongoose schemas
├── routes/          # API endpoints
├── services/        # Logique métier (Auth, AI)
├── middleware/      # Auth, Error handling
└── index.js         # Entry point
```

---

## 🔌 API Endpoints

### 🔐 **Authentication** (`/api/auth`)

#### Signup
```
POST /api/auth/signup
Content-Type: application/json

{
  "email": "student@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "schoolName": "University XYZ",
  "grade": "2ère année",
  "field": "Sciences"
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": "...",
    "email": "student@example.com",
    "firstName": "John",
    "xp": 0,
    "level": 1,
    "badges": []
  }
}
```

#### Login
```
POST /api/auth/login
{
  "email": "student@example.com",
  "password": "password123"
}
```

#### Get Profile
```
GET /api/auth/profile
Authorization: Bearer {token}
```

#### Update Profile
```
PUT /api/auth/profile
Authorization: Bearer {token}
{
  "firstName": "Jean",
  "schoolName": "École Poly"
}
```

---

### 📝 **Tasks** (`/api/tasks`)

#### Create Task
```
POST /api/tasks
Authorization: Bearer {token}
{
  "title": "Étudier maths",
  "description": "Chapitres 5-7",
  "day": "lundi",
  "month": "janvier",
  "date": "2026-01-20",
  "time": "14:30",
  "priority": "high"
}
```

#### Get All Tasks
```
GET /api/tasks
Authorization: Bearer {token}
```

#### Get Tasks by Month
```
GET /api/tasks/month/janvier
Authorization: Bearer {token}
```

#### Complete Task
```
PATCH /api/tasks/{taskId}/complete
Authorization: Bearer {token}
```

#### Delete Task
```
DELETE /api/tasks/{taskId}
Authorization: Bearer {token}
```

---

### 💬 **Chat AI** (`/api/chat`)

#### Send Message
```
POST /api/chat/message
Authorization: Bearer {token}
Content-Type: application/json

{
  "message": "Comment résoudre une équation du second degré?",
  "language": "fr"
}
```

**Response:**
```json
{
  "success": true,
  "response": {
    "role": "assistant",
    "content": "Une équation du second degré...",
    "isAcademic": true,
    "responseTime": 1250
  }
}
```

#### Get Chat History
```
GET /api/chat/history?limit=50
Authorization: Bearer {token}
```

#### Clear Chat History
```
DELETE /api/chat/history
Authorization: Bearer {token}
```

---

### 📚 **Courses** (`/api/courses`)

#### Create Course
```
POST /api/courses
Authorization: Bearer {token}
{
  "title": "Calcul Intégral",
  "module": "Mathématiques II",
  "description": "Cours sur les intégrales",
  "fileUrl": "https://example.com/file.pdf",
  "fileName": "calcul-integral.pdf",
  "fileType": "pdf"
}
```

#### Generate AI Summary
```
POST /api/courses/{courseId}/generate-summary
Authorization: Bearer {token}
{
  "courseContent": "Full text of the course..."
}
```

#### Generate AI Quiz
```
POST /api/courses/{courseId}/generate-quiz
Authorization: Bearer {token}
{
  "courseContent": "Full text of the course...",
  "count": 5
}
```

#### Get User Courses
```
GET /api/courses
Authorization: Bearer {token}
```

#### Get Single Course
```
GET /api/courses/{courseId}
Authorization: Bearer {token}
```

#### Delete Course
```
DELETE /api/courses/{courseId}
Authorization: Bearer {token}
```

---

### 🎯 **Quiz** (`/api/quizzes`)

#### Get Quiz
```
GET /api/quizzes/{quizId}
Authorization: Bearer {token}
```

#### Submit Quiz Answers
```
POST /api/quizzes/{quizId}/submit
Authorization: Bearer {token}
{
  "answers": [
    { "questionId": "q1_id", "selectedOption": 0 },
    { "questionId": "q2_id", "selectedOption": 2 }
  ],
  "timeSpent": 300
}
```

**Response:**
```json
{
  "success": true,
  "quiz": {...},
  "xpAwarded": 75,
  "userStats": {
    "xp": 150,
    "level": 2,
    "badges": ["perfect_score"]
  }
}
```

#### Get Quiz Results
```
GET /api/quizzes/results/{userId}
Authorization: Bearer {token}
```

---

### 🏆 **Gamification** (`/api/gamification`)

#### Get Stats
```
GET /api/gamification/stats
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "stats": {
    "xp": 250,
    "level": 3,
    "streak": 5,
    "badges": ["week_streak", "perfect_score"],
    "averageQuizScore": 85,
    "quizzesCompleted": 12,
    "studyHours": 24
  }
}
```

#### Get Leaderboard
```
GET /api/gamification/leaderboard?limit=10
Authorization: Bearer {token}
```

#### Get Progress to Next Level
```
GET /api/gamification/progress
Authorization: Bearer {token}
```

#### Update Streak
```
POST /api/gamification/update-streak
Authorization: Bearer {token}
```

---

## 🤖 AI Features

### Groq API Utilisation
- **Modèle**: Mixtral-8x7b-32768
- **Temps réponse**: < 1 seconde (généralement)
- **Gratuit**: Jusqu'à 30 requêtes/minute

### Fonctionnalités IA
1. **Chat académique** - Filtre les questions non éducatives
2. **Résumé de cours** - Génère un résumé structuré
3. **Quiz automatique** - Crée des questions QCM

---

## 🗄️ Base de Données

### MongoDB Atlas (Gratuit)
1. Créer un compte: https://www.mongodb.com/cloud/atlas
2. Créer un cluster gratuit (M0)
3. Créer un utilisateur et noter la chaîne de connexion
4. Coller dans `.env` (MONGODB_URI)

### Collections
- `users` - Profils étudiants
- `tasks` - Tâches du calendrier
- `courses` - Cours uploadés
- `quizzes` - Quizzes et résultats
- `chatmessages` - Historique chat

---

## 🚀 Déploiement (Railway)

### 1. Créer compte Railway
https://railway.app

### 2. Connecter GitHub
Pushe le code sur GitHub

### 3. Créer projet Railway
- Ajouter MongoDB Atlas
- Ajouter variables d'environnement
- Deploy!

```bash
# Railway CLI
railway login
railway init
railway deploy
```

---

## 📝 Notes de Développement

### Conventions
- Tous les endpoints retournent `{ success: true/false, ... }`
- JWT token valide 7 jours
- Tous les routes sensibles nécessitent authentication
- Les mots de passe sont hashés avec bcryptjs

### Testing
```bash
# Exemple avec curl
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Logs
```
✅ MongoDB connected
🎓 ACADEXIA BACKEND STARTED 🎓
```

---

## ❓ Troubleshooting

**MongoDB connection failed?**
- Vérifier MONGODB_URI dans `.env`
- Vérifier IP whitelist dans MongoDB Atlas

**Groq API error?**
- Vérifier GROQ_API_KEY
- Rate limit: max 30 req/min
- Free tier: limited usage

**Port 5000 déjà utilisé?**
```bash
# Trouver ce qui utilise le port
netstat -ano | findstr :5000

# Ou changer le port
PORT=3000 npm run dev
```

---

## 📞 Support

Pour questions ou issues:
1. Vérifier les logs
2. Vérifier `.env` configuration
3. Vérifier connexion MongoDB

---

**Version**: 2.0.0  
**Last Updated**: 2026-05-23  
**License**: MIT
