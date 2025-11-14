const axios = require('axios');

class AIEnhancer {
  constructor() {
    this.openaiApiKey = process.env.OPENAI_API_KEY;
  }

  async enhanceResponse(context, userMessage, moduleType) {
    const prompt = this.generatePrompt(context, userMessage, moduleType);
    
    try {
      const response = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: prompt.system
          },
          {
            role: "user",
            content: prompt.user
          }
        ],
        max_tokens: 500,
        temperature: 0.7
      }, {
        headers: {
          'Authorization': `Bearer ${this.openaiApiKey}`,
          'Content-Type': 'application/json'
        }
      });

      return response.data.choices[0].message.content;
    } catch (error) {
      console.error('OpenAI API Error:', error);
      return null;
    }
  }

  generatePrompt(context, userMessage, moduleType) {
    const prompts = {
      medical: {
        system: "You are a medical assistant. Provide helpful but non-diagnostic medical advice. Always recommend consulting a doctor.",
        user: `Context: ${JSON.stringify(context)}\nUser Query: ${userMessage}\nProvide helpful medical guidance:`
      },
      academic: {
        system: "You are an academic tutor for K-12 students. Provide step-by-step explanations.",
        user: `Context: ${JSON.stringify(context)}\nProblem: ${userMessage}\nExplain step by step:`
      },
      coding: {
        system: "You are a coding assistant. Provide clean, well-explained code examples.",
        user: `Context: ${JSON.stringify(context)}\nCoding Task: ${userMessage}\nProvide code solution with explanation:`
      }
    };

    return prompts[moduleType] || prompts.general;
  }
}

module.exports = AIEnhancer;