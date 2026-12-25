import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      const s = io('http://localhost:5000', { transports: ['websocket'] });
      s.on('connect', () => {
        s.emit('user:join', user._id);
        setSocket(s);
      });
      s.on('users:online', (users) => setOnlineUsers(users));
      return () => { s.disconnect(); setSocket(null); };
    }
  }, [user]);

  const sendMessage = (receiverId, message) => {
    if (socket) socket.emit('message:send', { receiverId, message });
  };

  const onMessage = (callback) => {
    if (socket) socket.on('message:receive', callback);
    return () => socket?.off('message:receive', callback);
  };

  return (
    <SocketContext.Provider value={{ socket, onlineUsers, sendMessage, onMessage }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
