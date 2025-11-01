import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { tabSession } from '../../../utils/tabSession';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Set up axios interceptors and default headers
    useEffect(() => {
        const requestInterceptor = axios.interceptors.request.use(config => {
            const token = tabSession.get('token');
            if (token) {
                config.headers.Authorization = `Token ${token}`;
            }
            return config;
        });

        const responseInterceptor = axios.interceptors.response.use(
            response => response,
            error => {
                if (error.response?.status === 401) {
                    logout();
                }
                return Promise.reject(error);
            }
        );

        return () => {
            axios.interceptors.request.eject(requestInterceptor);
            axios.interceptors.response.eject(responseInterceptor);
        };
    }, []);

    const checkAuth = async () => {
        const token = tabSession.get('token');
        if (!token) {
            setLoading(false);
            return;
        }

        try {
            const response = await axios.get('http://localhost:8000/api/crosslangchat/profile/');
            if (response.data && response.data.username) {
                setUser(response.data);
              } else {
                throw new Error('Invalid user data');
              }
        } catch (error) {
            logout();
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkAuth();
    }, []);

    const login = async (username, password) => {
        try {
            const response = await axios.post(
                'http://localhost:8000/api/crosslangchat/login/',
                {
                    username: username,
                    password: password
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                    }
                }
            );
    
            if (!response.data?.token) {
                throw new Error('Authentication token missing');
            }
    
            console.log('Login successful. Token:', response.data.token);  // Debug
            
            tabSession.set('token', response.data.token);
            axios.defaults.headers.common['Authorization'] = `Token ${response.data.token}`;
            setUser(response.data.user);
            return true;
            
        } catch (error) {
            console.error('Login error details:', error.response?.data || error.message);
            tabSession.remove('token');
            throw new Error(
                error.response?.data?.error || 
                error.message || 
                'Login failed. Check console for details.'
            );
        }
    };
    const register = async (username, email, password) => {
        try {
            const response = await axios.post('http://localhost:8000/api/crosslangchat/register/', { 
                username, 
                email, 
                password 
            });

            if (response.status !== 201) {
                throw new Error('Registration failed');
            }

            // Automatically login after registration
            return login(username, password);
        } catch (error) {
            const errorData = error.response?.data;
            let errorMessage = 'Registration failed';
            
            if (errorData) {
                errorMessage = Object.entries(errorData)
                    .flatMap(([field, errors]) => errors)
                    .join('\n');
            }

            throw new Error(errorMessage);
        }
    };

    const logout = () => {
        tabSession.clear();
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);