import express from 'express';
import { body, validationResult } from 'express-validator';
import ComplianceLog from '../models/ComplianceLog.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { standard, auditType, page = 1, limit = 10 } = req.query;

    const query = {};
    if (standard) query.standard = standard;
    if (auditType) query.auditType = auditType;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const logs = await ComplianceLog.find(query)
      .sort({ auditDate: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('createdBy', 'firstName lastName email');

    const total = await ComplianceLog.countDocuments(query);

    res.json({
      logs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching compliance logs:', error);
    res.status(500).json({ error: 'Failed to fetch compliance logs' });
  }
});

router.get('/dashboard', authenticate, authorize('admin'), async (req, res) => {
  try {
    const currentDate = new Date();
    const oneYearAgo = new Date(currentDate.getFullYear() - 1, currentDate.getMonth(), currentDate.getDate());

    const recentAudits = await ComplianceLog.find({
      auditDate: { $gte: oneYearAgo }
    }).sort({ auditDate: -1 });

    const iso9001Status = await ComplianceLog.findOne({
      standard: 'ISO_9001',
      overallResult: { $in: ['certified', 'maintained'] }
    }).sort({ auditDate: -1 });

    const iso27001Status = await ComplianceLog.findOne({
      standard: 'ISO_27001',
      overallResult: { $in: ['certified', 'maintained'] }
    }).sort({ auditDate: -1 });

    const iso42001Status = await ComplianceLog.findOne({
      standard: 'ISO_42001',
      overallResult: { $in: ['certified', 'maintained'] }
    }).sort({ auditDate: -1 });

    const openFindings = await ComplianceLog.aggregate([
      { $unwind: '$findings' },
      { $match: { 'findings.status': { $in: ['open', 'in_progress'] } } },
      { $group: { 
        _id: '$findings.type',
        count: { $sum: 1 }
      }}
    ]);

    res.json({
      complianceStatus: {
        iso9001: {
          certified: !!iso9001Status,
          validUntil: iso9001Status?.certificateValidUntil,
          nextAudit: iso9001Status?.nextAuditDate,
          certificateNumber: iso9001Status?.certificateNumber
        },
        iso27001: {
          certified: !!iso27001Status,
          validUntil: iso27001Status?.certificateValidUntil,
          nextAudit: iso27001Status?.nextAuditDate,
          certificateNumber: iso27001Status?.certificateNumber
        },
        iso42001: {
          certified: !!iso42001Status,
          validUntil: iso42001Status?.certificateValidUntil,
          nextAudit: iso42001Status?.nextAuditDate,
          certificateNumber: iso42001Status?.certificateNumber
        }
      },
      recentAudits: recentAudits.slice(0, 5),
      openFindings,
      statistics: {
        totalAudits: recentAudits.length,
        certifiedStandards: [iso9001Status, iso27001Status, iso42001Status].filter(Boolean).length
      }
    });
  } catch (error) {
    console.error('Error fetching compliance dashboard:', error);
    res.status(500).json({ error: 'Failed to fetch compliance dashboard' });
  }
});

router.post('/', authenticate, authorize('admin'),
  [
    body('standard').isIn(['ISO_9001', 'ISO_27001', 'ISO_42001']),
    body('auditType').isIn(['internal', 'external', 'certification', 'surveillance', 'recertification']),
    body('auditDate').isISO8601(),
    body('scope').notEmpty(),
    body('overallResult').isIn(['certified', 'conditional', 'not_certified', 'maintained'])
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const logData = {
        ...req.body,
        createdBy: req.user._id
      };

      const log = new ComplianceLog(logData);
      await log.save();

      res.status(201).json({ message: 'Compliance log created successfully', log });
    } catch (error) {
      console.error('Error creating compliance log:', error);
      res.status(500).json({ error: 'Failed to create compliance log' });
    }
  }
);

export default router;
