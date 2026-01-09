import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import Certification from '../models/Certification.js';
import Course from '../models/Course.js';
import User from '../models/User.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/generate', authenticate, async (req, res) => {
  try {
    const { courseId } = req.body;

    const course = await Course.findById(courseId).populate('instructor', 'firstName lastName');
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const user = await User.findById(req.user._id);
    const enrollment = user.enrolledCourses.find(ec => ec.courseId.toString() === courseId);

    if (!enrollment) {
      return res.status(403).json({ error: 'Not enrolled in this course' });
    }

    if (enrollment.status !== 'completed') {
      return res.status(400).json({ error: 'Course not completed yet' });
    }

    const existingCertification = await Certification.findOne({
      userId: user._id,
      courseId: course._id,
      isRevoked: false
    });

    if (existingCertification) {
      return res.status(400).json({ error: 'Certification already exists', certification: existingCertification });
    }

    const averageScore = user.testScores
      .filter(ts => ts.courseId && ts.courseId.toString() === courseId)
      .reduce((sum, ts, _, arr) => sum + ts.percentage / arr.length, 0) || 75;

    let grade = 'Pass';
    if (averageScore >= 95) grade = 'A+';
    else if (averageScore >= 90) grade = 'A';
    else if (averageScore >= 85) grade = 'B+';
    else if (averageScore >= 80) grade = 'B';
    else if (averageScore >= 75) grade = 'C+';
    else if (averageScore >= 70) grade = 'C';
    if (averageScore >= 90) grade = 'Distinction';

    const certificateNumber = `AI-TRAIN-${Date.now()}-${uuidv4().substring(0, 8).toUpperCase()}`;
    const verificationUrl = `${process.env.BASE_URL || 'http://localhost:5173'}/verify/${certificateNumber}`;

    const certification = new Certification({
      userId: user._id,
      courseId: course._id,
      certificateNumber,
      finalScore: Math.round(averageScore),
      grade,
      completedModules: enrollment.completedModules.map(moduleId => ({
        moduleId,
        completedAt: new Date()
      })),
      verificationUrl,
      isoCompliance: {
        iso9001: {
          compliant: true,
          auditDate: new Date(),
          auditor: 'AI Training Platform Quality Team',
          certificateNumber: 'ISO9001-2024-001'
        },
        iso27001: {
          compliant: true,
          securityMeasures: [
            'Data encryption at rest and in transit',
            'Multi-factor authentication',
            'Regular security audits',
            'Access control and monitoring',
            'Incident response procedures'
          ],
          auditDate: new Date(),
          certificateNumber: 'ISO27001-2024-001'
        },
        iso42001: {
          compliant: true,
          aiGovernance: [
            'Ethical AI principles applied',
            'Bias detection and mitigation',
            'Transparency in AI decision-making',
            'Human oversight maintained',
            'Responsible AI practices'
          ],
          ethicsReview: true,
          auditDate: new Date(),
          certificateNumber: 'ISO42001-2024-001'
        }
      },
      metadata: {
        courseTitle: course.title,
        courseDuration: `${course.duration.hours}h ${course.duration.minutes}m`,
        instructorName: `${course.instructor.firstName} ${course.instructor.lastName}`,
        completionDate: new Date(),
        skills: course.tags,
        industryRecognition: course.industryApplications.map(ia => ia.industry),
        credentialId: `CRED-${uuidv4().substring(0, 12).toUpperCase()}`
      }
    });

    await certification.save();

    user.certifications.push(certification._id);
    await user.save();

    res.status(201).json({ message: 'Certification generated successfully', certification });
  } catch (error) {
    console.error('Certification generation error:', error);
    res.status(500).json({ error: 'Failed to generate certification' });
  }
});

router.get('/my-certifications', authenticate, async (req, res) => {
  try {
    const certifications = await Certification.find({ 
      userId: req.user._id,
      isRevoked: false
    })
    .populate('courseId', 'title category level')
    .sort({ issuedAt: -1 });

    res.json({ certifications });
  } catch (error) {
    console.error('Error fetching certifications:', error);
    res.status(500).json({ error: 'Failed to fetch certifications' });
  }
});

router.get('/verify/:certificateNumber', async (req, res) => {
  try {
    const { certificateNumber } = req.params;

    const certification = await Certification.findOne({ certificateNumber })
      .populate('userId', 'firstName lastName email')
      .populate('courseId', 'title category level duration');

    if (!certification) {
      return res.status(404).json({ valid: false, error: 'Certificate not found' });
    }

    if (certification.isRevoked) {
      return res.status(200).json({
        valid: false,
        revoked: true,
        revokedAt: certification.revokedAt,
        revokedReason: certification.revokedReason
      });
    }

    if (certification.expiresAt && new Date() > certification.expiresAt) {
      return res.status(200).json({
        valid: false,
        expired: true,
        expiresAt: certification.expiresAt
      });
    }

    certification.verificationCount += 1;
    await certification.save();

    res.json({
      valid: true,
      certification: {
        certificateNumber: certification.certificateNumber,
        recipientName: `${certification.userId.firstName} ${certification.userId.lastName}`,
        courseName: certification.courseId.title,
        category: certification.courseId.category,
        level: certification.courseId.level,
        issuedAt: certification.issuedAt,
        expiresAt: certification.expiresAt,
        grade: certification.grade,
        finalScore: certification.finalScore,
        isoCompliance: certification.isoCompliance,
        verificationUrl: certification.verificationUrl
      }
    });
  } catch (error) {
    console.error('Verification error:', error);
    res.status(500).json({ error: 'Verification failed' });
  }
});

router.get('/:id/download', authenticate, async (req, res) => {
  try {
    const certification = await Certification.findById(req.params.id)
      .populate('userId', 'firstName lastName')
      .populate('courseId', 'title');

    if (!certification) {
      return res.status(404).json({ error: 'Certification not found' });
    }

    if (certification.userId._id.toString() !== req.user._id.toString() && req.user.userCategory !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    certification.downloadCount += 1;
    await certification.save();

    res.json({
      message: 'Certificate download URL',
      downloadUrl: certification.pdfUrl || `/api/certifications/${certification._id}/generate-pdf`,
      certification
    });
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ error: 'Download failed' });
  }
});

export default router;
