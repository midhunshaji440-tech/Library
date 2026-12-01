import { createContext, useContext, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { request } from "./api";

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!localStorage.getItem("shelf_token")) {
      setLoading(false);
      return;
    }
    request("/auth/me")
      .then(({ user }) => setUser(user))
      .catch(() => localStorage.removeItem("shelf_token"))
      .finally(() => setLoading(false));
  }, []);
  const signIn = (data) => {
    localStorage.setItem("shelf_token", data.token);
    setUser(data.user);
  };
  const signOut = () => {
    localStorage.removeItem("shelf_token");
    setUser(null);
  };
  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
export function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading)
    return <div className="loading-screen">Opening your library…</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (role && user.role !== role) return <Navigate to="/dashboard" replace />;
  return children;
}
