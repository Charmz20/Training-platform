import express from 'express';
import { body, validationResult } from 'express-validator';
import { Assignment, Submission } from '../models/Assignment.js';
import Course from '../models/Course.js';
import User from '../models/User.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticate, authorize('instructor', 'admin'),
  [
    body('courseId').isMongoId(),
    body('moduleId').isMongoId(),
    body('title').trim().notEmpty(),
    body('description').trim().notEmpty(),
    body('instructions').trim().notEmpty(),
    body('dueDate').isISO8601(),
    body('totalPoints').isInt({ min: 1 })
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const assignment = new Assignment({
        ...req.body,
        instructorId: req.user._id
      });

      await assignment.save();
      res.status(201).json({ message: 'Assignment created successfully', assignment });
    } catch (error) {
      console.error('Error creating assignment:', error);
      res.status(500).json({ error: 'Failed to create assignment' });
    }
  }
);

router.get('/course/:courseId', authenticate, async (req, res) => {
  try {
    const { courseId } = req.params;
    const query = { courseId, isPublished: true };

    if (req.user.userCategory === 'instructor') {
      query.instructorId = req.user._id;
      delete query.isPublished;
    }

    const assignments = await Assignment.find(query)
      .populate('instructorId', 'firstName lastName')
      .sort({ dueDate: 1 });

    res.json({ assignments });
  } catch (error) {
    console.error('Error fetching assignments:', error);
    res.status(500).json({ error: 'Failed to fetch assignments' });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate('instructorId', 'firstName lastName email')
      .populate('courseId', 'title')
      .populate('moduleId', 'title');

    if (!assignment) {
      return res.status(404).json({ error: 'Assignment not found' });
    }

    res.json({ assignment });
  } catch (error) {
    console.error('Error fetching assignment:', error);
    res.status(500).json({ error: 'Failed to fetch assignment' });
  }
});

router.post('/:id/submit', authenticate,
  [
    body('submissionText').optional(),
    body('submissionUrl').optional(),
    body('studentNotes').optional()
  ],
  async (req, res) => {
    try {
      const assignment = await Assignment.findById(req.params.id);
      if (!assignment) {
        return res.status(404).json({ error: 'Assignment not found' });
      }

      const existingSubmission = await Submission.findOne({
        assignmentId: assignment._id,
        studentId: req.user._id
      });

      const isLate = new Date() > new Date(assignment.dueDate);

      if (existingSubmission) {
        existingSubmission.submissionText = req.body.submissionText;
        existingSubmission.submissionUrl = req.body.submissionUrl;
        existingSubmission.studentNotes = req.body.studentNotes;
        existingSubmission.status = 'submitted';
        existingSubmission.submittedAt = new Date();
        existingSubmission.isLate = isLate;
        existingSubmission.attemptNumber += 1;

        await existingSubmission.save();
        return res.json({ message: 'Assignment resubmitted successfully', submission: existingSubmission });
      }

      const submission = new Submission({
        assignmentId: assignment._id,
        studentId: req.user._id,
        courseId: assignment.courseId,
        submissionText: req.body.submissionText,
        submissionUrl: req.body.submissionUrl,
        studentNotes: req.body.studentNotes,
        status: 'submitted',
        isLate
      });

      await submission.save();
      res.status(201).json({ message: 'Assignment submitted successfully', submission });
    } catch (error) {
      console.error('Error submitting assignment:', error);
      res.status(500).json({ error: 'Failed to submit assignment' });
    }
  }
);

router.get('/:id/submissions', authenticate, authorize('instructor', 'admin'), async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ error: 'Assignment not found' });
    }

    const submissions = await Submission.find({ assignmentId: assignment._id })
      .populate('studentId', 'firstName lastName email')
      .sort({ submittedAt: -1 });

    res.json({ submissions });
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({ error: 'Failed to fetch submissions' });
  }
});

router.get('/my-submissions/student', authenticate, async (req, res) => {
  try {
    const submissions = await Submission.find({ studentId: req.user._id })
      .populate('assignmentId', 'title dueDate totalPoints')
      .populate('courseId', 'title')
      .sort({ submittedAt: -1 });

    res.json({ submissions });
  } catch (error) {
    console.error('Error fetching student submissions:', error);
    res.status(500).json({ error: 'Failed to fetch submissions' });
  }
});

router.post('/submissions/:submissionId/grade', authenticate, authorize('instructor', 'admin'),
  [
    body('score').isFloat({ min: 0 }),
    body('overallFeedback').optional().trim(),
    body('strengths').optional().isArray(),
    body('areasForImprovement').optional().isArray(),
    body('suggestions').optional().isArray()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const submission = await Submission.findById(req.params.submissionId)
        .populate('assignmentId');

      if (!submission) {
        return res.status(404).json({ error: 'Submission not found' });
      }

      const assignment = submission.assignmentId;
      const percentage = (req.body.score / assignment.totalPoints) * 100;

      let letterGrade = 'F';
      if (percentage >= 90) letterGrade = 'A';
      else if (percentage >= 80) letterGrade = 'B';
      else if (percentage >= 70) letterGrade = 'C';
      else if (percentage >= 60) letterGrade = 'D';

      submission.grade = {
        score: req.body.score,
        percentage: Math.round(percentage),
        letterGrade,
        rubricScores: req.body.rubricScores || []
      };

      submission.feedback = {
        instructorId: req.user._id,
        overallFeedback: req.body.overallFeedback,
        strengths: req.body.strengths || [],
        areasForImprovement: req.body.areasForImprovement || [],
        suggestions: req.body.suggestions || [],
        providedAt: new Date()
      };

      submission.status = 'graded';
      await submission.save();

      res.json({ message: 'Assignment graded successfully', submission });
    } catch (error) {
      console.error('Error grading submission:', error);
      res.status(500).json({ error: 'Failed to grade submission' });
    }
  }
);

router.post('/submissions/:submissionId/request-revision', authenticate, authorize('instructor', 'admin'),
  [
    body('revisionNotes').trim().notEmpty(),
    body('revisionDeadline').isISO8601()
  ],
  async (req, res) => {
    try {
      const submission = await Submission.findById(req.params.submissionId);
      if (!submission) {
        return res.status(404).json({ error: 'Submission not found' });
      }

      submission.revisionRequested = true;
      submission.revisionNotes = req.body.revisionNotes;
      submission.revisionDeadline = req.body.revisionDeadline;
      submission.status = 'returned';

      await submission.save();
      res.json({ message: 'Revision requested successfully', submission });
    } catch (error) {
      console.error('Error requesting revision:', error);
      res.status(500).json({ error: 'Failed to request revision' });
    }
  }
);

export default router;
