import {
  View,
  Text,
  TextInput,
  Pressable,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import React, { useState } from 'react';
import Toast from 'react-native-toast-message';
import { getFriendlyErrorMessage } from '../../utils/toastHelper';
import { loginstyle } from './style';
import LinearGradient from 'react-native-linear-gradient';
import Theme from '../../lib/Theme.json';
import AppIcons from '../../lib/NativeIcon';
import Icons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import StartRotation from '../../components/startRotation';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useUserStore } from '../../store/userStore';
import { loginApi } from '../../api/authApi';

const Login = () => {
  const navigation = useNavigation();
  const [emailValue, setEmailValue] = useState('');
  const [passwordValue, setPasswordValue] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const setUser = useUserStore(s => s.setUser);

  const handleLogin = async () => {
    const email = emailValue.trim();
    const password = passwordValue;

    if (!email) {
      Toast.show({ type: 'error', text1: 'Please enter your email address.' });
      return;
    }
    if (!password) {
      Toast.show({ type: 'error', text1: 'Please enter your password.' });
      return;
    }

    setLoading(true);
    try {
      const { data } = await loginApi(email, password, 'mobile');
      if (data?.success && data?.payload) {
        const { accessToken, user } = data.payload;
        setUser(user, accessToken);
        await AsyncStorage.setItem('accessToken', accessToken);
        Toast.show({
          type: 'success',
          text1: 'Welcome back!',
          text2: data?.message || 'You’re signed in.',
        });
        navigation.replace('Jobs');
      } else {
        Toast.show({
          type: 'error',
          text1:
            data?.message && data.message.length < 80
              ? data.message
              : 'Invalid email or password. Please try again.',
        });
      }
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: getFriendlyErrorMessage(
          err,
          'Unable to sign in. Please check your connection and try again.',
        ),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={[Theme.Colors.primary, Theme.Colors.white, Theme.Colors.primary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={loginstyle.container}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <View style={loginstyle.scrollContent}>
          <View style={loginstyle.logoSection}>
            <Text style={loginstyle.logoText}>SANCTUARY</Text>
          </View>

          <StartRotation />

          <View style={loginstyle.titleSection}>
            <Text style={loginstyle.titleText}>SIGN IN</Text>
          </View>

          <View style={loginstyle.formContainer}>
            <View style={loginstyle.inputWrapper}>
              <AppIcons.emailIcon
                size={20}
                color={Theme.Colors.secondary}
                disabled={true}
              />
              <TextInput
                placeholder="Email"
                value={emailValue}
                onChangeText={setEmailValue}
                placeholderTextColor="#999"
                style={loginstyle.input}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!loading}
              />
            </View>

            <View style={loginstyle.inputWrapper}>
              <AppIcons.lockIcon
                size={20}
                color={Theme.Colors.secondary}
                disabled={true}
              />
              <TextInput
                placeholder="Password"
                value={passwordValue}
                onChangeText={setPasswordValue}
                placeholderTextColor="#999"
                secureTextEntry={!showPassword}
                style={loginstyle.input}
                editable={!loading}
              />
              <Pressable
                onPress={() => setShowPassword(!showPassword)}
                style={loginstyle.eyeIcon}
              >
                <Icons
                  name={showPassword ? 'eye' : 'eye-off'}
                  type="MaterialCommunityIcons"
                  size={20}
                  color={Theme.Colors.secondary}
                />
              </Pressable>
            </View>

            <TouchableOpacity
              style={loginstyle.forgotContainer}
              onPress={() => navigation.navigate('ForgotPassword')}
              disabled={loading}
            >
              <Text style={loginstyle.forgotText}>Forgot password?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={loginstyle.signInButton}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={Theme.Colors.white} />
              ) : (
                <Text style={loginstyle.signInButtonText}>Sign In</Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={loginstyle.termsContainer}>
            <Text style={loginstyle.termsText}>
              By signing in, you agree to our{' '}
              <Text style={loginstyle.termsLink}>Terms of Service</Text> and{' '}
              <Text style={loginstyle.termsLink}>Privacy Policy</Text>
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

export default Login;
