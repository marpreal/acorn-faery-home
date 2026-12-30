import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { getSession, login, onPasswordNeeded, setSession } from '../../api';
import PasswordPrompt from './PasswordPrompt';

const PasswordContext = createContext();

export const PasswordProvider = ({ children }) => {
  const [expiresAt, setExpiresAt] = useState(() => getSession()?.expiresAt || null);
  const [isPromptVisible, setIsPromptVisible] = useState(false);
  // Everything that waits for the password: { resolve, reject }
  const waiting = useRef([]);

  const settle = useCallback((method, value) => {
    const pending = waiting.current;
    waiting.current = [];
    setIsPromptVisible(false);
    pending.forEach((promise) => promise[method](value));
  }, []);

  const lock = useCallback(() => {
    setSession(null);
    setExpiresAt(null);
  }, []);

  const requestLogin = useCallback(
    () =>
      new Promise((resolve, reject) => {
        waiting.current.push({ resolve, reject });
        setIsPromptVisible(true);
      }),
    []
  );

  const authenticate = async (password) => {
    const session = await login(password);
    setExpiresAt(session.expiresAt);
    settle('resolve');
  };

  const cancelLogin = useCallback(
    () => settle('reject', new Error('The password was not entered')),
    [settle]
  );

  useEffect(() => {
    onPasswordNeeded(() => {
      lock();
      return requestLogin();
    });
    return () => onPasswordNeeded(null);
  }, [lock, requestLogin]);

  useEffect(() => {
    if (!expiresAt) return undefined;
    const timer = setTimeout(lock, Math.max(0, expiresAt - Date.now()));
    // Timers stop while the computer sleeps
    const check = () => !getSession() && lock();
    document.addEventListener('visibilitychange', check);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [expiresAt, lock]);

  const showPasswordPrompt = (callback) => {
    requestLogin().then(callback, () => {});
  };

  return (
    <PasswordContext.Provider
      value={{
        isAuthenticated: expiresAt !== null,
        showPasswordPrompt,
        lock,
      }}
    >
      {children}
      {isPromptVisible && <PasswordPrompt onSubmit={authenticate} onClose={cancelLogin} />}
    </PasswordContext.Provider>
  );
};

export const usePassword = () => useContext(PasswordContext);
