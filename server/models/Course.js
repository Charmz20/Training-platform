import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  description: {
    type: String,
    required: true
  },
  shortDescription: {
    type: String,
    required: true,
    maxlength: 200
  },
  category: {
    type: String,
    enum: [
      'machine_learning',
      'deep_learning',
      'nlp',
      'computer_vision',
      'llms',
      'slms',
      'ai_ethics',
      'generative_ai',
      'reinforcement_learning',
      'ai_for_business',
      'ai_coding',
      'robotics',
      'ai_healthcare',
      'ai_finance',
      'ai_manufacturing',
      'ai_retail',
      'ai_agriculture',
      'ai_education',
      'ai_security',
      'explainable_ai'
    ],
    required: true
  },
  targetAudience: [{
    type: String,
    enum: ['student', 'working_professional', 'senior_citizen']
  }],
  level: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'expert'],
    required: true
  },
  prerequisites: [{
    type: String
  }],
  learningObjectives: [{
    type: String
  }],
  thumbnailUrl: {
    type: String,
    default: null
  },
  promoVideoUrl: {
    type: String,
    default: null
  },
  modules: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Module'
  }],
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  coInstructors: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  duration: {
    hours: {
      type: Number,
      required: true
    },
    minutes: {
      type: Number,
      default: 0
    }
  },
  pricing: {
    type: {
      type: String,
      enum: ['free', 'paid', 'subscription'],
      default: 'free'
    },
    amount: {
      type: Number,
      default: 0
    },
    currency: {
      type: String,
      default: 'USD'
    },
    discountPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    }
  },
  languages: [{
    code: String,
    name: String
  }],
  tags: [{
    type: String
  }],
  industryApplications: [{
    industry: String,
    useCase: String,
    description: String
  }],
  certificationAvailable: {
    type: Boolean,
    default: true
  },
  certificationCriteria: {
    minimumScore: {
      type: Number,
      default: 70
    },
    requiredModules: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Module'
    }],
    requiredProjects: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Module'
    }]
  },
  enrollmentCount: {
    type: Number,
    default: 0
  },
  completionCount: {
    type: Number,
    default: 0
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  reviews: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    helpful: {
      type: Number,
      default: 0
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  syllabus: [{
    week: Number,
    title: String,
    topics: [String],
    modules: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Module'
    }]
  }],
  faqs: [{
    question: String,
    answer: String
  }],
  isPublished: {
    type: Boolean,
    default: false
  },
  publishedAt: {
    type: Date,
    default: null
  },
  isFeatured: {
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

courseSchema.index({ title: 'text', description: 'text', tags: 'text' });
courseSchema.index({ category: 1, level: 1 });
courseSchema.index({ isPublished: 1, isFeatured: 1 });
courseSchema.index({ 'rating.average': -1 });

export default mongoose.model('Course', courseSchema);
