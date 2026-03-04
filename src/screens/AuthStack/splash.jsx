import { Text, Animated, Easing } from 'react-native';
import { useEffect, useRef, useState } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { splashStles } from './style';
import Theme from '../../lib/Theme.json';
import StartRotation from '../../components/startRotation';
import { useUserStore } from '../../store/userStore';

const Splash = ({ navigation }) => {
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoTranslateY = useRef(new Animated.Value(200)).current;
  const gradientRotation = useRef(new Animated.Value(0)).current;
  const hydrated = useUserStore((s) => s.hydrated);
  const isLoggedIn = useUserStore((s) => s.isLoggedIn);
  const hasSeenJobsScreen = useUserStore((s) => s.hasSeenJobsScreen);
  const [animationDone, setAnimationDone] = useState(false);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 2000,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(logoTranslateY, {
        toValue: 0,
        duration: 2000,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {
      setTimeout(() => setAnimationDone(true), 300);
    });

    const rotationLoop = Animated.loop(
      Animated.timing(gradientRotation, {
        toValue: 360,
        duration: 8000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    rotationLoop.start();
    return () => rotationLoop.stop();
  }, []);

  useEffect(() => {
    if (!animationDone) return;
    if (hydrated) {
      if (!isLoggedIn) {
        navigation.replace('Login');
      } else if (hasSeenJobsScreen) {
        navigation.replace('Dashboard');
      } else {
        navigation.replace('Jobs');
      }
      return;
    }
    const fallback = setTimeout(() => {
      const state = useUserStore.getState();
      if (!state.isLoggedIn) {
        navigation.replace('Login');
      } else if (state.hasSeenJobsScreen) {
        navigation.replace('Dashboard');
      } else {
        navigation.replace('Jobs');
      }
    }, 1500);
    return () => clearTimeout(fallback);
  }, [hydrated, animationDone, isLoggedIn, hasSeenJobsScreen, navigation]);

  return (
    <LinearGradient
      colors={[Theme.Colors.primary, Theme.Colors.white, Theme.Colors.primary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={splashStles.container}
    >
      <StartRotation />
      <Animated.View
        style={[
          splashStles.logoContainer,
          {
            opacity: logoOpacity,
            transform: [{ translateY: logoTranslateY }],
          },
        ]}
      >
        <Text style={splashStles.logoText} allowFontScaling={false}>
          SANCTUARY
        </Text>
      </Animated.View>
    </LinearGradient>
  );
};

export default Splash;
