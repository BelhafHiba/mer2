import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import 'express-async-errors';

import { connectDB } from './config/database.js';
import { config } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

// Routes
import authRoutes from './routes/auth.js';
import tasksRoutes from './routes/tasks.js';
import chatRoutes from './routes/chat.js';
import coursesRoutes from './routes/courses.js';
import quizzesRoutes from './routes/quizzes.js';
import gamificationRoutes from './routes/gamification.js';

// Connect to MongoDB
await connectDB();

const app = express();

// Middleware
app.use(helmet());
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Acadexia Backend is running',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/quizzes', quizzesRoutes);
app.use('/api/gamification', gamificationRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start server
const PORT = config.port;
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════╗
║   🎓 ACADEXIA BACKEND STARTED 🎓      ║
╠═══════════════════════════════════════╣
║ 🔗 Server: http://localhost:${PORT}     ║
║ 📦 Database: MongoDB Atlas            ║
║ 🤖 AI: Groq API (Mixtral)             ║
║ 🌍 CORS: ${config.corsOrigin}
║ 📝 Env: ${config.nodeEnv}                  ║
╚═══════════════════════════════════════╝
  `);
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  process.exit(0);
});

export default app;
