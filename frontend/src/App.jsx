import React, { useState } from 'react';
import Login from './components/Login';
import Chat from './components/Chat';
import './index.css';

function App() {
  const [username, setUsername] = useState('');

  return (
    <div className="app-wrapper">
      {username ? (
        <Chat username={username} onLogout={() => setUsername('')} />
      ) : (
        <Login onLogin={setUsername} />
      )}
    </div>
  );
}

export default App;
