class VoiceRecognition {
  constructor() {
    this.recognition = this.setupSpeechRecognition();
    this.isListening = false;
  }

  setupSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      throw new Error('Speech recognition not supported');
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    return recognition;
  }

  startListening() {
    return new Promise((resolve, reject) => {
      this.recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(result => result[0])
          .map(result => result.transcript)
          .join('');

        resolve(transcript);
      };

      this.recognition.onerror = (event) => {
        reject(event.error);
      };

      this.recognition.start();
      this.isListening = true;
    });
  }

  stopListening() {
    this.recognition.stop();
    this.isListening = false;
  }

  async textToSpeech(text) {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.8;
      utterance.pitch = 1;
      utterance.volume = 0.8;
      
      window.speechSynthesis.speak(utterance);
    }
  }
}

module.exports = VoiceRecognition;