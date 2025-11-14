const natural = require('natural');
const nlp = require('compromise');
const { NlpManager } = require('node-nlp');

class NLPProcessor {
  constructor() {
    this.manager = new NlpManager({ languages: ['en'] });
    this.tokenizer = new natural.WordTokenizer();
    this.stemmer = natural.PorterStemmer;
    this.initializeNLP();
  }

  async initializeNLP() {
    // Medical intent recognition
    this.manager.addNamedEntityText('symptom', 'headache', ['en'], ['headache', 'migraine']);
    this.manager.addNamedEntityText('symptom', 'fever', ['en'], ['fever', 'temperature']);
    
    // Academic intent recognition
    this.manager.addNamedEntityText('subject', 'mathematics', ['en'], ['math', 'algebra', 'calculus']);
    this.manager.addNamedEntityText('subject', 'physics', ['en'], ['physics', 'mechanics']);
    
    await this.manager.train();
  }

  async processMessage(message) {
    const response = await this.manager.process('en', message);
    
    return {
      intent: response.intent,
      entities: response.entities,
      sentiment: this.analyzeSentiment(message),
      confidence: response.score,
      tokens: this.tokenizer.tokenize(message),
      stems: this.tokenizer.tokenize(message).map(token => this.stemmer.stem(token))
    };
  }

  analyzeSentiment(text) {
    const analyzer = new natural.SentimentAnalyzer('English', natural.PorterStemmer, 'afinn');
    return analyzer.getSentiment(this.tokenizer.tokenize(text));
  }

  extractSymptoms(text) {
    const doc = nlp(text);
    return doc.match('#Symptom+').out('array');
  }

  extractAcademicContext(text) {
    const doc = nlp(text);
    const subjects = doc.match('#Subject+').out('array');
    const topics = doc.match('#AcademicTopic+').out('array');
    
    return { subjects, topics };
  }
}

module.exports = NLPProcessor;