import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    module: {
      type: String,
      required: true,
    },
    description: String,
    fileUrl: String, // Path to uploaded file (PDF, image, etc)
    fileName: String,
    fileType: String, // pdf, image, docx, etc
    aiSummary: String, // AI-generated summary
    summaryGeneratedAt: Date,
    quizzes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quiz',
      },
    ],
    coverImage: String, // Optional cover image
    tags: [String], // For easier search
    isPublic: {
      type: Boolean,
      default: false, // Private by default
    },
  },
  { timestamps: true }
);

courseSchema.index({ userId: 1 });
courseSchema.index({ title: 'text', module: 'text' });

export default mongoose.model('Course', courseSchema);
