import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    language: {
      type: String,
      default: 'fr', // French by default, but can be auto-detected
    },
    isAcademic: {
      type: Boolean,
      default: true,
    },
    relevanceScore: Number, // AI confidence that question is academic (0-1)
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
    },
    tokens: {
      input: Number,
      output: Number,
    },
    responseTime: Number, // in ms
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ChatConversation',
    },
  },
  { timestamps: true }
);

chatMessageSchema.index({ userId: 1, createdAt: -1 });
chatMessageSchema.index({ conversation: 1 });

export default mongoose.model('ChatMessage', chatMessageSchema);
