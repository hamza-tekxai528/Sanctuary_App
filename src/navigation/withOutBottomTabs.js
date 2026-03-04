import { createNativeStackNavigator } from '@react-navigation/native-stack';
import JobDetailScreen from '../screens/UnAuthStack/withoutBottomTabsScreen/jobDetailScreen';
import ChatScreen from '../screens/UnAuthStack/withoutBottomTabsScreen/ChatScreen';
import MyDetailsScreen from '../screens/UnAuthStack/withoutBottomTabsScreen/MyDetailsScreen';
import UpdateStatusScreen from '../screens/UnAuthStack/withoutBottomTabsScreen/UpdateStatusScreen';
import EditProfileScreen from '../screens/UnAuthStack/EditProfileScreen';
import EditProfileImageScreen from '../screens/UnAuthStack/EditProfileImageScreen';
import ChangePasswordScreen from '../screens/UnAuthStack/ChangePasswordScreen';

const Stack = createNativeStackNavigator();
const WithOutBottomTabs = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: 'transparent' },
      }}
    >
      <Stack.Screen
        name="JobDetailScreen"
        component={JobDetailScreen}
        options={{
          animationEnabled: true,
        }}
      />
      <Stack.Screen
        name="ChatScreen"
        component={ChatScreen}
        options={{
          animationEnabled: true,
        }}
      />
      <Stack.Screen
        name="MyDetailsScreen"
        component={MyDetailsScreen}
        options={{
          animationEnabled: true,
        }}
      />
      <Stack.Screen
        name="UpdateStatusScreen"
        component={UpdateStatusScreen}
        options={{
          animationEnabled: true,
        }}
      />
      <Stack.Screen
        name="EditProfileScreen"
        component={EditProfileScreen}
        options={{
          animationEnabled: true,
        }}
      />
      <Stack.Screen
        name="EditProfileImageScreen"
        component={EditProfileImageScreen}
        options={{
          animationEnabled: true,
        }}
      />
      <Stack.Screen
        name="ChangePasswordScreen"
        component={ChangePasswordScreen}
        options={{
          animationEnabled: true,
        }}
      />
    </Stack.Navigator>
  );
};

export default WithOutBottomTabs;