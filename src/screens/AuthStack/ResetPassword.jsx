import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import React, { useState } from 'react';
import Toast from 'react-native-toast-message';
import LinearGradient from 'react-native-linear-gradient';
import Theme from '../../lib/Theme.json';
import AppIcons from '../../lib/NativeIcon';
import Icons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation, useRoute } from '@react-navigation/native';
import StartRotation from '../../components/startRotation';
import { forgotFlowStyle, loginstyle } from './style';
import { resetPasswordApi } from '../../api/authApi';

const ResetPassword = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { userId, resetToken } = route.params || {};
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!userId || !resetToken) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Session expired. Please start again.',
      });
      navigation.replace('Login');
      return;
    }
    if (!password) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Please enter your new password',
      });
      return;
    }
    if (password.length < 8) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Password must be at least 8 characters',
      });
      return;
    }
    if (password !== confirmPassword) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Passwords do not match',
      });
      return;
    }

    setLoading(true);
    try {
      const { data } = await resetPasswordApi(userId, resetToken, password);
      if (data?.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Password reset successfully. Please sign in.',
        });
        navigation.replace('Login');
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: data?.message || 'Failed to reset password',
        });
      }
    } catch (err) {
      const msg =
        err?.response?.data?.message ??
        err?.message ??
        'Something went wrong. Please try again.';
      Toast.show({ type: 'error', text1: 'Error', text2: msg });
    } finally {
      setLoading(false);
    }
  };

  if (!userId || !resetToken) return null;

  return (
    <LinearGradient
      colors={[Theme.Colors.primary, Theme.Colors.white, Theme.Colors.primary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={forgotFlowStyle.container}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={forgotFlowStyle.scrollContent}>
          <View style={forgotFlowStyle.header}>
            <Pressable
              onPress={() => navigation.goBack()}
              style={forgotFlowStyle.backBtn}
              disabled={loading}
            >
              <AppIcons.leftArrow
                size={24}
                color={Theme.Colors.secondary}
                disabled
              />
            </Pressable>
            <Text style={forgotFlowStyle.headerLogo}>SANCTUARY</Text>
          </View>

          <StartRotation />

          <View style={forgotFlowStyle.titleSection}>
            <Text style={forgotFlowStyle.titleText}>Reset Password</Text>
            <Text style={forgotFlowStyle.subtitleText}>
              Enter your new password and confirm it.
            </Text>
          </View>

          <View style={forgotFlowStyle.inputWrapper}>
            <AppIcons.lockIcon
              size={20}
              color={Theme.Colors.secondary}
              disabled
            />
            <TextInput
              placeholder="New password"
              value={password}
              onChangeText={setPassword}
              placeholderTextColor="#999"
              style={forgotFlowStyle.input}
              secureTextEntry={!showPassword}
              editable={!loading}
            />
            <Pressable
              onPress={() => setShowPassword(!showPassword)}
              style={loginstyle.eyeIcon}
            >
              <Icons
                name={showPassword ? 'eye' : 'eye-off'}
                size={20}
                color={Theme.Colors.secondary}
              />
            </Pressable>
          </View>

          <View style={[forgotFlowStyle.inputWrapper, { marginTop: 0 }]}>
            <AppIcons.lockIcon
              size={20}
              color={Theme.Colors.secondary}
              disabled
            />
            <TextInput
              placeholder="Confirm password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholderTextColor="#999"
              style={forgotFlowStyle.input}
              secureTextEntry={!showConfirm}
              editable={!loading}
            />
            <Pressable
              onPress={() => setShowConfirm(!showConfirm)}
              style={loginstyle.eyeIcon}
            >
              <Icons
                name={showConfirm ? 'eye' : 'eye-off'}
                size={20}
                color={Theme.Colors.secondary}
              />
            </Pressable>
          </View>

          <TouchableOpacity
            style={loginstyle.signInButton}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={Theme.Colors.white} />
            ) : (
              <Text style={forgotFlowStyle.submitButtonText}>
                Reset Password
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

export default ResetPassword;
