import React, { useState } from 'react';

function Login({ onLogin }) {
  const [username, setUsername] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (username.trim()) {
      onLogin(username.trim());
    }
  };

  return (
    <div className="login-container">
      <div className="glass-panel">
        <h1>Welcome to Chat</h1>
        <form onSubmit={handleSubmit} className="login-form">
          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="modern-input"
            autoFocus
          />
          <button type="submit" className="modern-button">Join Chat</button>
        </form>
      </div>
    </div>
  );
}

export default Login;
