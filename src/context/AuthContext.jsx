import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginAPI, registerAPI, fetchMeAPI, updateProfileAPI } from '../api/client';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('myfam_token'));
  const [authReady, setAuthReady] = useState(() => !localStorage.getItem('myfam_token'));

  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    if (!token) {
      setUser(null);
      setAuthReady(true);
      return undefined;
    }

    let active = true;
    setAuthReady(false);
    fetchMeAPI(token)
      .then(userData => {
        if (active) setUser(userData);
      })
      .catch(() => {
        if (active) {
          setUser(null);
          setToken(null);
        }
      })
      .finally(() => {
        if (active) setAuthReady(true);
      });

    return () => { active = false; };
  }, [token]);

  useEffect(() => {
    if (token) {
      localStorage.setItem('myfam_token', token);
    } else {
      localStorage.removeItem('myfam_token');
    }
  }, [token]);

  const login = async (identifier, password, mode = 'password') => {
    setAuthError(null);
    setAuthReady(false);
    try {
      const res = await loginAPI(identifier, password, mode);
      setUser(res);
      if (res.token) setToken(res.token);
      setAuthReady(true);
      return { success: true, user: res };
    } catch (err) {
      const msg = err.message || 'Gagal masuk. Periksa kembali data Anda.';
      setAuthError(msg);
      setAuthReady(true);
      return { success: false, error: msg };
    }
  };

  const register = async (userData) => {
    setAuthError(null);
    setAuthReady(false);
    try {
      const res = await registerAPI(userData);
      setUser(res);
      if (res.token) setToken(res.token);
      setAuthReady(true);
      return { success: true, user: res };
    } catch (err) {
      const msg = err.message || 'Pendaftaran gagal. Silakan coba lagi.';
      setAuthError(msg);
      setAuthReady(true);
      return { success: false, error: msg };
    }
  };

  const updateProfile = async (userData) => {
    setAuthError(null);
    try {
      const res = await updateProfileAPI(userData, token);
      setUser(res);
      return { success: true, user: res };
    } catch (err) {
      const msg = err.message || 'Gagal memperbarui profil.';
      setAuthError(msg);
      return { success: false, error: msg };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('myfam_user');
    localStorage.removeItem('myfam_token');
  };

  const isAuthenticated = !!user;
  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{
      user,
      token,
      authReady,
      isAuthenticated,
      isAdmin,
      authError,
      login,
      register,
      updateProfile,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
