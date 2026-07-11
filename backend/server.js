const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // Allow all origins for local development
    methods: ["GET", "POST"]
  }
});

// REST API endpoints
// Fetch all messages
app.get('/api/messages', (req, res) => {
  db.all('SELECT * FROM messages ORDER BY timestamp ASC', [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ messages: rows });
  });
});

// Send message via REST API
app.post('/api/messages', (req, res) => {
  const { username, text } = req.body;
  if (!username || !text) {
    return res.status(400).json({ error: "Username and text are required" });
  }

  const sql = 'INSERT INTO messages (username, text) VALUES (?, ?)';
  db.run(sql, [username, text], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    // Fetch the newly inserted message to get the exact timestamp and ID
    db.get('SELECT * FROM messages WHERE id = ?', [this.lastID], (err, row) => {
      if (!err && row) {
        io.emit('receive_message', row); // Broadcast to everyone
        res.status(201).json({ message: "Message sent successfully", data: row });
      } else {
        res.status(500).json({ error: "Failed to retrieve saved message" });
      }
    });
  });
});

// Socket.io logic
const connectedUsers = new Map();

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Handle user joining (for online status)
  socket.on('user_join', (username) => {
    connectedUsers.set(socket.id, username);
    io.emit('active_users', Array.from(connectedUsers.values()));
  });

  // Handle typing indicators
  socket.on('typing', (username) => {
    socket.broadcast.emit('typing', username);
  });

  socket.on('stop_typing', (username) => {
    socket.broadcast.emit('stop_typing', username);
  });

  // Handle message read status
  socket.on('mark_read', (messageId) => {
    db.run('UPDATE messages SET status = ? WHERE id = ?', ['read', messageId], (err) => {
      if (!err) {
        io.emit('message_read', messageId);
      }
    });
  });

  socket.on('send_message', (data) => {
    const { username, text } = data;
    const sql = 'INSERT INTO messages (username, text) VALUES (?, ?)';
    db.run(sql, [username, text], function(err) {
      if (err) {
        console.error('Error saving message:', err.message);
        return;
      }
      
      // Fetch the newly inserted message to get the exact timestamp and ID
      db.get('SELECT * FROM messages WHERE id = ?', [this.lastID], (err, row) => {
        if (!err && row) {
          io.emit('receive_message', row); // Broadcast to everyone
        }
      });
    });
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
    connectedUsers.delete(socket.id);
    io.emit('active_users', Array.from(connectedUsers.values()));
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Backend Server is running on port ${PORT}`);
});
