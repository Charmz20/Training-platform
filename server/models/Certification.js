import mongoose from 'mongoose';

const certificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  certificateNumber: {
    type: String,
    required: true,
    unique: true
  },
  issuedAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date,
    default: null
  },
  finalScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  grade: {
    type: String,
    enum: ['A+', 'A', 'B+', 'B', 'C+', 'C', 'Pass', 'Distinction'],
    required: true
  },
  completedModules: [{
    moduleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Module'
    },
    completedAt: Date,
    score: Number
  }],
  completedProjects: [{
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Module'
    },
    submittedAt: Date,
    score: Number,
    feedback: String
  }],
  testResults: [{
    testId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Module'
    },
    score: Number,
    maxScore: Number,
    percentage: Number,
    attemptedAt: Date
  }],
  verificationUrl: {
    type: String,
    required: true
  },
  pdfUrl: {
    type: String,
    default: null
  },
  blockchainHash: {
    type: String,
    default: null
  },
  qrCode: {
    type: String,
    default: null
  },
  isoCompliance: {
    iso9001: {
      compliant: {
        type: Boolean,
        default: true
      },
      auditDate: Date,
      auditor: String,
      certificateNumber: String
    },
    iso27001: {
      compliant: {
        type: Boolean,
        default: true
      },
      securityMeasures: [String],
      auditDate: Date,
      certificateNumber: String
    },
    iso42001: {
      compliant: {
        type: Boolean,
        default: true
      },
      aiGovernance: [String],
      ethicsReview: Boolean,
      auditDate: Date,
      certificateNumber: String
    }
  },
  metadata: {
    courseTitle: String,
    courseDuration: String,
    instructorName: String,
    completionDate: Date,
    skills: [String],
    industryRecognition: [String],
    credentialId: String
  },
  isRevoked: {
    type: Boolean,
    default: false
  },
  revokedAt: {
    type: Date,
    default: null
  },
  revokedReason: {
    type: String,
    default: null
  },
  downloadCount: {
    type: Number,
    default: 0
  },
  verificationCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

certificationSchema.index({ userId: 1, courseId: 1 });
certificationSchema.index({ certificateNumber: 1 });
certificationSchema.index({ isRevoked: 1 });

export default mongoose.model('Certification', certificationSchema);
