import mongoose from 'mongoose';

const complianceLogSchema = new mongoose.Schema({
  standard: {
    type: String,
    enum: ['ISO_9001', 'ISO_27001', 'ISO_42001'],
    required: true
  },
  auditType: {
    type: String,
    enum: ['internal', 'external', 'certification', 'surveillance', 'recertification'],
    required: true
  },
  auditDate: {
    type: Date,
    required: true
  },
  auditor: {
    name: String,
    organization: String,
    certificationNumber: String,
    email: String
  },
  scope: {
    type: String,
    required: true
  },
  findings: [{
    type: {
      type: String,
      enum: ['major_nonconformity', 'minor_nonconformity', 'observation', 'opportunity_for_improvement', 'conformity']
    },
    clause: String,
    description: String,
    evidence: String,
    correctiveAction: String,
    preventiveAction: String,
    responsiblePerson: String,
    status: {
      type: String,
      enum: ['open', 'in_progress', 'closed', 'verified'],
      default: 'open'
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical']
    },
    dueDate: Date,
    closedDate: Date,
    verifiedBy: String,
    verificationDate: Date
  }],
  overallResult: {
    type: String,
    enum: ['certified', 'conditional', 'not_certified', 'maintained'],
    required: true
  },
  certificateNumber: String,
  certificateValidFrom: Date,
  certificateValidUntil: Date,
  nextAuditDate: Date,
  iso9001Specific: {
    qualityManagementSystem: {
      documented: Boolean,
      implemented: Boolean,
      maintained: Boolean,
      continuallyImproved: Boolean
    },
    customerFocus: {
      requirementsIdentified: Boolean,
      customerSatisfactionMeasured: Boolean,
      feedbackProcessed: Boolean,
      satisfactionScore: Number
    },
    processApproach: {
      processesIdentified: Boolean,
      processesMonitored: Boolean,
      processesMeasured: Boolean,
      processEfficiency: Number
    },
    leadershipCommitment: {
      policyEstablished: Boolean,
      rolesAssigned: Boolean,
      resourcesAllocated: Boolean
    },
    performanceEvaluation: {
      kpisEstablished: Boolean,
      internalAuditsScheduled: Boolean,
      managementReviewConducted: Boolean
    }
  },
  iso27001Specific: {
    informationSecurityManagementSystem: {
      established: Boolean,
      implemented: Boolean,
      maintained: Boolean,
      continuallyImproved: Boolean
    },
    riskAssessment: {
      conducted: Boolean,
      lastAssessmentDate: Date,
      risksIdentified: Number,
      risksMitigated: Number,
      residualRisks: Number
    },
    securityControls: [{
      controlId: String,
      controlName: String,
      category: String,
      implemented: Boolean,
      effective: Boolean,
      lastReviewDate: Date,
      evidence: String
    }],
    incidentManagement: {
      procedureEstablished: Boolean,
      incidentsLogged: Number,
      incidentsResolved: Number,
      averageResolutionTime: Number,
      criticalIncidents: Number
    },
    dataProtection: {
      gdprCompliant: Boolean,
      dataClassified: Boolean,
      encryptionImplemented: Boolean,
      accessControlsInPlace: Boolean,
      backupProcedures: Boolean,
      dataRetentionPolicy: Boolean
    },
    accessControl: {
      userAccessManagement: Boolean,
      privilegedAccessManagement: Boolean,
      mfaImplemented: Boolean,
      accessReviewsScheduled: Boolean
    }
  },
  iso42001Specific: {
    aiManagementSystem: {
      established: Boolean,
      implemented: Boolean,
      maintained: Boolean,
      continuallyImproved: Boolean
    },
    aiGovernance: {
      governanceFramework: Boolean,
      rolesAndResponsibilities: Boolean,
      accountabilityMechanisms: Boolean,
      ethicsCommittee: Boolean
    },
    ethicalAI: {
      ethicsGuidelinesEstablished: Boolean,
      biasAssessmentConducted: Boolean,
      fairnessEvaluated: Boolean,
      transparencyMeasures: Boolean,
      inclusivityConsidered: Boolean
    },
    aiRiskManagement: {
      riskAssessmentFramework: Boolean,
      aiRisksIdentified: Number,
      mitigationStrategiesImplemented: Boolean,
      riskMonitoring: Boolean
    },
    dataGovernance: {
      dataQualityAssured: Boolean,
      dataProvenanceTracked: Boolean,
      dataPrivacyProtected: Boolean,
      dataLineageDocumented: Boolean
    },
    aiLifecycleManagement: {
      developmentProcessDocumented: Boolean,
      testingAndValidation: Boolean,
      deploymentControls: Boolean,
      monitoringAndMaintenance: Boolean,
      decommissioningProcedure: Boolean
    },
    humanOversight: {
      humanInTheLoopProcesses: Boolean,
      overrideCapabilities: Boolean,
      escalationProcedures: Boolean,
      humanReviewFrequency: String
    },
    explainability: {
      aiDecisionsExplainable: Boolean,
      documentationProvided: Boolean,
      userUnderstanding: Boolean,
      explainabilityMethods: [String]
    },
    performanceMonitoring: {
      metricsEstablished: Boolean,
      continuousMonitoring: Boolean,
      performanceDrift: Boolean,
      retrainingProcedures: Boolean
    }
  },
  documents: [{
    title: String,
    type: String,
    url: String,
    uploadedAt: Date,
    uploadedBy: String
  }],
  recommendations: [{
    priority: {
      type: String,
      enum: ['high', 'medium', 'low']
    },
    description: String,
    targetDate: Date,
    assignedTo: String,
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed'],
      default: 'pending'
    },
    completedDate: Date
  }],
  actionItems: [{
    description: String,
    assignedTo: String,
    dueDate: Date,
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed'],
      default: 'pending'
    },
    completedDate: Date
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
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

complianceLogSchema.index({ standard: 1, auditDate: -1 });
complianceLogSchema.index({ overallResult: 1 });
complianceLogSchema.index({ 'findings.status': 1 });

export default mongoose.model('ComplianceLog', complianceLogSchema);
