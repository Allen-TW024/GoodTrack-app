
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';

interface LoginScreenProps {
  onLogin: (user: any) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    setIsLoading(true);
    try {
      // Check if we're in a web environment
      if (typeof window !== 'undefined') {
        // Fetch user info from Replit Auth
        const response = await fetch('/__replauthuser');
        if (response.ok) {
          const userData = await response.json();
          if (userData && userData.id) {
            onLogin(userData);
          } else {
            // User not authenticated, trigger Replit Auth
            loginWithReplit();
          }
        } else {
          loginWithReplit();
        }
      } else {
        // For mobile/native environments, show demo user
        Alert.alert('Demo Mode', 'Running in demo mode with sample data');
        onLogin({
          id: 'demo-user',
          name: 'Demo User',
          email: 'demo@example.com'
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Login Error', 'Failed to authenticate. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithReplit = () => {
    if (typeof window !== 'undefined') {
      const h = 500;
      const w = 350;
      const left = (window.screen.width / 2) - (w / 2);
      const top = (window.screen.height / 2) - (h / 2);

      const authWindow = window.open(
        `https://replit.com/auth_with_repl_site?domain=${window.location.host}`,
        '_blank',
        `modal=yes, toolbar=no, location=no, directories=no, status=no, menubar=no, scrollbars=no, resizable=no, copyhistory=no, width=${w}, height=${h}, top=${top}, left=${left}`
      );

      const authComplete = (e: MessageEvent) => {
        if (e.data !== 'auth_complete') {
          return;
        }
        window.removeEventListener('message', authComplete);
        authWindow?.close();
        // Retry getting user info after auth
        handleLogin();
      };

      window.addEventListener('message', authComplete);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.content}>
        <ThemedText type="title" style={styles.title}>
          Stock Portfolio Tracker
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          Track your US and Taiwan stock holdings with real-time pricing
        </ThemedText>
        
        <TouchableOpacity 
          style={styles.loginButton} 
          onPress={handleLogin}
          disabled={isLoading}
        >
          <Text style={styles.loginButtonText}>
            {isLoading ? 'Connecting...' : 'Login with Replit'}
          </Text>
        </TouchableOpacity>

        <ThemedText style={styles.features}>
          Features:{'\n'}
          • Real-time stock prices{'\n'}
          • US and Taiwan markets{'\n'}
          • Portfolio charts{'\n'}
          • Demo portfolio included
        </ThemedText>
      </ThemedView>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    alignItems: 'center',
    maxWidth: 400,
    width: '100%',
  },
  title: {
    textAlign: 'center',
    marginBottom: 16,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 32,
    opacity: 0.8,
  },
  loginButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 8,
    marginBottom: 32,
  },
  loginButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  features: {
    textAlign: 'center',
    opacity: 0.7,
    lineHeight: 20,
  },
});
