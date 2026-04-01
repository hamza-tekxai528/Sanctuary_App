import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Pressable,
  ScrollView,
} from 'react-native';
import React, { useState, useRef, useEffect } from 'react';
import Toast from 'react-native-toast-message';
import { getFriendlyErrorMessage } from '../../utils/toastHelper';
import LinearGradient from 'react-native-linear-gradient';
import Theme from '../../lib/Theme.json';
import AppIcons from '../../lib/NativeIcon';
import { useNavigation, useRoute } from '@react-navigation/native';
import StartRotation from '../../components/startRotation';
import { forgotFlowStyle, loginstyle } from './style';
import { verifyOtpApi, resendOtpApi } from '../../api/authApi';

const OTP_LENGTH = 4;
const TIMER_SECONDS = 3 * 60; // 3 minutes 

const VerifyOTP = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { userId, email } = route.params || {};
  const [otp, setOtp] = useState(['', '', '', '']);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(TIMER_SECONDS);
  const inputRefs = useRef([]);
  const timerRef = useRef(null);

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setSecondsLeft(TIMER_SECONDS);
    timerRef.current = setInterval(() => {
      setSecondsLeft(s => {
        if (s <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    if (!userId) {
      navigation.replace('Login');
      return;
    }
    startTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [userId, navigation]);

  const otpString = otp.join('');
  const isComplete = otpString.length === OTP_LENGTH;
  const canResend = secondsLeft === 0 && !resendLoading;

  const handleTextChange = (text, index) => {
    const digit = text.replace(/[^0-9]/g, '').slice(-1);
    const newOtp = [...otp];
    if (text.length > 1) {
      const pasted = text.replace(/\D/g, '').slice(0, OTP_LENGTH - index);
      pasted.split('').forEach((d, i) => {
        if (index + i < OTP_LENGTH) newOtp[index + i] = d;
      });
      setOtp(newOtp);
      const next = Math.min(index + pasted.length, OTP_LENGTH - 1);
      inputRefs.current[next]?.focus();
      return;
    }
    newOtp[index] = digit;
    setOtp(newOtp);
    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    if (!isComplete) return;
    setLoading(true);
    try {
      const { data } = await verifyOtpApi(userId, otpString);
      if (data?.success && data?.payload?.resetToken) {
        Toast.show({
          type: 'success',
          text1: 'Code verified',
          text2: data?.message || 'You can now set a new password.',
        });
        navigation.replace('ResetPassword', {
          userId,
          resetToken: data.payload.resetToken,
        });
      } else {
        Toast.show({
          type: 'error',
          text1: data?.message && data.message.length < 80 ? data.message : 'The code you entered is incorrect. Please try again.',
        });
      }
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: getFriendlyErrorMessage(err, 'The code you entered is incorrect. Please try again.'),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    setResendLoading(true);
    try {
      await resendOtpApi(userId);
      startTimer();
      Toast.show({
        type: 'success',
        text1: 'Code sent again',
        text2: 'Check your email for the new verification code.',
      });
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: getFriendlyErrorMessage(err, 'We couldn’t send a new code. Please try again.'),
      });
    } finally {
      setResendLoading(false);
    }
  };

  const formatTime = s => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  if (!userId) return null;

  return (
    <LinearGradient
      colors={[Theme.Colors.primary, Theme.Colors.white, Theme.Colors.primary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={forgotFlowStyle.container}
    >
      <ScrollView
        contentContainerStyle={forgotFlowStyle.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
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
          <Text style={forgotFlowStyle.titleText}>Verify OTP</Text>
          <Text style={forgotFlowStyle.subtitleText}>
            We sent a 4-digit code to {email || 'your email'}. Enter it below.
          </Text>
        </View>

        <View style={forgotFlowStyle.otpContainer}>
          {[0, 1, 2, 3].map(i => (
            <View
              key={i}
              style={[
                forgotFlowStyle.otpBox,
                focusedIndex === i && forgotFlowStyle.otpBoxFocused,
              ]}
            >
              <TextInput
                ref={r => (inputRefs.current[i] = r)}
                style={forgotFlowStyle.otpBoxText}
                maxLength={1}
                keyboardType="number-pad"
                value={otp[i]}
                onChangeText={t => handleTextChange(t, i)}
                onKeyPress={e => handleKeyPress(e, i)}
                onFocus={() => setFocusedIndex(i)}
                onBlur={() => setFocusedIndex(-1)}
                editable={!loading}
                selectTextOnFocus
              />
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={[loginstyle.signInButton, !isComplete && { opacity: 0.6 }]}
          onPress={handleVerify}
          disabled={!isComplete || loading}
        >
          {loading ? (
            <ActivityIndicator color={Theme.Colors.white} />
          ) : (
            <Text style={forgotFlowStyle.submitButtonText}>Verify</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            forgotFlowStyle.resendContainer,
            !canResend && forgotFlowStyle.resendDisabled,
          ]}
          onPress={handleResend}
          disabled={!canResend}
        >
          <Text style={forgotFlowStyle.resendText}>
            {resendLoading
              ? 'Sending...'
              : canResend
              ? 'Resend OTP'
              : `Resend OTP in ${formatTime(secondsLeft)}`}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
};

export default VerifyOTP;
