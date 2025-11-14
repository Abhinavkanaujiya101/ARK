const { Conversation, User, MedicalHistory, AcademicProgress } = require('../database/models');

class AnalyticsEngine {
  constructor() {
    this.metrics = new Map();
  }

  async getUserAnalytics(userId) {
    const [
      conversationStats,
      medicalStats,
      academicStats,
      activityTimeline
    ] = await Promise.all([
      this.getConversationStats(userId),
      this.getMedicalStats(userId),
      this.getAcademicStats(userId),
      this.getActivityTimeline(userId)
    ]);

    return {
      overview: {
        totalConversations: conversationStats.total,
        mostUsedModule: conversationStats.mostUsed,
        averageResponseTime: conversationStats.avgResponseTime
      },
      medical: medicalStats,
      academic: academicStats,
      activity: activityTimeline,
      recommendations: await this.generateRecommendations(userId)
    };
  }

  async getConversationStats(userId) {
    const conversations = await Conversation.find({ userId });
    
    const moduleCounts = {};
    let totalMessages = 0;
    let totalResponseTime = 0;

    conversations.forEach(conv => {
      moduleCounts[conv.module] = (moduleCounts[conv.module] || 0) + 1;
      totalMessages += conv.messages.length;
      
      // Calculate response times
      for (let i = 0; i < conv.messages.length - 1; i++) {
        if (conv.messages[i].role === 'user' && conv.messages[i+1].role === 'bot') {
          totalResponseTime += conv.messages[i+1].timestamp - conv.messages[i].timestamp;
        }
      }
    });

    return {
      total: conversations.length,
      byModule: moduleCounts,
      mostUsed: Object.keys(moduleCounts).reduce((a, b) => 
        moduleCounts[a] > moduleCounts[b] ? a : b
      ),
      avgResponseTime: totalResponseTime / (totalMessages / 2)
    };
  }

  async generateRecommendations(userId) {
    const recommendations = [];
    
    // Analyze conversation patterns
    const medicalHistory = await MedicalHistory.findOne({ userId });
    const academicProgress = await AcademicProgress.find({ userId });

    // Medical recommendations
    if (medicalHistory && medicalHistory.consultations.length > 3) {
      const commonSymptoms = this.findCommonSymptoms(medicalHistory);
      if (commonSymptoms.length > 0) {
        recommendations.push({
          type: 'medical',
          message: `You frequently report ${commonSymptoms.join(', ')}. Consider consulting a specialist.`,
          priority: 'medium'
        });
      }
    }

    // Academic recommendations
    const weakAreas = academicProgress.filter(progress => progress.progress < 70);
    if (weakAreas.length > 0) {
      recommendations.push({
        type: 'academic',
        message: `Focus on improving your ${weakAreas.map(area => area.topic).join(', ')} skills.`,
        priority: 'high'
      });
    }

    return recommendations;
  }
}

module.exports = AnalyticsEngine;