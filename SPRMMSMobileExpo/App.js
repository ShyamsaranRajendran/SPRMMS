import React, { useState, useEffect } from 'react';
import { ActivityIndicator, View, BackHandler, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Import all screens
import LoginScreen from './src/screens/LoginScreen';
import AdminDashboard from './src/screens/admin/AdminDashboard';
import ReviewerDashboard from './src/screens/reviewer/ReviewerDashboard';
import StudentDashboard from './src/screens/student/StudentDashboard';

// Import admin management screens
import AddGroup from './src/screens/admin/AddGroup';
import AddUser from './src/screens/admin/AddUser';
import ManageGroups from './src/screens/admin/ManageGroups';
import ManageUsers from './src/screens/admin/ManageUsers';
import Reports from './src/screens/admin/Reports';

// Import styles
import { styles } from './src/styles/styles';

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentScreen, setCurrentScreen] = useState('Dashboard');

  useEffect(() => {
    checkAuth();
  }, []);

  // Handle Android hardware back button
  useEffect(() => {
    const backAction = () => {
      if (currentScreen !== 'Dashboard') {
        handleBack();
        return true; // Prevent default behavior
      }
      return false; // Allow default behavior (exit app)
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, [currentScreen]);

  const checkAuth = async () => {
    try {
      const savedToken = await AsyncStorage.getItem('token');
      const savedUser = await AsyncStorage.getItem('user');
      console.log('Saved token:', savedToken);
      console.log('Saved user:', savedUser);
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (userData, userToken) => {

    setUser(userData);
    setToken(userToken);
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    setUser(null);
    setToken(null);
    setCurrentScreen('Dashboard');
  };

  const handleNavigate = (screen) => {
    setCurrentScreen(screen);
  };

  const handleBack = () => {
    setCurrentScreen('Dashboard');
  };

  if (loading) {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
        </View>
      </SafeAreaProvider>
    );
  }

  if (!user || !token) {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <LoginScreen onLogin={handleLogin} />
      </SafeAreaProvider>
    );
  }

  // Safety check for user object
  if (!user.role) {
    console.error('User object missing role:', user);
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <LoginScreen onLogin={handleLogin} />
      </SafeAreaProvider>
    );
  }

  // Admin Navigation
  if (user.role === 'admin') {
    let screen;
    switch (currentScreen) {
      case 'ManageGroups':
        screen = <ManageGroups token={token} onBack={handleBack} onNavigate={handleNavigate} />;
        break;
      case 'CreateGroup':
        screen = <AddGroup token={token} onBack={handleBack} />;
        break;
      case 'ManageUsers':
        screen = <ManageUsers token={token} onBack={handleBack} onNavigate={handleNavigate} />;
        break;
      case 'CreateUser':
        screen = <AddUser token={token} onBack={handleBack} />;
        break;
      case 'ManageReviews': {
        const ManageReviews = require('./src/screens/admin/ManageReviews').default;
        screen = <ManageReviews token={token} onBack={handleBack} onNavigate={handleNavigate} />;
        break;
      }
      case 'CreateReview': {
        const CreateReview = require('./src/screens/admin/CreateReview').default;
        screen = <CreateReview token={token} onBack={handleBack} />;
        break;
      }
      case 'Reports':
        screen = <Reports token={token} onBack={handleBack} />;
        break;
      default:
        screen = <AdminDashboard token={token} onLogout={handleLogout} onNavigate={handleNavigate} />;
    }
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        {screen}
      </SafeAreaProvider>
    );
  }

  // Reviewer Navigation (handles both 'reviewer' and 'supervisor' roles)
  if (user.role === 'reviewer' || user.role === 'supervisor') {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <ReviewerDashboard token={token} user={user} onLogout={handleLogout} />
      </SafeAreaProvider>
    );
  }

  // Student Navigation
  if (user.role === 'student') {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <StudentDashboard token={token} onLogout={handleLogout} />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    </SafeAreaProvider>
  );
}
