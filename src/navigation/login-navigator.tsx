import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { LoginScreen, OTPScreen } from '../screens/authScreens';
import { ROUTE_NAMES } from './constants';

const Stack = createNativeStackNavigator();

const headerOptions = {
  headerShown: false,
};

const LoginNavigator = () => {
  return (
    <Stack.Navigator initialRouteName={ROUTE_NAMES.LOGIN_SCREEN}>
      <Stack.Screen name={ROUTE_NAMES.LOGIN_SCREEN} component={LoginScreen} options={{ ...headerOptions }} />
      <Stack.Screen name={ROUTE_NAMES.OTP_SCREEN} component={OTPScreen} options={{ ...headerOptions }} />
    </Stack.Navigator>
  );
};

export default LoginNavigator;
