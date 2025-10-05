import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

const authReducer = (state, action) => {
    switch (action.type) {
        case 'SET_LOADING':
            return { ...state, loading: action.payload };
        case 'SET_USER':
            return { ...state, user: action.payload, loading: false, error: null };
        case 'SET_ERROR':
            return { ...state, error: action.payload, loading: false };
        case 'LOGOUT':
            return { ...state, user: null, loading: false, error: null };
        default:
            return state;
    }
};

export const AuthProvider = ({ children }) => {
    const [state, dispatch] = useReducer(authReducer, {
        user: null,
        loading: true,
        error: null,
    });

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const token = localStorage.getItem('token');
            if (token) {
                const response = await authAPI.getMe();
                dispatch({ type: 'SET_USER', payload: response.data.data.user });
            } else {
                dispatch({ type: 'SET_LOADING', payload: false });
            }
        } catch (error) {
            localStorage.removeItem('token');
            dispatch({ type: 'SET_LOADING', payload: false });
        }
    };

const login = async (credentials) => {
  try {
    const response = await authAPI.login(credentials);
    const { token, data } = response.data;

    // Only dispatch user when login succeeds
    localStorage.setItem('token', token);
    dispatch({ type: 'SET_USER', payload: data.user });

    return { success: true };
  } catch (error) {
    console.log('Full login error object:', error);
    console.log('Error response:', error.response);
    console.log('Error response data:', error.response?.data);

    let errorMessage = 'Login failed. Please try again.';

    if (error.response) {
      const data = error.response.data;
      if (data.message) {
        errorMessage = data.message;
      } else if (error.response.status === 401) {
        errorMessage = 'Incorrect email or password';
      } else if (error.response.status === 400) {
        errorMessage = 'Please provide email and password';
      }
    } else if (error.request) {
      errorMessage = 'Cannot connect to server. Please check if backend is running.';
    }

    console.log('Final error message:', errorMessage);

    // Just return the error — do not update context state
    return { success: false, error: errorMessage };
  }
};



    const register = async (userData) => {
  try {
    const response = await authAPI.register(userData);
    const { token, data } = response.data;

    localStorage.setItem('token', token);
    dispatch({ type: 'SET_USER', payload: data.user });

    return { success: true };
  } catch (error) {
    console.log('Full registration error object:', error);
    console.log('Error response:', error.response);
    console.log('Error response data:', error.response?.data);

    let errorMessage = 'Registration failed. Please try again.';

    if (error.response) {
      const data = error.response.data;

      if (data.message) {
        // Handle Mongo duplicate key error
        if (data.message.includes('E11000')) {
          errorMessage = 'This email is already registered. Please login instead.';
        } else {
          errorMessage = data.message;
        }
      } else if (error.response.status === 500) {
        if (data.error?.code === 11000 || data.error?.keyValue?.email) {
          errorMessage = 'This email is already registered. Please login instead.';
        } else {
          errorMessage = 'Server error. Please try again later.';
        }
      } else if (error.response.status === 400) {
        errorMessage = 'Invalid input. Please check all fields.';
      }
    } else if (error.request) {
      errorMessage = 'Cannot connect to server. Please check if backend is running.';
    }

    console.log('Final error message:', errorMessage);

    return { success: false, error: errorMessage };
  }
};


    const logout = () => {
        localStorage.removeItem('token');
        dispatch({ type: 'LOGOUT' });
    };

    return (
        <AuthContext.Provider value={{
            ...state,
            login,
            register,
            logout,
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};