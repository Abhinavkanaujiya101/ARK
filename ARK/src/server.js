const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Middleware
app.use(express.static(path.join(__dirname, '../public')));
app.use(express.json());

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Socket.io for real-time communication
io.on('connection', (socket) => {
  console.log('User connected');
  
  socket.on('chat-message', (data) => {
    handleMessage(data, socket);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

async function handleMessage(data, socket) {
  const { message, module } = data;
  let response;

  switch(module) {
    case 'medical':
      response = await medicalModule.process(message);
      break;
    case 'academic':
      response = await academicModule.process(message);
      break;
    case 'coding':
      response = await codingModule.process(message);
      break;
    default:
      response = await chatEngine.process(message);
  }

  socket.emit('bot-response', response);
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});