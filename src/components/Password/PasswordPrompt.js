import React, { useEffect, useState } from 'react';
import '../Homepage/components/wood.css';
import './PasswordPrompt.css';

const messages = {
  403: "That's not it. Are you a squirrel in disguise?",
  429: 'Too many tries. Wait a quarter of an hour.',
  503: 'The server has no password set yet.',
};

const PasswordPrompt = ({ onSubmit, onClose }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    const handleKey = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsChecking(true);
    try {
      await onSubmit(password);
    } catch (failure) {
      setError(messages[failure.response?.status] || 'The server did not answer. Try again.');
      setIsChecking(false);
    }
  };

  return (
    <div className="password-overlay">
      <form
        className="password-note"
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="password-title"
      >
        <h2 id="password-title">Wait... who are you?? 🧐</h2>
        <p>The password opens everything for one hour.</p>
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Password"
          aria-label="Password"
          autoComplete="current-password"
          autoFocus
          required
        />
        <p role="status">
          {error || (isChecking && 'Knocking... the server may take a minute to wake up.')}
        </p>
        <div>
          <button type="button" className="wood-plaque" onClick={onClose}>
            Close
          </button>
          <button type="submit" className="wood-plaque" disabled={isChecking}>
            Open
          </button>
        </div>
      </form>
    </div>
  );
};

export default PasswordPrompt;
