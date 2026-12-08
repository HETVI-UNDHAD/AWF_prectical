import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

// Holds customer, token, and role in React state synced with localStorage
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [role, setRole] = useState(() => localStorage.getItem('role') || null);
  const [customer, setCustomer] = useState(() => {
    const saved = localStorage.getItem('customer');
    return saved ? JSON.parse(saved) : null;
  });

  const login = ({ token: newToken, role: newRole, customer: newCustomer }) => {
    setToken(newToken);
    setRole(newRole);
    setCustomer(newCustomer);
    localStorage.setItem('token', newToken);
    localStorage.setItem('role', newRole);
    localStorage.setItem('customer', JSON.stringify(newCustomer));
  };

  const logout = () => {
    setToken(null);
    setRole(null);
    setCustomer(null);
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('customer');
  };

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
