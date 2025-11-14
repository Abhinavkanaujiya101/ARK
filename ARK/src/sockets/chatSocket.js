const jwt = require('jsonwebtoken');
const { Conversation } = require('../database/models');

class ChatSocketHandler {
  constructor(io) {
    this.io = io;
    this.setupSocketEvents();
  }

  setupSocketEvents() {
    this.io.use(this.authenticateSocket.bind(this));
    
    this.io.on('connection', (socket) => {
      console.log(`User ${socket.userId} connected`);

      // Join user to their personal room
      socket.join(`user_${socket.userId}`);

      // Chat messages
      socket.on('chat-message', async (data) => {
        await this.handleChatMessage(socket, data);
      });

      // Typing indicators
      socket.on('typing-start', () => {
        socket.broadcast.emit('user-typing', { userId: socket.userId });
      });

      socket.on('typing-stop', () => {
        socket.broadcast.emit('user-stopped-typing', { userId: socket.userId });
      });

      // Voice message
      socket.on('voice-message', (data) => {
        this.handleVoiceMessage(socket, data);
      });

      // File sharing
      socket.on('file-upload', (data) => {
        this.handleFileUpload(socket, data);
      });

      socket.on('disconnect', () => {
        console.log(`User ${socket.userId} disconnected`);
      });
    });
  }

  async authenticateSocket(socket, next) {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.userId;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  }

  async handleChatMessage(socket, data) {
    const { message, module, conversationId } = data;
    
    try {
      // Save message to database
      const conversation = await this.saveMessage(
        socket.userId, 
        conversationId, 
        'user', 
        message, 
        module
      );

      // Process message through appropriate module
      const response = await this.processMessageThroughModule(message, module, socket.userId);

      // Save bot response
      await this.saveMessage(
        socket.userId,
        conversation._id,
        'bot',
        response,
        module
      );

      // Send response to user
      socket.emit('bot-response', {
        response,
        conversationId: conversation._id,
        timestamp: new Date()
      });

      // Send typing indicator
      socket.emit('bot-typing', { typing: false });

    } catch (error) {
      socket.emit('error', { message: 'Failed to process message' });
      console.error('Chat error:', error);
    }
  }

  async saveMessage(userId, conversationId, role, content, module) {
    if (conversationId) {
      // Add to existing conversation
      return await Conversation.findByIdAndUpdate(
        conversationId,
        {
          $push: {
            messages: {
              role,
              content,
              timestamp: new Date()
            }
          }
        },
        { new: true }
      );
    } else {
      // Create new conversation
      return await Conversation.create({
        userId,
        module,
        messages: [{
          role,
          content,
          timestamp: new Date()
        }]
      });
    }
  }
}

module.exports = ChatSocketHandler;