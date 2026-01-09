import express from 'express';
import { body, validationResult } from 'express-validator';
import Course from '../models/Course.js';
import Module from '../models/Module.js';
import User from '../models/User.js';
import { authenticate, authorize, optionalAuth } from '../middleware/auth.js';
import nlpService from '../services/nlpService.js';
import translationService from '../services/translationService.js';

const router = express.Router();

router.get('/', optionalAuth, async (req, res) => {
  try {
    const { category, level, targetAudience, search, language, page = 1, limit = 12, sortBy = 'createdAt', order = 'desc' } = req.query;

    const query = { isPublished: true };
    if (category) query.category = category;
    if (level) query.level = level;
    if (targetAudience) query.targetAudience = targetAudience;
    if (language) query['languages.code'] = language;
    if (search) query.$text = { $search: search };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOrder = order === 'desc' ? -1 : 1;

    const courses = await Course.find(query)
      .populate('instructor', 'firstName lastName email')
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Course.countDocuments(query);

    res.json({
      courses,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
});

router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('instructor', 'firstName lastName email profileImage')
      .populate('modules');

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (!course.isPublished && (!req.user || req.user.userCategory !== 'admin')) {
      return res.status(403).json({ error: 'Course not available' });
    }

    res.json(course);
  } catch (error) {
    console.error('Error fetching course:', error);
    res.status(500).json({ error: 'Failed to fetch course' });
  }
});

router.post('/', authenticate, authorize('admin', 'instructor'),
  [
    body('title').trim().notEmpty(),
    body('description').trim().notEmpty(),
    body('category').notEmpty(),
    body('level').isIn(['beginner', 'intermediate', 'advanced', 'expert']),
    body('targetAudience').isArray()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const courseData = {
        ...req.body,
        instructor: req.user._id,
        slug: req.body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      };

      const keywords = nlpService.extractKeywords(req.body.description, 10);
      courseData.tags = [...new Set([...keywords, ...(req.body.tags || [])])];

      const course = new Course(courseData);
      await course.save();

      res.status(201).json({ message: 'Course created successfully', course });
    } catch (error) {
      console.error('Error creating course:', error);
      res.status(500).json({ error: 'Failed to create course' });
    }
  }
);

router.post('/:id/enroll', authenticate, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course || !course.isPublished) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const user = await User.findById(req.user._id);
    const alreadyEnrolled = user.enrolledCourses.some(ec => ec.courseId.toString() === course._id.toString());

    if (alreadyEnrolled) {
      return res.status(400).json({ error: 'Already enrolled in this course' });
    }

    user.enrolledCourses.push({
      courseId: course._id,
      enrolledAt: new Date(),
      progress: 0,
      status: 'in_progress'
    });

    course.enrollmentCount += 1;
    await Promise.all([user.save(), course.save()]);

    res.json({ message: 'Successfully enrolled in course', enrollment: user.enrolledCourses[user.enrolledCourses.length - 1] });
  } catch (error) {
    console.error('Enrollment error:', error);
    res.status(500).json({ error: 'Enrollment failed' });
  }
});

router.get('/:id/modules', authenticate, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const user = await User.findById(req.user._id);
    const enrollment = user.enrolledCourses.find(ec => ec.courseId.toString() === course._id.toString());

    if (!enrollment && req.user.userCategory !== 'admin' && req.user.userCategory !== 'instructor') {
      return res.status(403).json({ error: 'Not enrolled in this course' });
    }

    const modules = await Module.find({ courseId: course._id }).sort({ order: 1 });

    res.json({
      modules,
      completedModules: enrollment?.completedModules || [],
      progress: enrollment?.progress || 0
    });
  } catch (error) {
    console.error('Error fetching modules:', error);
    res.status(500).json({ error: 'Failed to fetch modules' });
  }
});

router.post('/:courseId/modules/:moduleId/complete', authenticate, async (req, res) => {
  try {
    const { courseId, moduleId } = req.params;
    const user = await User.findById(req.user._id);
    const enrollment = user.enrolledCourses.find(ec => ec.courseId.toString() === courseId);

    if (!enrollment) {
      return res.status(403).json({ error: 'Not enrolled in this course' });
    }

    if (!enrollment.completedModules.includes(moduleId)) {
      enrollment.completedModules.push(moduleId);
    }

    const course = await Course.findById(courseId);
    const totalModules = course.modules.length;
    enrollment.progress = (enrollment.completedModules.length / totalModules) * 100;

    if (enrollment.progress === 100) {
      enrollment.status = 'completed';
      course.completionCount += 1;
      await course.save();
    }

    await user.save();

    res.json({
      message: 'Module marked as complete',
      progress: enrollment.progress,
      completedModules: enrollment.completedModules.length,
      totalModules
    });
  } catch (error) {
    console.error('Error completing module:', error);
    res.status(500).json({ error: 'Failed to complete module' });
  }
});

router.post('/:id/review', authenticate,
  [
    body('rating').isInt({ min: 1, max: 5 }),
    body('comment').optional().trim()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const course = await Course.findById(req.params.id);
      if (!course) {
        return res.status(404).json({ error: 'Course not found' });
      }

      const existingReview = course.reviews.find(r => r.userId.toString() === req.user._id.toString());

      if (existingReview) {
        existingReview.rating = req.body.rating;
        existingReview.comment = req.body.comment;
        existingReview.createdAt = new Date();
      } else {
        course.reviews.push({
          userId: req.user._id,
          rating: req.body.rating,
          comment: req.body.comment
        });
      }

      const totalRating = course.reviews.reduce((sum, r) => sum + r.rating, 0);
      course.rating.average = totalRating / course.reviews.length;
      course.rating.count = course.reviews.length;

      await course.save();

      res.json({ message: 'Review submitted successfully', rating: course.rating });
    } catch (error) {
      console.error('Error submitting review:', error);
      res.status(500).json({ error: 'Failed to submit review' });
    }
  }
);

export default router;
