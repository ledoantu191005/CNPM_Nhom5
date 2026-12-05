// Model Vocab - Từ vựng
const mongoose = require('mongoose');

// Chủ đề từ vựng
const vocabTopicSchema = new mongoose.Schema({
  name: { type: String, required: true },
  nameVi: { type: String },
  level: {
    type: String,
    enum: ['beginner', 'elementary', 'intermediate', 'upper-intermediate', 'advanced'],
    required: true
  },
  icon: { type: String, default: '📚' },
  wordCount: { type: Number, default: 0 }
}, { timestamps: true });

// Từ vựng
const vocabWordSchema = new mongoose.Schema({
  word: { type: String, required: true },
  phonetic: { type: String }, // Phiên âm IPA
  partOfSpeech: {
    type: String,
    enum: ['noun', 'verb', 'adjective', 'adverb', 'preposition', 'conjunction', 'phrase', 'other'],
    required: true
  },
  meaning: { type: String, required: true }, // Nghĩa tiếng Việt
  definition: { type: String }, // Định nghĩa tiếng Anh
  examples: [{
    english: String,
    vietnamese: String
  }],
  synonyms: [String],
  antonyms: [String],
  image: { type: String, default: null },
  topic: { type: mongoose.Schema.Types.ObjectId, ref: 'VocabTopic' },
  level: {
    type: String,
    enum: ['beginner', 'elementary', 'intermediate', 'upper-intermediate', 'advanced']
  },
  tags: [String]
}, { timestamps: true });

// Từ vựng của từng user (trạng thái học)
const userVocabSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  word: { type: mongoose.Schema.Types.ObjectId, ref: 'VocabWord', required: true },
  status: {
    type: String,
    enum: ['new', 'learning', 'review', 'mastered'],
    default: 'new'
  },
  // Spaced repetition
  interval: { type: Number, default: 1 }, // Số ngày đến lần ôn tiếp
  easeFactor: { type: Number, default: 2.5 }, // Hệ số dễ (SM-2 algorithm)
  repetitions: { type: Number, default: 0 }, // Số lần đúng liên tiếp
  nextReviewDate: { type: Date, default: Date.now },
  lastReviewDate: { type: Date },
  // Thống kê
  correctCount: { type: Number, default: 0 },
  incorrectCount: { type: Number, default: 0 }
}, { timestamps: true });

// Giỏ từ vựng (bookmarked)
const vocabBookmarkSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  word: { type: mongoose.Schema.Types.ObjectId, ref: 'VocabWord', required: true },
  addedAt: { type: Date, default: Date.now }
});

module.exports = {
  VocabTopic: mongoose.model('VocabTopic', vocabTopicSchema),
  VocabWord: mongoose.model('VocabWord', vocabWordSchema),
  UserVocab: mongoose.model('UserVocab', userVocabSchema),
  VocabBookmark: mongoose.model('VocabBookmark', vocabBookmarkSchema)
};
