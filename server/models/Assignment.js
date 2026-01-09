import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema({
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  moduleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Module',
    required: true
  },
  instructorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  instructions: {
    type: String,
    required: true
  },
  objectives: [{
    type: String
  }],
  requirements: [{
    type: String
  }],
  deliverables: [{
    type: String
  }],
  rubric: [{
    criterion: String,
    maxPoints: Number,
    description: String,
    levels: [{
      name: String,
      points: Number,
      description: String
    }]
  }],
  totalPoints: {
    type: Number,
    required: true,
    default: 100
  },
  dueDate: {
    type: Date,
    required: true
  },
  allowLateSubmission: {
    type: Boolean,
    default: false
  },
  latePenaltyPercentage: {
    type: Number,
    default: 10,
    min: 0,
    max: 100
  },
  attachments: [{
    fileName: String,
    fileUrl: String,
    fileType: String,
    fileSize: Number,
    uploadedAt: Date
  }],
  submissionType: {
    type: String,
    enum: ['file', 'text', 'url', 'code', 'mixed'],
    default: 'mixed'
  },
  maxFileSize: {
    type: Number,
    default: 10485760
  },
  allowedFileTypes: [{
    type: String
  }],
  isPublished: {
    type: Boolean,
    default: false
  },
  publishedAt: {
    type: Date,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

const submissionSchema = new mongoose.Schema({
  assignmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment',
    required: true
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  submissionText: {
    type: String,
    default: null
  },
  submissionUrl: {
    type: String,
    default: null
  },
  submissionFiles: [{
    fileName: String,
    fileUrl: String,
    fileType: String,
    fileSize: Number,
    uploadedAt: Date
  }],
  codeSubmission: {
    language: String,
    code: String,
    repository: String
  },
  submittedAt: {
    type: Date,
    default: Date.now
  },
  isLate: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['draft', 'submitted', 'under_review', 'graded', 'returned'],
    default: 'draft'
  },
  grade: {
    score: {
      type: Number,
      default: null,
      min: 0
    },
    percentage: {
      type: Number,
      default: null,
      min: 0,
      max: 100
    },
    letterGrade: {
      type: String,
      default: null
    },
    rubricScores: [{
      criterionId: String,
      points: Number,
      feedback: String
    }]
  },
  feedback: {
    instructorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    overallFeedback: String,
    strengths: [String],
    areasForImprovement: [String],
    suggestions: [String],
    providedAt: Date
  },
  revisionRequested: {
    type: Boolean,
    default: false
  },
  revisionNotes: {
    type: String,
    default: null
  },
  revisionDeadline: {
    type: Date,
    default: null
  },
  revisions: [{
    submittedAt: Date,
    submissionText: String,
    submissionFiles: [{
      fileName: String,
      fileUrl: String
    }],
    notes: String
  }],
  studentNotes: {
    type: String,
    default: null
  },
  timeSpent: {
    type: Number,
    default: 0
  },
  attemptNumber: {
    type: Number,
    default: 1
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

assignmentSchema.index({ courseId: 1, moduleId: 1 });
assignmentSchema.index({ instructorId: 1 });
assignmentSchema.index({ isPublished: 1, dueDate: 1 });

submissionSchema.index({ assignmentId: 1, studentId: 1 });
submissionSchema.index({ studentId: 1, status: 1 });
submissionSchema.index({ courseId: 1, status: 1 });

export const Assignment = mongoose.model('Assignment', assignmentSchema);
export const Submission = mongoose.model('Submission', submissionSchema);
