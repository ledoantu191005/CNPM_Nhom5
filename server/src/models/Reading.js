// Model Reading - Bài đọc
const mongoose = require('mongoose');

const readingQuestionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  questionVi: { type: String },
  options: [String],
  correctAnswer: { type: String },
  explanation: { type: String },
  explanationVi: { type: String },
  order: { type: Number, default: 0 }
});

const readingPassageSchema = new mongoose.Schema({
  title: { type: String, required: true },
  titleVi: { type: String },
  topic: {
    type: String,
    enum: ['email', 'announcement', 'advertisement', 'article', 'report', 'letter', 'memo', 'schedule', 'other'],
    default: 'article'
  },
  level: {
    type: String,
    enum: ['beginner', 'elementary', 'intermediate', 'upper-intermediate', 'advanced'],
    required: true
  },
  // Nội dung tiếng Anh (từng đoạn để hỗ trợ dịch song ngữ)
  paragraphs: [{
    english: { type: String, required: true },
    vietnamese: { type: String }
  }],
  source: { type: String }, // Nguồn tham khảo
  questions: [readingQuestionSchema],
  // Các từ trong bài có thể click để xem nghĩa
  keyWords: [{
    word: String,
    phonetic: String,
    partOfSpeech: String,
    meaning: String,
    example: String
  }],
  viewCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('ReadingPassage', readingPassageSchema);
