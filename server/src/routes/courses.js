// Routes khóa học
const express = require('express');
const router = express.Router();
const { protect, optionalAuth } = require('../middleware/auth');
const { Course, Enrollment, LessonProgress } = require('../models/Course');

// @route GET /api/courses
// @desc  Danh sách khóa học
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { level, skill, page = 1, limit = 12 } = req.query;
    const filter = { isActive: true };
    if (level) filter.level = level;
    if (skill) filter.skill = skill;

    const courses = await Course.find(filter)
      .select('title description level skill thumbnail objectives totalLessons enrollCount')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Course.countDocuments(filter);
    res.json({ success: true, data: courses, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/courses/:id
// @desc  Chi tiết khóa học
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course || !course.isActive) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy khóa học' });
    }

    // Nếu đã đăng nhập, kiểm tra xem đã đăng ký chưa và lấy danh sách bài đã hoàn thành
    let enrollment = null;
    let completedLessonIds = [];
    if (req.user) {
      enrollment = await Enrollment.findOne({ user: req.user._id, course: course._id });
      if (enrollment) {
        const progresses = await LessonProgress.find({
          user: req.user._id,
          course: course._id,
          completed: true
        }).select('lesson');
        completedLessonIds = progresses.map(p => p.lesson.toString());
      }
    }

    // Ẩn nội dung chi tiết bài học (content, examples, exercises) nếu chưa đăng nhập hoặc chưa đăng ký khóa học
    const courseData = course.toObject();
    if (!enrollment) {
      courseData.modules = (courseData.modules || []).map(mod => ({
        ...mod,
        lessons: (mod.lessons || []).map(lesson => ({
          _id: lesson._id,
          title: lesson.title,
          description: lesson.description,
          duration: lesson.duration,
          order: lesson.order
        }))
      }));
    }

    res.json({ success: true, data: courseData, enrollment, completedLessonIds });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route POST /api/courses/:id/enroll
// @desc  Đăng ký khóa học
router.post('/:id/enroll', protect, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course || !course.isActive) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy khóa học' });
    }

    const existing = await Enrollment.findOne({ user: req.user._id, course: course._id });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Bạn đã đăng ký khóa học này rồi' });
    }

    const firstLessonId = course.modules?.[0]?.lessons?.[0]?._id || null;
    const enrollment = await Enrollment.create({
      user: req.user._id,
      course: course._id,
      currentLesson: firstLessonId
    });
    await Course.findByIdAndUpdate(course._id, { $inc: { enrollCount: 1 } });

    res.json({ success: true, message: 'Đăng ký khóa học thành công!', data: enrollment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/courses/:courseId/lessons/:lessonId
// @desc  Nội dung bài học
router.get('/:courseId/lessons/:lessonId', protect, async (req, res) => {
  try {
    const enrollment = await Enrollment.findOne({ user: req.user._id, course: req.params.courseId });
    if (!enrollment) {
      return res.status(403).json({ success: false, message: 'Bạn chưa đăng ký khóa học này' });
    }

    const course = await Course.findById(req.params.courseId);
    let lesson = null;
    course.modules.forEach(m => {
      const found = m.lessons.id(req.params.lessonId);
      if (found) lesson = found;
    });

    if (!lesson) return res.status(404).json({ success: false, message: 'Không tìm thấy bài học' });

    const progress = await LessonProgress.findOne({ user: req.user._id, lesson: req.params.lessonId });
    res.json({ success: true, data: lesson, progress });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route POST /api/courses/:courseId/lessons/:lessonId/complete
// @desc  Đánh dấu hoàn thành bài học
router.post('/:courseId/lessons/:lessonId/complete', protect, async (req, res) => {
  try {
    const enrollment = await Enrollment.findOne({ user: req.user._id, course: req.params.courseId });
    if (!enrollment) {
      return res.status(403).json({ success: false, message: 'Bạn chưa đăng ký khóa học này' });
    }

    const { exerciseScore } = req.body;

    let progress = await LessonProgress.findOne({ user: req.user._id, lesson: req.params.lessonId });
    if (progress) {
      progress.completed = true;
      progress.completedAt = new Date();
      if (exerciseScore !== undefined) progress.exerciseScore = exerciseScore;
      await progress.save();
    } else {
      progress = await LessonProgress.create({
        user: req.user._id,
        lesson: req.params.lessonId,
        course: req.params.courseId,
        completed: true,
        completedAt: new Date(),
        exerciseScore: exerciseScore || 0
      });
    }

    // Tính lại tiến độ khóa học
    const course = await Course.findById(req.params.courseId);
    const totalLessons = course.modules?.reduce((sum, m) => sum + (m.lessons?.length || 0), 0) || course.totalLessons || 0;
    const completedCount = await LessonProgress.countDocuments({
      user: req.user._id,
      course: req.params.courseId,
      completed: true
    });
    const percent = totalLessons > 0 ? Math.min(100, Math.round((completedCount / totalLessons) * 100)) : 0;

    await Enrollment.findOneAndUpdate(
      { user: req.user._id, course: req.params.courseId },
      { progress: percent, currentLesson: req.params.lessonId },
      { new: true }
    );

    res.json({ success: true, message: 'Đã hoàn thành bài học!', progress: percent });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route GET /api/courses/my/enrolled
// @desc  Khóa học của tôi
router.get('/my/enrolled', protect, async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ user: req.user._id })
      .populate('course', 'title level skill thumbnail totalLessons')
      .sort({ updatedAt: -1 });
    res.json({ success: true, data: enrollments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
