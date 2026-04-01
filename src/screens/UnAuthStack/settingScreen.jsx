import {
  View,
  Text,
  ScrollView,
  Pressable,
  Switch,
  TouchableOpacity,
  Image,
} from 'react-native';
import React, { useState, useEffect, useCallback } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import Theme from '../../lib/Theme.json';
import { settingStyles } from './style';
import { scale } from '../../utils/responsive';
import Icons from 'react-native-vector-icons/Feather';
import AppIcons from '../../lib/NativeIcon';
import { useNavigation } from '@react-navigation/native';
import { useUserStore } from '../../store/userStore';
import { resetToLogin } from '../../navigation/navigationRef';
import { getImageUrl } from '../../utils/helper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import { getFriendlyErrorMessage } from '../../utils/toastHelper';
import {
  getUserPreferencesApi,
  updateUserPreferenceApi,
} from '../../api/userPreferencesApi';

const EMAIL_PREFERENCE_STORAGE_KEY = 'user_preference_email';

const SettingScreen = () => {
  const navigation = useNavigation();
  const user = useUserStore((s) => s.user);
  const clearUser = useUserStore((s) => s.clearUser);
  const [pushNotifications, setPushNotifications] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(false);
  const [emailPreferenceLoading, setEmailPreferenceLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const stored = await AsyncStorage.getItem(EMAIL_PREFERENCE_STORAGE_KEY);
        if (!cancelled && stored !== null) {
          setEmailNotifications(stored === 'on');
        }
        const { data } = await getUserPreferencesApi();
        if (cancelled) return;
        const prefs = data?.payload?.preferences ?? [];
        const emailPref = prefs.find((p) => p?.key === 'email');
        const value = emailPref?.value ?? stored ?? 'off';
        setEmailNotifications(value === 'on');
        await AsyncStorage.setItem(EMAIL_PREFERENCE_STORAGE_KEY, value === 'on' ? 'on' : 'off');
      } catch (err) {
        if (!cancelled && err?.response?.status !== 401) {
          Toast.show({
            type: 'error',
            text1: getFriendlyErrorMessage(err, 'We couldn’t load your notification settings. Please try again.'),
          });
        }
      } finally {
        if (!cancelled) setEmailPreferenceLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const handleEmailNotificationChange = useCallback(async (value) => {
    const next = value === true;
    setEmailNotifications(next);
    const apiValue = next ? 'on' : 'off';
    try {
      await updateUserPreferenceApi('email', apiValue, 'email');
      await AsyncStorage.setItem(EMAIL_PREFERENCE_STORAGE_KEY, apiValue);
      Toast.show({
        type: 'success',
        text1: next ? 'Email notifications turned on' : 'Email notifications turned off',
      });
    } catch (err) {
      setEmailNotifications(!next);
      Toast.show({
        type: 'error',
        text1: getFriendlyErrorMessage(err, 'We couldn’t update this setting. Please try again.'),
      });
    }
  }, []);

  const handleLogout = async () => {
    await clearUser();
    resetToLogin();
  };

  const cardAvatarSource = getImageUrl(user?.image)
    ? { uri: getImageUrl(user.image) }
    : null;

  const openEditProfileImage = () => {
    navigation.navigate('WithOutBottomTabs', {
      screen: 'EditProfileImageScreen',
    });
  };

  const ProfileSection = () => (
    <TouchableOpacity style={settingStyles.profileCard} onPress={openEditProfileImage}>
      <View style={settingStyles.profileHeader}>
        <View style={settingStyles.profileAvatar}>
          {cardAvatarSource ? (
            <Image source={cardAvatarSource} style={settingStyles.profileAvatarImage} />
          ) : (
            <Icons name="user" size={scale(28)} color={Theme.Colors.secondary} />
          )}
        </View>
        <View style={settingStyles.profileInfo}>
          <Text style={settingStyles.profileName}>{user?.name ?? '—'}</Text>
          <Text style={settingStyles.profileRole}>{user?.role?.name ?? '—'}</Text>
        </View>
      </View>
      <View style={settingStyles.divider} />
      <View style={settingStyles.contactRow}>
        <AppIcons.emailIcon size={20} color={Theme.Colors.secondary} disabled={true} />
        <Text style={settingStyles.contactText}>{user?.email ?? '—'}</Text>
      </View>
      {(user?.number != null && user?.number !== '' && user?.number !== 'string') && (
        <View style={settingStyles.contactRow}>
          <AppIcons.phoneIcon size={20} color={Theme.Colors.secondary} disabled={true} />
          <Text style={settingStyles.contactText}>{user.number}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  const CompanySection = () => (
    <>
      <Text style={settingStyles.sectionTitle}>COMPANY</Text>
      <View style={settingStyles.settingCard}>
        <View style={settingStyles.settingItemRow}>
          <AppIcons.building size={24} color={Theme.Colors.secondary} disabled={true} />
          <View style={settingStyles.settingItemContent}>
            <Text style={settingStyles.settingItemTitle}>{user?.company_name ?? 'Partner Account'}</Text>
            <Text style={settingStyles.settingItemSubtitle}>Partner Account</Text>
          </View>
        </View>
      </View>
    </>
  );

  const NotificationsSection = () => (
    <View>
      <Text style={settingStyles.sectionTitle}>NOTIFICATIONS</Text>
      <View style={settingStyles.settingCard}>
        {/* <View style={settingStyles.settingItemRow}>
          <Icons
            name="bell"
            size={scale(24)}
            color={Theme.Colors.secondary}
          />
          <View style={settingStyles.settingItemContent}>
            <Text style={settingStyles.settingItemTitle}>Push Notifications</Text>
          </View>
          <Switch
            value={pushNotifications}
            onValueChange={setPushNotifications}
            trackColor={{ false: Theme.Colors.primary, true: Theme.Colors.secondary }}
            thumbColor={pushNotifications ? Theme.Colors.primary : Theme.Colors.secondary }
          />
        </View> */}
        {/* <View style={settingStyles.dividerHorizontal} /> */}
        <View style={settingStyles.settingItemRow}>
          <AppIcons.emailIcon size={24} color={Theme.Colors.secondary} disabled={true} />
          <View style={settingStyles.settingItemContent}>
            <Text style={settingStyles.settingItemTitle}>Email Notifications</Text>
          </View>
          <Switch
            value={emailNotifications}
            onValueChange={handleEmailNotificationChange}
            disabled={emailPreferenceLoading}
            trackColor={{ false: Theme.Colors.primary, true: Theme.Colors.secondary }}
            thumbColor={emailNotifications ? Theme.Colors.primary : Theme.Colors.secondary }
          />
        </View>
      </View>
    </View>
  );

  const AccountSection = () => (
    <View>
      <Text style={settingStyles.sectionTitle}>ACCOUNT</Text>
      <View style={settingStyles.settingCard}>
        <Pressable
          onPress={() =>
            navigation.navigate('WithOutBottomTabs', {
              screen: 'MyDetailsScreen',
            })
          }
          style={settingStyles.settingItemRow}
        >
          <Icons
            name="user"
            size={scale(24)}
            color={Theme.Colors.secondary}
          />
          <View style={settingStyles.settingItemContent}>
            <Text style={settingStyles.settingItemTitle}>Edit Details</Text>
          </View>
          <Icons
            name="chevron-right"
            size={scale(24)}
            color={Theme.Colors.secondary}
          />
        </Pressable>
        <View style={settingStyles.dividerHorizontal} />
        <Pressable
          onPress={() =>
            navigation.navigate('WithOutBottomTabs', {
              screen: 'ChangePasswordScreen',
            })
          }
          style={settingStyles.settingItemRow}
        >
          <Icons
            name="lock"
            size={scale(24)}
            color={Theme.Colors.secondary}
          />
          <View style={settingStyles.settingItemContent}>
            <Text style={settingStyles.settingItemTitle}>Change Password</Text>
          </View>
          <Icons
            name="chevron-right"
            size={scale(24)}
            color={Theme.Colors.secondary}
          />
        </Pressable>
        <View style={settingStyles.dividerHorizontal} />
        <TouchableOpacity style={settingStyles.settingItemRow} onPress={handleLogout}>
          <Icons
            name="log-out"
            size={scale(24)}
            color="#E74C3C"
          />
          <View style={settingStyles.settingItemContent}>
            <Text style={settingStyles.logOutText}>Log Out</Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <LinearGradient
      colors={[Theme.Colors.primary, Theme.Colors.white, Theme.Colors.primary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={settingStyles.container}
    >
      <ScrollView
        contentContainerStyle={settingStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={settingStyles.header}>SETTINGS</Text>
        <ProfileSection />
        <CompanySection />
        <NotificationsSection />
        <AccountSection />
      </ScrollView>
    </LinearGradient>
  );
};

export default SettingScreen;
