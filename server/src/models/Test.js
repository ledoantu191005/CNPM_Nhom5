// Model Test - Đề thi
const mongoose = require('mongoose');

// Schema cho câu hỏi
const questionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['reading_comprehension', 'fill_blank_sentence', 'fill_blank_passage', 'vocab_grammar', 'true_false', 'short_writing'],
    required: true
  },
  // Đoạn văn (dùng cho reading_comprehension, fill_blank_passage, true_false)
  passage: { type: String },
  passageTranslation: { type: String }, // Bản dịch tiếng Việt
  // Câu hỏi chính
  question: { type: String, required: true },
  questionVi: { type: String }, // Câu hỏi tiếng Việt
  // Đáp án (cho trắc nghiệm)
  options: [{ type: String }],
  correctAnswer: { type: String },
  // Dành cho câu điền từ: vị trí blank trong đoạn văn
  blankPosition: { type: Number },
  // Giải thích đáp án
  explanation: { type: String },
  explanationVi: { type: String },
  // Đề bài viết ngắn
  writingPrompt: { type: String },
  sampleAnswer: { type: String },
  // Điểm cho câu hỏi này
  points: { type: Number, default: 1 },
  order: { type: Number, default: 0 }
});

const testSchema = new mongoose.Schema({
  title: { type: String, required: true },
  titleVi: { type: String },
  description: { type: String },
  descriptionVi: { type: String },
  level: {
    type: String,
    enum: ['beginner', 'elementary', 'intermediate', 'upper-intermediate', 'advanced'],
    required: true
  },
  duration: { type: Number, required: true }, // Phút
  totalQuestions: { type: Number, default: 0 },
  totalPoints: { type: Number, default: 0 },
  questions: [questionSchema],
  tags: [String],
  isActive: { type: Boolean, default: true },
  attemptCount: { type: Number, default: 0 }
}, { timestamps: true });

// Cập nhật tổng số câu khi lưu
testSchema.pre('save', function (next) {
  this.totalQuestions = this.questions.length;
  this.totalPoints = this.questions.reduce((sum, q) => sum + (q.points || 1), 0);
  next();
});

// Model lịch sử làm bài
const testAttemptSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false, default: null },
  isGuest: { type: Boolean, default: false },
  test: { type: mongoose.Schema.Types.ObjectId, ref: 'Test', required: true },
  answers: [{
    questionId: mongoose.Schema.Types.ObjectId,
    userAnswer: String,
    isCorrect: Boolean,
    points: Number
  }],
  score: { type: Number, default: 0 },
  totalPoints: { type: Number, default: 0 },
  percentage: { type: Number, default: 0 },
  timeSpent: { type: Number, default: 0 }, // Giây
  completedAt: { type: Date },
  status: { type: String, enum: ['in_progress', 'completed', 'timed_out'], default: 'in_progress' },
  // Phân tích theo kỹ năng
  skillAnalysis: {
    reading: { correct: Number, total: Number },
    writing: { correct: Number, total: Number },
    vocab: { correct: Number, total: Number }
  },
  // Level được đề xuất
  suggestedLevel: String
}, { timestamps: true });

module.exports = {
  Test: mongoose.model('Test', testSchema),
  TestAttempt: mongoose.model('TestAttempt', testAttemptSchema)
};
