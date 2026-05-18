import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import client from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await SecureStore.getItemAsync('sl_user');
      const token = await SecureStore.getItemAsync('sl_token');
      if (userData && token) {
        setUser(JSON.parse(userData));
      }
    } catch (err) {
      console.error('Error loading user:', err);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const response = await client.post('/auth/login', { email, password });
    const data = response.data;
    await SecureStore.setItemAsync('sl_token', data.token);
    await SecureStore.setItemAsync('sl_user', JSON.stringify(data));
    setUser(data);
    return data;
  };

  const register = async (fullName, email, password, phone, role) => {
    const response = await client.post('/auth/register', {
      fullName,
      email,
      password,
      phone,
      role,
    });
    const data = response.data;
    await SecureStore.setItemAsync('sl_token', data.token);
    await SecureStore.setItemAsync('sl_user', JSON.stringify(data));
    setUser(data);
    return data;
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync('sl_token');
    await SecureStore.deleteItemAsync('sl_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
