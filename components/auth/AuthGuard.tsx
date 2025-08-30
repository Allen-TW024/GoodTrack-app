
import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { LoginScreen } from './LoginScreen';
import { usePortfolio } from '@/contexts/PortfolioContext';
import { DatabaseManager } from '@/utils/database';
import { ThemedView } from '@/components/ThemedView';

interface AuthGuardProps {
  children: React.ReactNode;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { setUser, loadUserHoldings } = usePortfolio();

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      // Check if we're in a web environment and have access to window
      if (typeof window !== 'undefined') {
        const response = await fetch('/__replauthuser');
        if (response.ok) {
          const userData = await response.json();
          if (userData && userData.id) {
            await handleUserLogin(userData);
            setIsAuthenticated(true);
          }
        }
      } else {
        // For mobile/native environments, we'll need a different auth approach
        console.log('Mobile environment detected - Replit Auth not available');
      }
    } catch (error) {
      console.error('Auth check error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUserLogin = async (userData: any) => {
    try {
      // Create or get user in database
      const user = await DatabaseManager.createOrGetUser(
        userData.id,
        userData.name,
        userData.email
      );
      
      setUser(user);
      await loadUserHoldings(user.id);
    } catch (error) {
      console.error('User setup error:', error);
    }
  };

  if (isLoading) {
    return (
      <ThemedView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </ThemedView>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleUserLogin} />;
  }

  return <>{children}</>;
};
