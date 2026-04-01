import { StyleSheet } from 'react-native';
import { scale, verticalScale } from '../utils/responsive';
import Theme from '../lib/Theme.json';

const navigationStyles = StyleSheet.create({
  tabBarStyle: {
    backgroundColor: Theme.Colors.black,
    height: verticalScale(60),
    paddingBottom: verticalScale(15),
    paddingTop: verticalScale(12),
    borderRadius: Theme.borders.fullRadius,
    position: 'absolute',
    bottom: verticalScale(20),
    marginHorizontal: scale(50),
    paddingHorizontal: scale(12),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  tabBarBadgeStyle: {
    backgroundColor: Theme.Colors.white,
    color: Theme.Colors.secondary,
  },
});

export default navigationStyles;
