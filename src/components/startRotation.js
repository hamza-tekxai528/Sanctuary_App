import { Animated, Easing, Image } from 'react-native';
import React, { useEffect, useRef } from 'react';
import { startRotate } from './style';
import start from '../assets/image/start.png';

const StartRotation = () => {
  const starRotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const rotationLoop = Animated.loop(
      Animated.timing(starRotation, {
        toValue: 360,
        duration: 6000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    rotationLoop.start();

    return () => rotationLoop.stop();
  }, []);

  return (
    <Animated.View
      style={[
        startRotate.starContainer,
        {
          transform: [
            {
              rotate: starRotation.interpolate({
                inputRange: [0, 360],
                outputRange: ['0deg', '360deg'],
              }),
            },
          ],
        },
      ]}
    >
      <Image source={start} style={startRotate.starLogo} />
    </Animated.View>
  );
};

export default StartRotation;
