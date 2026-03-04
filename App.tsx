import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import MainStack from './src/navigation/stackNavigation';
import { navigationRef } from './src/navigation/navigationRef';

const App = () => {
  return (
    <>
      <NavigationContainer ref={navigationRef}>
        <MainStack />
      </NavigationContainer>
      <Toast />
    </>
  );
};

export default App;