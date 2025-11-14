class ChatInterface {
  constructor() {
    this.socket = io();
    this.currentModule = 'general';
    this.initializeEventListeners();
    this.setupQuickActions();
  }

  initializeEventListeners() {
    const sendButton = document.getElementById('sendButton');
    const messageInput = document.getElementById('messageInput');
    const moduleButtons = document.querySelectorAll('.module-btn');

    sendButton.addEventListener('click', () => this.sendMessage());
    messageInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.sendMessage();
    });

    moduleButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.switchModule(e.target.dataset.module);
      });
    });

    this.socket.on('bot-response', (data) => {
      this.handleBotResponse(data);
    });
  }

  switchModule(module) {
    this.currentModule = module;
    
    // Update active button
    document.querySelectorAll('.module-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.module === module);
    });

    this.setupQuickActions();
    this.addBotMessage(`Switched to ${module} mode. How can I help you?`);
  }

  setupQuickActions() {
    const quickActions = document.getElementById('quickActions');
    const actions = this.getQuickActionsForModule();
    
    quickActions.innerHTML = actions.map(action => 
      `<button class="quick-action-btn" onclick="chatInterface.handleQuickAction('${action}')">${action}</button>`
    ).join('');
  }

  getQuickActionsForModule() {
    const actions = {
      medical: ['Headache and fever', 'Cough and cold', 'Stomach pain', 'Allergy symptoms'],
      academic: ['Math problem', 'Physics question', 'Chemistry help', 'Biology concept'],
      coding: ['JavaScript function', 'Python script', 'Algorithm help', 'Debug code'],
      general: ['Hello', 'Help', 'About', 'Features']
    };
    
    return actions[this.currentModule] || actions.general;
  }

  async sendMessage() {
    const input = document.getElementById('messageInput');
    const message = input.value.trim();
    
    if (!message) return;

    this.addUserMessage(message);
    input.value = '';

    this.socket.emit('chat-message', {
      message: message,
      module: this.currentModule
    });
  }

  handleQuickAction(action) {
    document.getElementById('messageInput').value = action;
    this.sendMessage();
  }

  addUserMessage(message) {
    const messagesContainer = document.getElementById('chatMessages');
    const messageElement = document.createElement('div');
    messageElement.className = 'user-message';
    messageElement.innerHTML = `<div class="message-content">${message}</div>`;
    messagesContainer.appendChild(messageElement);
    this.scrollToBottom();
  }

  addBotMessage(message) {
    const messagesContainer = document.getElementById('chatMessages');
    const messageElement = document.createElement('div');
    messageElement.className = 'bot-message';
    messageElement.innerHTML = `<div class="message-content">${message}</div>`;
    messagesContainer.appendChild(messageElement);
    this.scrollToBottom();
  }

  handleBotResponse(data) {
    this.addBotMessage(this.formatResponse(data));
    this.updateVisualPanel(data);
  }

  formatResponse(data) {
    switch(data.type) {
      case 'medical':
        return this.formatMedicalResponse(data);
      case 'academic':
        return this.formatAcademicResponse(data);
      case 'coding':
        return this.formatCodingResponse(data);
      default:
        return data.message || 'I received your message.';
    }
  }

  formatMedicalResponse(data) {
    return `
      <strong>Diagnosis:</strong> ${data.diagnosis}<br>
      <strong>Recommended Medicine:</strong> ${data.medicine}<br>
      <strong>Precautions:</strong> ${data.precautions.join(', ')}<br>
      <em>${data.note}</em>
    `;
  }

  formatAcademicResponse(data) {
    if (data.error) {
      return `Error: ${data.error}. Available subjects: ${data.availableSubjects.join(', ')}`;
    }

    return `
      <strong>Subject:</strong> ${data.subject}<br>
      <strong>Topic:</strong> ${data.topic}<br>
      <strong>Solution:</strong> ${data.solution.finalAnswer}<br>
      <em>See step-by-step solution in the visual panel below.</em>
    `;
  }

  updateVisualPanel(data) {
    const visualPanel = document.getElementById('visualPanel');
    
    switch(data.type) {
      case 'medical':
        visualPanel.innerHTML = this.createMedicalVisual(data);
        break;
      case 'academic':
        visualPanel.innerHTML = this.createAcademicVisual(data);
        break;
      case 'coding':
        visualPanel.innerHTML = this.createCodingVisual(data);
        break;
      default:
        visualPanel.innerHTML = '<p>Interactive content will appear here.</p>';
    }
  }

  createMedicalVisual(data) {
    return `
      <div class="medical-visual">
        <h3>Medical Assistance</h3>
        <div class="diagnosis-card">
          <h4>${data.diagnosis}</h4>
          <p><strong>Medicine:</strong> ${data.medicine}</p>
          <div class="precautions">
            <strong>Precautions:</strong>
            <ul>
              ${data.precautions.map(p => `<li>${p}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>
    `;
  }

  createAcademicVisual(data) {
    if (data.error) return `<p>${data.error}</p>`;
    
    return `
      <div class="academic-visual">
        <h3>Step-by-Step Solution</h3>
        <div class="problem-statement">
          <strong>Problem:</strong> ${data.problem}
        </div>
        <div class="solution-steps">
          ${data.solution.steps.map(step => `
            <div class="step-container">
              <span class="step-number">${step.step}</span>
              <strong>${step.description}</strong>
              <p>${step.result}</p>
            </div>
          `).join('')}
        </div>
        <div class="final-answer">
          <strong>Final Answer:</strong> ${data.solution.finalAnswer}
        </div>
      </div>
    `;
  }

  createCodingVisual(data) {
    return `
      <div class="coding-visual">
        <h3>Code Assistance - ${data.language}</h3>
        <div class="approach">
          <h4>Recommended Approach:</h4>
          <p>${data.assistance.approach}</p>
        </div>
        <div class="implementation-steps">
          <h4>Implementation Steps:</h4>
          <ol>
            ${data.assistance.steps.map(step => `<li>${step}</li>`).join('')}
          </ol>
        </div>
        <div class="best-practices">
          <h4>Best Practices:</h4>
          <ul>
            ${data.assistance.bestPractices.map(practice => `<li>${practice}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;
  }

  scrollToBottom() {
    const messagesContainer = document.getElementById('chatMessages');
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }
}

// Initialize the chat interface when the page loads
const chatInterface = new ChatInterface();