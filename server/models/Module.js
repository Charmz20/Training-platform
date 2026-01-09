import mongoose from 'mongoose';

const moduleSchema = new mongoose.Schema({
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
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
  order: {
    type: Number,
    required: true
  },
  moduleType: {
    type: String,
    enum: ['theory', 'practical', 'hands_on_project', 'test', 'mixed'],
    required: true
  },
  content: {
    theory: {
      textContent: String,
      pdfUrl: String,
      readingTime: Number,
      sections: [{
        title: String,
        content: String,
        order: Number
      }]
    },
    practical: {
      instructions: String,
      codeExamples: [{
        language: String,
        code: String,
        explanation: String,
        runnable: Boolean
      }],
      exercises: [{
        title: String,
        description: String,
        difficulty: {
          type: String,
          enum: ['easy', 'medium', 'hard']
        },
        starterCode: String,
        solution: String,
        testCases: [{
          input: String,
          expectedOutput: String
        }],
        hints: [String]
      }],
      labs: [{
        title: String,
        description: String,
        environment: String,
        setupInstructions: String,
        tasks: [String]
      }]
    },
    video: {
      youtubeUrl: String,
      vimeoUrl: String,
      localVideoUrl: String,
      duration: Number,
      transcript: String,
      subtitles: [{
        language: String,
        url: String
      }],
      chapters: [{
        title: String,
        timestamp: Number
      }]
    },
    interactive: {
      type: String,
      enum: ['quiz', 'coding_challenge', 'simulation', 'case_study', 'discussion'],
      content: mongoose.Schema.Types.Mixed
    }
  },
  resources: [{
    title: String,
    type: {
      type: String,
      enum: ['pdf', 'video', 'article', 'code', 'dataset', 'tool', 'external_link', 'book']
    },
    url: String,
    description: String,
    downloadable: {
      type: Boolean,
      default: false
    },
    fileSize: String
  }],
  learningOutcomes: [{
    type: String
  }],
  estimatedDuration: {
    hours: Number,
    minutes: Number
  },
  prerequisites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Module'
  }],
  quiz: {
    questions: [{
      question: String,
      type: {
        type: String,
        enum: ['multiple_choice', 'multiple_select', 'true_false', 'short_answer', 'coding', 'essay']
      },
      options: [String],
      correctAnswer: mongoose.Schema.Types.Mixed,
      explanation: String,
      points: {
        type: Number,
        default: 1
      },
      difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard']
      }
    }],
    passingScore: {
      type: Number,
      default: 70
    },
    timeLimit: {
      type: Number,
      default: null
    },
    attemptsAllowed: {
      type: Number,
      default: 3
    },
    shuffleQuestions: {
      type: Boolean,
      default: true
    }
  },
  project: {
    title: String,
    description: String,
    objectives: [String],
    requirements: [String],
    deliverables: [String],
    rubric: [{
      criterion: String,
      points: Number,
      description: String,
      levels: [{
        name: String,
        description: String,
        points: Number
      }]
    }],
    sampleSolution: String,
    estimatedTime: Number,
    submissionFormat: String,
    peerReview: {
      enabled: Boolean,
      reviewsRequired: Number
    }
  },
  discussions: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    message: String,
    replies: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      message: String,
      createdAt: Date
    }],
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  translations: [{
    language: String,
    title: String,
    description: String,
    content: mongoose.Schema.Types.Mixed
  }],
  isPublished: {
    type: Boolean,
    default: false
  },
  isFree: {
    type: Boolean,
    default: false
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

moduleSchema.index({ courseId: 1, order: 1 });
moduleSchema.index({ moduleType: 1 });

export default mongoose.model('Module', moduleSchema);
