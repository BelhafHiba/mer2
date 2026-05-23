import { getGroqClient, isGroqAvailable } from '../config/groq.js';
import ChatMessage from '../models/ChatMessage.js';

const ACADEMIC_FILTER_PROMPT = `Analyse cette question d'étudiant et détermine si elle est académique/éducative.
Réponds UNIQUEMENT par un JSON: {"isAcademic": true/false, "score": 0-1}

Exemples académiques: mathématiques, histoire, sciences, littérature, devoirs, cours, révisions
Exemples NON académiques: achats de cadeaux, recommandations de restaurants, films

Question: "{question}"`;

const ACADEMIC_RESPONSE_SYSTEM = `Tu es un assistant IA pour les étudiants.
- Réponds UNIQUEMENT aux questions éducatives
- Sois concis et efficace
- Détecte la langue de la question et réponds dans la même langue
- Utilise des explications claires et structurées
- Si la question n'est pas académique, refuse poliment`;

export class AIService {
  static async isAcademicQuestion(question) {
    if (!isGroqAvailable()) {
      return { isAcademic: true, score: 0.5 };
    }

    try {
      const client = getGroqClient();
      const response = await client.messages.create({
        model: 'mixtral-8x7b-32768',
        max_tokens: 100,
        messages: [
          {
            role: 'user',
            content: ACADEMIC_FILTER_PROMPT.replace('{question}', question),
          },
        ],
      });

      const content = response.content[0].text;
      const parsed = JSON.parse(content);
      return parsed;
    } catch (error) {
      console.warn('Failed to filter question:', error);
      return { isAcademic: true, score: 0.5 };
    }
  }

  static async chat(userId, message, language = 'fr') {
    if (!isGroqAvailable()) {
      throw new Error('AI service not available');
    }

    // Check if question is academic
    const { isAcademic, score } = await this.isAcademicQuestion(message);

    if (!isAcademic) {
      return {
        role: 'assistant',
        content: language === 'fr'
          ? 'Je suis un assistant académique. Je peux vous aider avec vos études, révisions, et questions éducatives.'
          : 'I am an academic assistant. I can help you with studies, revisions, and educational questions.',
        isAcademic: false,
      };
    }

    try {
      const client = getGroqClient();
      const startTime = Date.now();

      const response = await client.messages.create({
        model: 'mixtral-8x7b-32768',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: `(Réponds en ${language})\n\n${message}`,
          },
        ],
        system: ACADEMIC_RESPONSE_SYSTEM,
      });

      const responseTime = Date.now() - startTime;
      const content = response.content[0].text;

      // Save message to database
      await ChatMessage.create({
        userId,
        role: 'user',
        content: message,
        language,
        isAcademic,
        relevanceScore: score,
        responseTime,
      });

      await ChatMessage.create({
        userId,
        role: 'assistant',
        content,
        language,
        isAcademic: true,
        responseTime,
      });

      return {
        role: 'assistant',
        content,
        isAcademic: true,
        responseTime,
      };
    } catch (error) {
      console.error('AI chat error:', error);
      throw new Error('Failed to generate response');
    }
  }

  static async generateCourseSummary(courseContent) {
    if (!isGroqAvailable()) {
      throw new Error('AI service not available');
    }

    try {
      const client = getGroqClient();

      const response = await client.messages.create({
        model: 'mixtral-8x7b-32768',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: `Crée un résumé concis et structuré de ce cours:

${courseContent}

Format: Utilisez des listes à puces et des sections claires.`,
          },
        ],
      });

      return response.content[0].text;
    } catch (error) {
      console.error('Course summary error:', error);
      throw new Error('Failed to generate summary');
    }
  }

  static async generateQuizQuestions(courseContent, count = 5) {
    if (!isGroqAvailable()) {
      throw new Error('AI service not available');
    }

    try {
      const client = getGroqClient();

      const response = await client.messages.create({
        model: 'mixtral-8x7b-32768',
        max_tokens: 2048,
        messages: [
          {
            role: 'user',
            content: `Génère ${count} questions QCM basées sur ce cours. Réponds UNIQUEMENT en JSON.

Format JSON:
{
  "questions": [
    {
      "text": "Question?",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": 0,
      "explanation": "Pourquoi c'est correct"
    }
  ]
}

Cours:
${courseContent}`,
          },
        ],
      });

      const content = response.content[0].text;
      const parsed = JSON.parse(content);
      return parsed.questions;
    } catch (error) {
      console.error('Quiz generation error:', error);
      throw new Error('Failed to generate quiz');
    }
  }
}
