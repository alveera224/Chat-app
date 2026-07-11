import React from 'react';

function Message({ message, isOwnMessage, onRemove }) {
  const time = new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  
  let statusIcon = '';
  if (isOwnMessage) {
    if (message.status === 'read') {
      statusIcon = '✓✓'; // read
    } else {
      statusIcon = '✓'; // delivered
    }
  }

  return (
    <div className={`message-wrapper ${isOwnMessage ? 'own-message' : 'other-message'}`}>
      {!isOwnMessage && <div className="message-sender">{message.username}</div>}
      <div className="message-content-row">
        <div className="message-bubble">
          <span className="message-text">{message.text}</span>
          <div className="message-meta">
            <span className="message-time">{time}</span>
            {isOwnMessage && (
              <span className={`message-status ${message.status === 'read' ? 'status-read' : 'status-delivered'}`}>
                {statusIcon}
              </span>
            )}
          </div>
        </div>
        <button className="remove-message-btn" onClick={onRemove} title="Hide for me">
          ×
        </button>
      </div>
    </div>
  );
}

export default Message;
