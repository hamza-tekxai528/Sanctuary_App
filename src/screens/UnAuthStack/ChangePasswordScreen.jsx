import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import React, { useState } from 'react';
import Toast from 'react-native-toast-message';
import { getFriendlyErrorMessage } from '../../utils/toastHelper';
import LinearGradient from 'react-native-linear-gradient';
import Theme from '../../lib/Theme.json';
import { changePasswordStyles } from './style';
import { scale } from '../../utils/responsive';
import Icons from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { changePasswordApi } from '../../api/authApi';

const PasswordInputField = ({
  placeholder,
  value,
  onChangeText,
  showPassword,
  onTogglePassword,
  editable = true,
}) => (
  <View style={changePasswordStyles.inputContainer}>
    <TextInput
      style={changePasswordStyles.input}
      placeholder={placeholder}
      placeholderTextColor="#999999"
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={!showPassword}
      editable={editable}
    />
    <Pressable
      onPress={onTogglePassword}
      style={changePasswordStyles.eyeIcon}
    >
      <Icons
        name={showPassword ? 'eye' : 'eye-off'}
        size={scale(20)}
        color={Theme.Colors.secondary}
      />
    </Pressable>
  </View>
);

const ChangePasswordScreen = () => {
  const navigation = useNavigation();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleUpdatePassword = async () => {
    if (!currentPassword.trim()) {
      Toast.show({ type: 'error', text1: 'Please enter your current password.' });
      return;
    }
    if (!newPassword.trim()) {
      Toast.show({ type: 'error', text1: 'Please enter a new password.' });
      return;
    }
    if (newPassword.length < 8) {
      Toast.show({ type: 'error', text1: 'New password must be at least 8 characters long.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      Toast.show({ type: 'error', text1: 'New password and confirm password do not match. Please enter the same password in both fields.' });
      return;
    }

    setLoading(true);
    try {
      const { data } = await changePasswordApi(currentPassword, newPassword);
      if (data?.success) {
        Toast.show({
          type: 'success',
          text1: 'Password updated',
          text2: data?.message ?? 'You can now use your new password to sign in.',
        });
        navigation.goBack();
      } else {
        Toast.show({
          type: 'error',
          text1: data?.message && data.message.length < 80 ? data.message : 'We couldn’t update your password. Please try again.',
        });
      }
    } catch (err) {
      Toast.show({ type: 'error', text1: getFriendlyErrorMessage(err, 'We couldn’t update your password. Please try again.') });
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={[Theme.Colors.primary, Theme.Colors.white, Theme.Colors.primary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={changePasswordStyles.container}
    >
      <View style={changePasswordStyles.header}>
        <Pressable onPress={() => navigation.goBack()}>
          <Icons
            name="chevron-left"
            size={scale(28)}
            color={Theme.Colors.secondary}
          />
        </Pressable>
        <Text style={changePasswordStyles.headerTitle}>CHANGE PASSWORD</Text>
        <View style={{ width: scale(28) }} />
      </View>

      <ScrollView
        contentContainerStyle={changePasswordStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <PasswordInputField
          placeholder="Current Password"
          value={currentPassword}
          onChangeText={setCurrentPassword}
          showPassword={showCurrentPassword}
          onTogglePassword={() => setShowCurrentPassword(!showCurrentPassword)}
          editable={!loading}
        />

        <PasswordInputField
          placeholder="New Password"
          value={newPassword}
          onChangeText={setNewPassword}
          showPassword={showNewPassword}
          onTogglePassword={() => setShowNewPassword(!showNewPassword)}
          editable={!loading}
        />

        <PasswordInputField
          placeholder="Confirm New Password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          showPassword={showConfirmPassword}
          onTogglePassword={() => setShowConfirmPassword(!showConfirmPassword)}
          editable={!loading}
        />

        <Pressable
          style={changePasswordStyles.updateButton}
          onPress={handleUpdatePassword}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={Theme.Colors.white} />
          ) : (
            <Text style={changePasswordStyles.updateButtonText}>
              Update Password
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </LinearGradient>
  );
};

export default ChangePasswordScreen;
