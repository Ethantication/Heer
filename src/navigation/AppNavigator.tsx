import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import RoleSelectScreen from '../screens/RoleSelectScreen';
import AuthScreen from '../screens/AuthScreen';
import ListenerTabs from './ListenerTabs';
import BusinessOnboardingScreen from '../screens/BusinessOnboardingScreen';
import BusinessDashboardScreen from '../screens/BusinessDashboardScreen';

const Stack = createNativeStackNavigator();

const AppNavigator: React.FC = () => {
  const { isAuthenticated, role, isLoading } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [businessOnboarded, setBusinessOnboarded] = useState(false);

  if (isLoading) {
    return null; // or a splash screen
  }

  // Not authenticated flow
  if (!isAuthenticated) {
    return (
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
          {!selectedRole ? (
            <Stack.Screen name="RoleSelect">
              {() => <RoleSelectScreen onRoleSelected={setSelectedRole} />}
            </Stack.Screen>
          ) : (
            <Stack.Screen name="Auth">
              {() => (
                <AuthScreen
                  role={selectedRole}
                  onBack={() => setSelectedRole(null)}
                />
              )}
            </Stack.Screen>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  // Authenticated - Business flow
  if (role === 'business') {
    if (!businessOnboarded) {
      return (
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="BusinessOnboarding">
              {() => (
                <BusinessOnboardingScreen
                  onComplete={() => setBusinessOnboarded(true)}
                />
              )}
            </Stack.Screen>
          </Stack.Navigator>
        </NavigationContainer>
      );
    }

    return (
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="BusinessDashboard" component={BusinessDashboardScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  // Authenticated - Listener flow (default)
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="ListenerTabs" component={ListenerTabs} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
