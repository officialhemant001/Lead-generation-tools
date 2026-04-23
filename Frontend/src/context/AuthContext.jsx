import { createContext, useContext, useState } from 'react';
import { login as apiLogin, signup as apiSignup } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('access_token');
    const username = localStorage.getItem('username');
    return token ? { name: username || 'User', isAuthenticated: true } : null;
  });

  const loginUser = async (username, password) => {
    try {
      const data = await apiLogin(username, password);
      setUser({ name: data.username || username, isAuthenticated: true });
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      const msg = error.response?.data?.detail || error.response?.data?.error || 'Login failed. Check credentials.';
      return { success: false, error: msg };
    }
  };

  const signupUser = async (name, email, password) => {
    try {
      // Use email as username for simplicity
      const data = await apiSignup(email, password, email);
      setUser({ name: data.username || name, isAuthenticated: true });
      return { success: true };
    } catch (error) {
      console.error('Signup error:', error);
      const msg = error.response?.data?.error || 'Signup failed. Try a different username.';
      return { success: false, error: msg };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('username');
  };

  return (
    <AuthContext.Provider value={{ user, login: loginUser, signup: signupUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
