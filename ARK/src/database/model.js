const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  preferences: {
    defaultModule: { type: String, default: 'general' },
    language: { type: String, default: 'en' },
    theme: { type: String, default: 'light' }
  },
  createdAt: { type: Date, default: Date.now }
});

const conversationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  module: { type: String, required: true },
  messages: [{
    role: { type: String, enum: ['user', 'bot'], required: true },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    metadata: mongoose.Schema.Types.Mixed
  }],
  startedAt: { type: Date, default: Date.now },
  endedAt: { type: Date }
});

const medicalHistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  symptoms: [String],
  conditions: [String],
  medications: [String],
  consultations: [{
    date: Date,
    symptoms: [String],
    advice: String,
    severity: String
  }]
});

const academicProgressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: String,
  topic: String,
  problemsAttempted: Number,
  problemsSolved: Number,
  weakAreas: [String],
  progress: Number // 0-100 percentage
});

module.exports = {
  User: mongoose.model('User', userSchema),
  Conversation: mongoose.model('Conversation', conversationSchema),
  MedicalHistory: mongoose.model('MedicalHistory', medicalHistorySchema),
  AcademicProgress: mongoose.model('AcademicProgress', academicProgressSchema)
};