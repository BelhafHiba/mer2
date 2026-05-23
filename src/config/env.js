import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/acadexia',
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
  groqApiKey: process.env.GROQ_API_KEY,
  uploadDir: process.env.UPLOAD_DIR || './uploads',
  corsOrigin: process.env.CORS_ORIGIN || '*',
};

if (!config.groqApiKey) {
  console.warn('⚠️  GROQ_API_KEY not set. Chat AI will not work.');
}
