import mongoose from 'mongoose';

const quizSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    title: String,
    questions: [
      {
        _id: mongoose.Schema.Types.ObjectId,
        text: {
          type: String,
          required: true,
        },
        options: [
          {
            type: String,
            required: true,
          },
        ],
        correctAnswer: {
          type: Number,
          required: true,
        },
        userAnswer: Number,
        isCorrect: Boolean,
        explanation: String,
      },
    ],
    score: {
      type: Number,
      default: 0,
    },
    maxScore: {
      type: Number,
      default: 0,
    },
    percentage: {
      type: Number,
      default: 0,
    },
    attempts: {
      type: Number,
      default: 1,
    },
    timeSpent: Number, // in seconds
    aiGenerated: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

quizSchema.index({ userId: 1, courseId: 1 });

export default mongoose.model('Quiz', quizSchema);
