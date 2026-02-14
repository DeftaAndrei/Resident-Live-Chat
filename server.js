/**
 * Server WebSocket (Socket.io) – comunicare live între utilizatori
 * - Conectarea utilizatorilor
 * - Broadcast către toți când se trimite un mesaj nou
 */
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

// Ruta simplă pentru verificare că serverul rulează
app.get('/', (req, res) => {
  res.json({ ok: true, message: 'Resident Live Chat – WebSocket server activ' });
});

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: ['http://localhost:4200', 'http://127.0.0.1:4200'],
    methods: ['GET', 'POST']
  }
});

// ─── 1. CONECTAREA UTILIZATORILOR ─────────────────────────────────────────
io.on('connection', (socket) => {
  console.log(`[Socket] Client conectat: ${socket.id}`);

  // Utilizatorul se identifică cu un username
  socket.on('user_joined', (username) => {
    socket.username = username;
    socket.broadcast.emit('user_joined', { username, id: socket.id });
  });

  // ─── 2. BROADCAST CĂTRE TOȚI CÂND SE TRIMITE UN MESAJ NOU ────────────────
  socket.on('chat_message', (payload) => {
    const data = {
      id: socket.id,
      username: payload.username,
      message: payload.message,
      timestamp: payload.timestamp || new Date().toISOString()
    };
    io.emit('chat_message', data); // trimite la TOȚI clienții conectați
  });

  socket.on('disconnect', () => {
    if (socket.username) {
      io.emit('user_left', { username: socket.username });
    }
    console.log(`[Socket] Client deconectat: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server Resident Live Chat rulează pe portul ${PORT}`);
});
