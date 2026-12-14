import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
const AuthContext = createContext(undefined);
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    useEffect(() => {
        const storedUser = authService.getStoredUser();
        if (storedUser && authService.getToken()) {
            setUser(storedUser);
            // Optionally verify token validity
            authService
                .getProfile()
                .then((freshUser) => {
                setUser(freshUser);
                localStorage.setItem('safar_user', JSON.stringify(freshUser));
            })
                .catch(() => {
                authService.logout();
                setUser(null);
            })
                .finally(() => setIsLoading(false));
        }
        else {
            setIsLoading(false);
        }
    }, []);
    const login = useCallback(async (email, password) => {
        const response = await authService.login({ email, password });
        setUser(response.user);
    }, []);
    const register = useCallback(async (data) => {
        const response = await authService.register(data);
        setUser(response.user);
    }, []);
    const logout = useCallback(() => {
        authService.logout();
        setUser(null);
    }, []);
    const updateUser = useCallback((updatedUser) => {
        setUser(updatedUser);
        localStorage.setItem('safar_user', JSON.stringify(updatedUser));
    }, []);
    return (<AuthContext.Provider value={{
            user,
            isAuthenticated: !!user,
            loading: isLoading,
            isLoading,
            login,
            register,
            logout,
            updateUser,
        }}>
      {children}
    </AuthContext.Provider>);
};
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
