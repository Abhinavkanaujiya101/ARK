const { MedicalHistory } = require('../database/models');
const AIEnhancer = require('./aiEnhancer');

class EnhancedMedicalModule {
  constructor() {
    this.aiEnhancer = new AIEnhancer();
    this.symptomChecker = new SymptomChecker();
  }

  async process(message, userId = null) {
    const symptoms = this.extractSymptoms(message);
    const severity = this.assessSeverity(symptoms);
    const possibleConditions = await this.symptomChecker.check(symptoms);
    
    // Store in medical history if user is logged in
    if (userId) {
      await this.updateMedicalHistory(userId, symptoms, possibleConditions);
    }

    // Get AI-enhanced response
    const aiResponse = await this.aiEnhancer.enhanceResponse({
      symptoms,
      severity,
      possibleConditions
    }, message, 'medical');

    return {
      type: 'medical',
      symptoms,
      possibleConditions,
      severity,
      immediateActions: this.getImmediateActions(severity),
      homeRemedies: this.getHomeRemedies(symptoms),
      whenToSeeDoctor: this.getWhenToSeeDoctor(severity, symptoms),
      aiEnhancedAdvice: aiResponse,
      emergency: severity === 'high'
    };
  }

  async updateMedicalHistory(userId, symptoms, conditions) {
    await MedicalHistory.findOneAndUpdate(
      { userId },
      {
        $push: {
          consultations: {
            date: new Date(),
            symptoms,
            conditions,
            severity: this.assessSeverity(symptoms)
          }
        },
        $addToSet: {
          symptoms: { $each: symptoms },
          conditions: { $each: conditions }
        }
      },
      { upsert: true, new: true }
    );
  }

  assessSeverity(symptoms) {
    const emergencySymptoms = ['chest pain', 'difficulty breathing', 'severe bleeding'];
    const highSeveritySymptoms = ['high fever', 'severe pain', 'loss of consciousness'];
    
    if (symptoms.some(s => emergencySymptoms.includes(s))) return 'emergency';
    if (symptoms.some(s => highSeveritySymptoms.includes(s))) return 'high';
    return 'medium';
  }

  getImmediateActions(severity) {
    const actions = {
      emergency: ['Call emergency services immediately', 'Do not move the person if injured'],
      high: ['Seek medical attention within 24 hours', 'Rest and monitor symptoms'],
      medium: ['Self-care at home', 'Monitor symptoms for changes']
    };
    return actions[severity];
  }
}

class SymptomChecker {
  async check(symptoms) {
    // Integrate with symptom checking API or use local database
    const response = await fetch('https://api.infermedica.com/v3/diagnosis', {
      method: 'POST',
      headers: {
        'App-Id': process.env.INFERMEDICA_APP_ID,
        'App-Key': process.env.INFERMEDICA_APP_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        sex: 'male', // This should come from user profile
        age: 30, // This should come from user profile
        evidence: symptoms.map(symptom => ({
          id: this.getSymptomId(symptom),
          choice_id: 'present'
        }))
      })
    });

    const data = await response.json();
    return data.conditions.map(condition => ({
      name: condition.name,
      probability: condition.probability,
      common: condition.common
    }));
  }
}

module.exports = EnhancedMedicalModule;