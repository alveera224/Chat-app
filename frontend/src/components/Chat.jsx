import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import Message from './Message';

// Connect to backend (assuming localhost:3001 for local dev)
const socket = io('http://localhost:3001');

function Chat({ username, onLogout }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [activeUsers, setActiveUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [hiddenMessageIds, setHiddenMessageIds] = useState(() => {
    const saved = localStorage.getItem(`hiddenMessages_${username}`);
    return saved ? JSON.parse(saved) : [];
  });
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    // Notify server of join
    socket.emit('user_join', username);

    // Fetch chat history from REST API
    fetch('http://localhost:3001/api/messages')
      .then(res => res.json())
      .then(data => {
        if (data.messages) {
          setMessages(data.messages);
          // Mark unread messages as read
          data.messages.forEach(msg => {
            if (msg.username !== username && msg.status !== 'read') {
              socket.emit('mark_read', msg.id);
            }
          });
        }
        scrollToBottom();
      })
      .catch(err => console.error("Error fetching messages:", err));

    // Socket listeners
    const handleReceiveMessage = (message) => {
      setMessages((prev) => [...prev, message]);
      if (message.username !== username) {
        socket.emit('mark_read', message.id);
      }
    };

    const handleActiveUsers = (users) => {
      setActiveUsers(users);
    };

    const handleTyping = (user) => {
      if (user !== username) {
        setTypingUsers(prev => new Set(prev).add(user));
      }
    };

    const handleStopTyping = (user) => {
      setTypingUsers(prev => {
        const next = new Set(prev);
        next.delete(user);
        return next;
      });
    };

    const handleMessageRead = (messageId) => {
      setMessages(prev => prev.map(msg => 
        msg.id === messageId ? { ...msg, status: 'read' } : msg
      ));
    };

    socket.on('receive_message', handleReceiveMessage);
    socket.on('active_users', handleActiveUsers);
    socket.on('typing', handleTyping);
    socket.on('stop_typing', handleStopTyping);
    socket.on('message_read', handleMessageRead);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
      socket.off('active_users', handleActiveUsers);
      socket.off('typing', handleTyping);
      socket.off('stop_typing', handleStopTyping);
      socket.off('message_read', handleMessageRead);
    };
  }, [username]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleInputChange = (e) => {
    setNewMessage(e.target.value);
    
    // Typing indicator logic
    socket.emit('typing', username);
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stop_typing', username);
    }, 1000);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    socket.emit('stop_typing', username);

    const messageData = {
      username: username,
      text: newMessage,
    };

    socket.emit('send_message', messageData);
    setNewMessage('');
  };

  const handleRemoveLocal = (id) => {
    setHiddenMessageIds((prev) => {
      const newHidden = [...prev, id];
      localStorage.setItem(`hiddenMessages_${username}`, JSON.stringify(newHidden));
      return newHidden;
    });
  };

  const visibleMessages = messages.filter(msg => !hiddenMessageIds.includes(msg.id));
  const typingArray = Array.from(typingUsers);

  return (
    <div className="chat-container">
      <header className="chat-header glass-panel">
        <div className="header-info">
          <div className="online-indicator"></div>
          <div>
            <h2>Global Chat</h2>
            <div className="active-users-count">
              {activeUsers.length} online
            </div>
          </div>
        </div>
        <button className="logout-button" onClick={onLogout}>Leave</button>
      </header>

      <div className="messages-container">
        {visibleMessages.length === 0 && (
          <div className="empty-state">No messages yet. Be the first to say hi!</div>
        )}
        {visibleMessages.map((msg) => (
          <Message 
            key={msg.id} 
            message={msg} 
            isOwnMessage={msg.username === username} 
            onRemove={() => handleRemoveLocal(msg.id)}
          />
        ))}
        {typingArray.length > 0 && (
          <div className="typing-indicator">
            {typingArray.join(', ')} {typingArray.length === 1 ? 'is' : 'are'} typing...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="message-input-form glass-panel">
        <input
          type="text"
          placeholder="Type a message..."
          value={newMessage}
          onChange={handleInputChange}
          className="modern-input"
          autoFocus
        />
        <button type="submit" className="modern-button send-button">
          Send
        </button>
      </form>
    </div>
  );
}

export default Chat;
