import { Platform, StyleSheet } from 'react-native';
import { scale, verticalScale } from '../utils/responsive';

const startRotate = StyleSheet.create({
  starContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? scale(90) : verticalScale(80),
    right: Platform.OS === 'ios' ? scale(-5) : scale(-10),
    alignItems: 'flex-end',
    marginRight: scale(20),
  },
  starLogo: {
    width: Platform.OS === 'ios' ? scale(95) : scale(110),
    height: Platform.OS === 'ios' ? scale(95) : scale(110),
  },
});

export { startRotate };
