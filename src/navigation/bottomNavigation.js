import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text } from 'react-native';
import React, { useEffect } from 'react';
import HomeJobs from '../screens/UnAuthStack/HomeJobs';
import AlertScreen from '../screens/UnAuthStack/alertScreen';
import SettingScreen from '../screens/UnAuthStack/settingScreen';
import Icons from 'react-native-vector-icons/MaterialCommunityIcons';
import Theme from '../lib/Theme.json';
import { scale, verticalScale } from '../utils/responsive';
import navigationStyles from './navigationStyles';
import { getUnreadCountApi } from '../api/notificationsApi';
import { useUserStore } from '../store/userStore';

const BottomNavigation = () => {
  const Tab = createBottomTabNavigator();
  const notificationsUnreadCount = useUserStore((s) => s.notificationsUnreadCount);  
  const setNotificationsUnreadCount = useUserStore((s) => s.setNotificationsUnreadCount);

  useEffect(() => {
    let cancelled = false;
    const fetch = async () => {
      try {
        const { data } = await getUnreadCountApi();
        if (!cancelled && data?.success && data?.payload?.unread_count != null) {
          setNotificationsUnreadCount(data.payload.unread_count);
        }
      } catch (_) {}
    };
    fetch();
    return () => { cancelled = true; };
  }, [setNotificationsUnreadCount]);

  const renderTabIcon = (name, label, isFocused, color, showBadgeCount) => {
    const badgeCount = showBadgeCount && notificationsUnreadCount > 0 ? notificationsUnreadCount : null;
    const iconNode = isFocused ? (
      (() => {
        const isSettingsTab = name === 'cog';
        return (
          <View
            style={{
              position: 'absolute',
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: Theme.Colors.secondary,
              paddingRight: 20,
              paddingLeft: isSettingsTab ? verticalScale(12) : 20,
              paddingVertical: isSettingsTab
                ? verticalScale(6)
                : verticalScale(10),
              borderRadius: Theme.borders.fullRadius,
              gap: scale(4),
              marginHorizontal: isSettingsTab ? verticalScale(-20) : scale(-28),
            }}
          >
            <View style={{ position: 'relative' }}>
              <Icons name={name} size={scale(22)} color={Theme.Colors.white} />
              {badgeCount != null && (
                <View
                  style={{
                    position: 'absolute',
                    top: -6,
                    right: -8,
                    minWidth: scale(18),
                    height: scale(18),
                    borderRadius: scale(9),
                    backgroundColor: Theme.Colors.white,
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 4,
                  }}
                >
                  <Text
                    style={{
                      fontSize: scale(10),
                      fontWeight: '700',
                      color: Theme.Colors.secondary,
                    }}
                    numberOfLines={1}
                  >
                    {badgeCount > 99 ? '99+' : String(badgeCount)}
                  </Text>
                </View>
              )}
            </View>
            <Text
              style={{
                fontSize: scale(13),
                fontFamily: 'UniverseBold',
                color: Theme.Colors.white,
              }}
            >
              {label}
            </Text>
          </View>
        );
      })()
    ) : (
      <View style={{ position: 'relative' }}>
        <Icons name={name} size={scale(24)} color={color} />
        {badgeCount != null && (
          <View
            style={{
              position: 'absolute',
              top: -6,
              right: -8,
              minWidth: scale(18),
              height: scale(18),
              borderRadius: scale(9),
              backgroundColor: Theme.Colors.white,
              justifyContent: 'center',
              alignItems: 'center',
              paddingHorizontal: 4,
            }}
          >
            <Text
              style={{
                fontSize: scale(10),
                fontWeight: '700',
                color: Theme.Colors.secondary,
              }}
              numberOfLines={1}
            >
              {badgeCount > 99 ? '99+' : String(badgeCount)}
            </Text>
          </View>
        )}
      </View>
    );
    return iconNode;
  };

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: navigationStyles.tabBarStyle,
        tabBarShowLabel: false,
        tabBarActiveTintColor: Theme.Colors.white,
      }}
    >
      <Tab.Screen
        name="HomeJobs"
        component={HomeJobs}
        options={({ navigation }) => ({
          tabBarLabel: '',
          tabBarIcon: ({ color, focused }) =>
            renderTabIcon('home', 'Jobs', focused, color, false),
        })}
      />
      <Tab.Screen
        name="AlertScreen"
        component={AlertScreen}
        options={({ navigation }) => ({
          tabBarLabel: '',
          tabBarIcon: ({ color, focused }) =>
            renderTabIcon('bell', 'Alert', focused, color, true),
        })}
      />
      <Tab.Screen
        name="SettingScreen"
        component={SettingScreen}
        options={({ navigation }) => ({
          tabBarLabel: '',
          tabBarIcon: ({ color, focused }) =>
            renderTabIcon('cog', 'Settings', focused, color, false),
        })}
      />
    </Tab.Navigator>
  );
};

export default BottomNavigation;
