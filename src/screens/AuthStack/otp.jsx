import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Pressable,
  TextInput,
} from 'react-native';
import React, { useState, useRef } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import Theme from '../../lib/Theme.json';
import { otpStyle } from './style';
import { useNavigation } from '@react-navigation/native';
import AppIcons from '../../lib/NativeIcon';

const Otp = () => {
  const navigation = useNavigation();
  const [otpCode, setOtpCode] = useState(['', '', '', '', '', '']);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const inputRefs = useRef([]);
  const phoneNumber = '34543543';

  const handleTextChange = (text, index) => {
    const newOtp = [...otpCode];
    if (text.length > 1) {
      const pastedDigits = text.split('').slice(0, 6 - index);
      pastedDigits.forEach((digit, i) => {
        if (index + i < 6) {
          newOtp[index + i] = digit;
        }
      });
      setOtpCode(newOtp);
      const lastFilledIndex = Math.min(index + pastedDigits.length, 5);
      inputRefs.current[lastFilledIndex]?.focus();
    } else {
      newOtp[index] = text;
      setOtpCode(newOtp);
      if (text && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otpCode[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyCode = () => {
    const code = otpCode?.join('');
    if (code.length === 6) {
      navigation.navigate('Jobs');
    }
  };
  const isComplete = otpCode.join('').length === 6;

  return (
    <LinearGradient
      colors={[Theme.Colors.primary, Theme.Colors.white, Theme.Colors.primary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={otpStyle.container}
    >
      <ScrollView
        contentContainerStyle={otpStyle.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={otpStyle.header}>
          <Pressable onPress={() => navigation.goBack()}>
            <AppIcons.leftArrow
              size={25}
              color={Theme.Colors.secondary}
              disabled={true}
            />
          </Pressable>
          <Text style={otpStyle.headerLogo}>SANCTUARY</Text>
        </View>

        <Text style={otpStyle.enterCodeTitle}>ENTER CODE</Text>

        <Text style={otpStyle.descriptionText}>
          We sent a verification code to {phoneNumber}
        </Text>

        <View style={otpStyle.otpContainer}>
          {[0, 1, 2, 3, 4, 5].map(index => (
            <View
              key={index}
              style={[
                otpStyle.otpBox,
                focusedIndex === index && {
                  borderColor: Theme.Colors.secondary,
                  borderWidth: 1.5,
                },
              ]}
            >
              <TextInput
                ref={ref => (inputRefs.current[index] = ref)}
                style={otpStyle.otpBoxText}
                maxLength={1}
                keyboardType="numeric"
                value={otpCode[index]}
                caretHidden={false}
                onChangeText={text => handleTextChange(text, index)}
                onKeyPress={e => handleKeyPress(e, index)}
                onFocus={() => setFocusedIndex(index)}
                onBlur={() => setFocusedIndex(-1)}
              />
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={[
            otpStyle.verifyButton,
            isComplete && { backgroundColor: Theme.Colors.secondary },
          ]}
          onPress={handleVerifyCode}
          disabled={!isComplete}
        >
          <Text style={otpStyle.verifyButtonText}>Verify Code</Text>
        </TouchableOpacity>

        <Pressable style={otpStyle.resendContainer}>
          <Text style={otpStyle.resendText}>Resend code</Text>
        </Pressable>
      </ScrollView>
    </LinearGradient>
  );
};

export default Otp;
