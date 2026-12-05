// Model Writing - Bài viết
const mongoose = require('mongoose');

// Đề bài viết
const writingPromptSchema = new mongoose.Schema({
  title: { type: String, required: true },
  titleVi: { type: String },
  type: {
    type: String,
    enum: ['sentence_rewrite', 'email_reply', 'short_paragraph'],
    required: true
  },
  level: {
    type: String,
    enum: ['beginner', 'elementary', 'intermediate', 'upper-intermediate', 'advanced'],
    required: true
  },
  instruction: { type: String, required: true },
  instructionVi: { type: String },
  // Câu gốc (cho dạng viết lại câu)
  originalSentence: { type: String },
  // Ngữ cảnh (cho email, đoạn văn)
  context: { type: String },
  // Bài mẫu
  sampleAnswer: { type: String },
  sampleAnswerVi: { type: String },
  // Tiêu chí chấm điểm
  rubric: [{
    criterion: String, // Tiêu chí
    maxPoints: Number,
    description: String
  }],
  minWords: { type: Number, default: 30 },
  maxWords: { type: Number, default: 200 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// Bài nộp của user
const writingSubmissionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  prompt: { type: mongoose.Schema.Types.ObjectId, ref: 'WritingPrompt', required: true },
  content: { type: String, required: true },
  wordCount: { type: Number, default: 0 },
  // Điểm chấm theo tiêu chí
  scores: [{
    criterion: String,
    score: Number,
    maxPoints: Number
  }],
  totalScore: { type: Number, default: 0 },
  maxScore: { type: Number, default: 10 },
  // Nhận xét AI hoặc mock
  feedback: { type: String },
  corrections: [{
    original: String,
    corrected: String,
    explanation: String
  }],
  status: { type: String, enum: ['pending', 'graded'], default: 'pending' }
}, { timestamps: true });

module.exports = {
  WritingPrompt: mongoose.model('WritingPrompt', writingPromptSchema),
  WritingSubmission: mongoose.model('WritingSubmission', writingSubmissionSchema)
};
