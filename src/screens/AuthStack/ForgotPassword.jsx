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
import { getFriendlyErrorMessage } from '../../utils/toastHelper';
import LinearGradient from 'react-native-linear-gradient';
import Theme from '../../lib/Theme.json';
import AppIcons from '../../lib/NativeIcon';
import { useNavigation } from '@react-navigation/native';
import StartRotation from '../../components/startRotation';
import { forgotFlowStyle, loginstyle } from './style';
import { forgotPasswordApi } from '../../api/authApi';

const ForgotPassword = () => {
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    const trimmed = email.trim();
    if (!trimmed) {
      Toast.show({ type: 'error', text1: 'Please enter your email address to receive the reset link.' });
      return;
    }

    setLoading(true);
    try {
      const { data } = await forgotPasswordApi(trimmed);
      if (data?.success && data?.payload?.id != null) {
        Toast.show({
          type: 'success',
          text1: 'Check your email',
          text2: data?.message || 'We’ve sent a verification code to your email.',
        });
        navigation.replace('VerifyOTP', {
          userId: data.payload.id,
          email: trimmed,
        });
      } else {
        Toast.show({
          type: 'error',
          text1: data?.message && data.message.length < 80 ? data.message : 'We couldn’t send the code. Please check your email and try again.',
        });
      }
    } catch (err) {
      Toast.show({ type: 'error', text1: getFriendlyErrorMessage(err, 'We couldn’t send the reset code. Please try again.') });
    } finally {
      setLoading(false);
    }
  };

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
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={forgotFlowStyle.backBtn}
              disabled={loading}
            >
              <AppIcons.leftArrow
                size={24}
                color={Theme.Colors.secondary}
                disabled
              />
            </TouchableOpacity>
            <Text style={forgotFlowStyle.headerLogo}>SANCTUARY</Text>
          </View>

          <StartRotation />

          <View style={forgotFlowStyle.titleSection}>
            <Text style={forgotFlowStyle.titleText}>Forgot Password</Text>
            <Text style={forgotFlowStyle.subtitleText}>
              Enter your email and we'll send you an OTP to reset your password.
            </Text>
          </View>

          <View style={forgotFlowStyle.inputWrapper}>
            <AppIcons.emailIcon
              size={20}
              color={Theme.Colors.secondary}
              disabled
            />
            <TextInput
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              placeholderTextColor="#999"
              style={forgotFlowStyle.input}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!loading}
            />
          </View>

          <TouchableOpacity
            style={loginstyle.signInButton}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={Theme.Colors.white} />
            ) : (
              <Text style={forgotFlowStyle.submitButtonText}>Send OTP</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

export default ForgotPassword;
