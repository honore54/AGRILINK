import { createContext, useContext, useReducer, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

const authReducer = (state, action) => {
  switch (action.type) {
    case 'SET_USER': return { ...state, user: action.payload, loading: false };
    case 'LOGOUT': return { ...state, user: null, token: null, loading: false };
    case 'SET_LOADING': return { ...state, loading: action.payload };
    case 'UPDATE_USER': return { ...state, user: { ...state.user, ...action.payload } };
    default: return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, {
    user: JSON.parse(localStorage.getItem('agrilink_user') || 'null'),
    token: localStorage.getItem('agrilink_token'),
    loading: false
  });

  const login = async (email, password) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('agrilink_token', data.token);
      localStorage.setItem('agrilink_user', JSON.stringify(data.user));
      dispatch({ type: 'SET_USER', payload: data.user });
      toast.success(`Welcome back, ${data.user.name}! 🌱`);
      return data;
    } catch (err) {
      dispatch({ type: 'SET_LOADING', payload: false });
      toast.error(err.response?.data?.message || 'Login failed');
      throw err;
    }
  };

  const register = async (userData) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const { data } = await api.post('/auth/register', userData);
      localStorage.setItem('agrilink_token', data.token);
      localStorage.setItem('agrilink_user', JSON.stringify(data.user));
      dispatch({ type: 'SET_USER', payload: data.user });
      toast.success(`Welcome to AgriLink, ${data.user.name}! 🌾`);
      return data;
    } catch (err) {
      dispatch({ type: 'SET_LOADING', payload: false });
      toast.error(err.response?.data?.message || 'Registration failed');
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('agrilink_token');
    localStorage.removeItem('agrilink_user');
    dispatch({ type: 'LOGOUT' });
    toast.success('Logged out successfully');
  };

  const updateUser = (userData) => {
    const updated = { ...state.user, ...userData };
    localStorage.setItem('agrilink_user', JSON.stringify(updated));
    dispatch({ type: 'UPDATE_USER', payload: userData });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
