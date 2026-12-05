// Model Course - Khóa học
const mongoose = require('mongoose');

// Schema bài học
const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  content: { type: String }, // Nội dung lý thuyết (HTML/Markdown)
  examples: [{ english: String, vietnamese: String }],
  exercises: [{
    question: String,
    options: [String],
    correctAnswer: String,
    explanation: String
  }],
  duration: { type: Number, default: 15 }, // Phút đọc ước tính
  order: { type: Number, default: 0 }
});

// Schema chương học
const moduleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  lessons: [lessonSchema],
  order: { type: Number, default: 0 }
});

// Schema khóa học
const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  level: {
    type: String,
    enum: ['beginner', 'elementary', 'intermediate', 'upper-intermediate', 'advanced'],
    required: true
  },
  skill: {
    type: String,
    enum: ['reading', 'writing', 'vocab', 'mixed'],
    default: 'mixed'
  },
  thumbnail: { type: String, default: null },
  objectives: [String],
  modules: [moduleSchema],
  totalLessons: { type: Number, default: 0 },
  enrollCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  // Level điểm phù hợp để gợi ý
  minScore: { type: Number, default: 0 },
  maxScore: { type: Number, default: 100 }
}, { timestamps: true });

courseSchema.pre('save', function (next) {
  this.totalLessons = this.modules.reduce((sum, m) => sum + m.lessons.length, 0);
  next();
});

// Model đăng ký khóa học
const enrollmentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  enrolledAt: { type: Date, default: Date.now },
  completedAt: { type: Date },
  progress: { type: Number, default: 0 }, // %
  currentLesson: { type: mongoose.Schema.Types.ObjectId }
}, { timestamps: true });

// Model tiến độ bài học
const lessonProgressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  lesson: { type: mongoose.Schema.Types.ObjectId, required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date },
  exerciseScore: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = {
  Course: mongoose.model('Course', courseSchema),
  Enrollment: mongoose.model('Enrollment', enrollmentSchema),
  LessonProgress: mongoose.model('LessonProgress', lessonProgressSchema)
};
