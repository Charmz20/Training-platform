import express from 'express';
import { body, validationResult } from 'express-validator';
import Module from '../models/Module.js';
import Course from '../models/Course.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticate, authorize('admin', 'instructor'),
  [
    body('courseId').isMongoId(),
    body('title').trim().notEmpty(),
    body('description').trim().notEmpty(),
    body('order').isInt({ min: 1 }),
    body('moduleType').isIn(['theory', 'practical', 'hands_on_project', 'test', 'mixed'])
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const course = await Course.findById(req.body.courseId);
      if (!course) {
        return res.status(404).json({ error: 'Course not found' });
      }

      if (course.instructor.toString() !== req.user._id.toString() && req.user.userCategory !== 'admin') {
        return res.status(403).json({ error: 'Not authorized to add modules to this course' });
      }

      const module = new Module(req.body);
      await module.save();

      course.modules.push(module._id);
      await course.save();

      res.status(201).json({ message: 'Module created successfully', module });
    } catch (error) {
      console.error('Error creating module:', error);
      res.status(500).json({ error: 'Failed to create module' });
    }
  }
);

router.get('/:id', authenticate, async (req, res) => {
  try {
    const module = await Module.findById(req.params.id);
    if (!module) {
      return res.status(404).json({ error: 'Module not found' });
    }

    res.json(module);
  } catch (error) {
    console.error('Error fetching module:', error);
    res.status(500).json({ error: 'Failed to fetch module' });
  }
});

router.put('/:id', authenticate, authorize('admin', 'instructor'), async (req, res) => {
  try {
    const module = await Module.findById(req.params.id);
    if (!module) {
      return res.status(404).json({ error: 'Module not found' });
    }

    const course = await Course.findById(module.courseId);
    if (course.instructor.toString() !== req.user._id.toString() && req.user.userCategory !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to update this module' });
    }

    Object.assign(module, req.body);
    await module.save();

    res.json({ message: 'Module updated successfully', module });
  } catch (error) {
    console.error('Error updating module:', error);
    res.status(500).json({ error: 'Failed to update module' });
  }
});

router.delete('/:id', authenticate, authorize('admin', 'instructor'), async (req, res) => {
  try {
    const module = await Module.findById(req.params.id);
    if (!module) {
      return res.status(404).json({ error: 'Module not found' });
    }

    const course = await Course.findById(module.courseId);
    if (course.instructor.toString() !== req.user._id.toString() && req.user.userCategory !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this module' });
    }

    course.modules = course.modules.filter(m => m.toString() !== module._id.toString());
    await course.save();

    await Module.findByIdAndDelete(req.params.id);

    res.json({ message: 'Module deleted successfully' });
  } catch (error) {
    console.error('Error deleting module:', error);
    res.status(500).json({ error: 'Failed to delete module' });
  }
});

export default router;
