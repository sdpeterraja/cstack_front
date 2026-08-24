import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, AuthState, LoginCredentials, SignupCredentials } from '@/types/auth';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<boolean>;
  signup: (credentials: SignupCredentials) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  const isAuthenticated = !!user && !!token;

  console.log("RENDER →", { user, token, isAuthenticated, isLoading });

  // Restore session on mount
  useEffect(() => {
    console.log("RESTORE SESSION");
    const storedToken = localStorage.getItem('auth_token');
    const storedUser = localStorage.getItem('auth_user');

    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        
        // Asynchronously fetch latest profile
        api.getProfile().then(res => {
          if (res.success && res.data?.user) {
            setUser(prev => {
              if (!prev) return prev;
              const updated = { ...prev, ...res.data.user };
              try {
                localStorage.setItem('auth_user', JSON.stringify(updated));
              } catch (e) {
                console.error("Failed to update localStorage with profile", e);
              }
              return updated;
            });
          }
        }).catch(err => console.error("Failed to sync profile on mount", err));
        
      } catch {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
      }
    }
    setIsLoading(false);
  }, []);

  // Auto-redirect when auth becomes ready
  useEffect(() => {
    console.log("EFFECT CHECK →", { isAuthenticated, isLoading });
    if (isAuthenticated && !isLoading) {
      console.log("Redirecting to /dashboard");
      if (location.pathname === '/auth' || location.pathname === '/login' || location.pathname === '/') {
      navigate('/dashboard', { replace: true });
    }
    }
  }, [isAuthenticated, isLoading, navigate]);

  // -------- LOGIN --------
  const login = useCallback(async (credentials: LoginCredentials): Promise<boolean> => {
    try {
      setIsLoading(true);
      console.log("LOGIN START");

      const response = await api.login(credentials.email, credentials.password);
      console.log("LOGIN RESPONSE →", response);

      if (!response.success) {
        toast({
          title: 'Login failed',
          description: response.message || 'Unknown error',
          variant: 'destructive',
        });
        return false;
      }

      const { user, token } = response.data;

      setUser(user);
      setToken(token);
      localStorage.setItem('auth_token', token);
      localStorage.setItem('auth_user', JSON.stringify(user));

      toast({
        title: 'Welcome back!',
        description: 'You have successfully logged in.',
      });

      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed';
      toast({
        title: 'Login failed',
        description: message,
        variant: 'destructive',
      });
      return false;
    } finally {
      setIsLoading(false);
      console.log("LOGIN FINISHED");
    }
  }, [toast]);

  // -------- SIGNUP --------
  const signup = useCallback(async (credentials: SignupCredentials): Promise<boolean> => {
    try {
      setIsLoading(true);
      console.log("SIGNUP START");

      const response = await api.register(
        credentials.name || '',
        credentials.email,
        credentials.password,
        credentials.organizationName
      );
      console.log("SIGNUP RESPONSE →", response);

      if (!response.success) {
        toast({
          title: 'Signup failed',
          description: response.data.message || 'Unknown error',
          variant: 'destructive',
        });
        return false;
      }

      const { user, token } = response.data;

      setUser(user);
      setToken(token);
      localStorage.setItem('auth_token', token);
      localStorage.setItem('auth_user', JSON.stringify(user));

      toast({
        title: 'Account created!',
        description: 'Welcome to the platform.',
      });

      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Signup failed';
      toast({
        title: 'Signup failed',
        description: message,
        variant: 'destructive',
      });
      return false;
    } finally {
      setIsLoading(false);
      console.log("SIGNUP FINISHED");
    }
  }, [toast]);

  // -------- LOGOUT --------
  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // ignore API failure
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');

      toast({
        title: 'Logged out',
        description: 'You have been logged out successfully.',
      });

      navigate('/auth', { replace: true });
    }
  }, [toast, navigate]);

  // -------- UPDATE USER --------
  const updateUser = useCallback((userData: Partial<User>) => {
    setUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, ...userData };
      try {
        localStorage.setItem('auth_user', JSON.stringify(updated));
      } catch (err) {
        console.error("Failed to save user to localStorage:", err);
      }
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, token, isAuthenticated, isLoading, login, signup, logout, updateUser } as any}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
