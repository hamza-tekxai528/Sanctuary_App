import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Splash from '../screens/AuthStack/splash';
import Login from '../screens/AuthStack/login';
import Jobs from '../screens/AuthStack/Jobs';
import ForgotPassword from '../screens/AuthStack/ForgotPassword';
import VerifyOTP from '../screens/AuthStack/VerifyOTP';
import ResetPassword from '../screens/AuthStack/ResetPassword';
import BottomNavigation from './bottomNavigation';
import WithOutBottomTabs from './withOutBottomTabs';

const StackNavigation = () => {
  const Stack = createNativeStackNavigator();
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Splash" component={Splash} />
      <Stack.Screen name="Login" component={Login} />
      <Stack.Screen name="Jobs" component={Jobs} />
      <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
      <Stack.Screen name="VerifyOTP" component={VerifyOTP} />
      <Stack.Screen name="ResetPassword" component={ResetPassword} />
      <Stack.Screen name="Dashboard" component={BottomNavigation} />
      <Stack.Screen name="WithOutBottomTabs" component={WithOutBottomTabs} />
    </Stack.Navigator>
  );
};

export default StackNavigation;
