import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 8
  },
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  userCategory: {
    type: String,
    enum: ['student', 'working_professional', 'senior_citizen', 'admin', 'instructor'],
    required: true
  },
  profileImage: {
    type: String,
    default: null
  },
  bio: {
    type: String,
    maxlength: 500
  },
  preferredLanguage: {
    type: String,
    default: 'en'
  },
  enrolledCourses: [{
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course'
    },
    enrolledAt: {
      type: Date,
      default: Date.now
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    completedModules: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Module'
    }],
    status: {
      type: String,
      enum: ['in_progress', 'completed', 'dropped'],
      default: 'in_progress'
    },
    lastAccessedAt: Date
  }],
  certifications: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Certification'
  }],
  testScores: [{
    testId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Module'
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course'
    },
    score: Number,
    maxScore: Number,
    percentage: Number,
    attemptedAt: Date,
    passed: Boolean,
    answers: mongoose.Schema.Types.Mixed
  }],
  learningPreferences: {
    pace: {
      type: String,
      enum: ['slow', 'medium', 'fast'],
      default: 'medium'
    },
    contentTypes: [{
      type: String,
      enum: ['video', 'text', 'interactive', 'audio']
    }],
    accessibility: {
      fontSize: {
        type: String,
        enum: ['small', 'medium', 'large', 'extra-large'],
        default: 'medium'
      },
      highContrast: {
        type: Boolean,
        default: false
      },
      screenReader: {
        type: Boolean,
        default: false
      },
      reducedMotion: {
        type: Boolean,
        default: false
      }
    },
    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      courseUpdates: {
        type: Boolean,
        default: true
      },
      achievements: {
        type: Boolean,
        default: true
      }
    }
  },
  achievements: [{
    type: {
      type: String,
      enum: ['course_completion', 'perfect_score', 'streak', 'early_adopter', 'contributor']
    },
    title: String,
    description: String,
    earnedAt: Date,
    metadata: mongoose.Schema.Types.Mixed
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  lastLogin: {
    type: Date,
    default: null
  },
  loginCount: {
    type: Number,
    default: 0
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

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

userSchema.index({ email: 1 });
userSchema.index({ userCategory: 1 });
userSchema.index({ 'enrolledCourses.courseId': 1 });

export default mongoose.model('User', userSchema);
