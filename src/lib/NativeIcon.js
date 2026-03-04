import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import AntDesign from 'react-native-vector-icons/AntDesign';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';

const createIcon =
  (iconComponent, iconName) =>
  ({ onPress, size, color, disabled }) =>
    (
      <TouchableOpacity
        disabled={disabled || false}
        style={styles(size || 18).wrapper}
        onPress={onPress}
      >
        {React.createElement(iconComponent, {
          name: iconName,
          color: color,
          size: size || 18,
        })}
      </TouchableOpacity>
    );

const AppIcons = {

  lockIcon: createIcon(Feather, 'lock'),
  clock: createIcon(Feather, 'clock'),
  locationDot: createIcon(FontAwesome6, 'location-dot'),
  profile: createIcon(Feather, 'user'),
  search: createIcon(Feather, 'search'),
  building: createIcon(FontAwesome6, 'building'),
  emailIcon: createIcon(Feather, 'mail'),
  phoneIcon: createIcon(FontAwesome6, 'phone'),
  
  
  
  accountSetting: createIcon(Feather, 'user'),
  menuIcon: createIcon(Feather, 'menu'),
  eyeOpen: createIcon(Feather, 'eye'),
  eyeOff: createIcon(Feather, 'eye-off'),
  userProfile: createIcon(Feather, 'user-check'),
  leftArrow: createIcon(Feather, 'arrow-left'),
  chevronLeft: createIcon(Feather, 'chevron-left'),
  messageIcon: createIcon(FontAwesome6, 'message'),
  messageChatIcon: createIcon(FontAwesome6, 'message'),
  wechat: createIcon(AntDesign, 'wechat'),
  fileText: createIcon(Feather, 'file-text'),
  locationDot: createIcon(FontAwesome6, 'location-dot'),
  security: createIcon(MaterialIcons, 'security'),
  setting: createIcon(Feather, 'settings'),
  privacyPolicy: createIcon(MaterialIcons, 'privacy-tip'),
  term: createIcon(Feather, 'file-text'),
  logout: createIcon(MaterialIcons, 'logout'),
};

export default AppIcons;

const styles = width =>
  StyleSheet.create({
    wrapper: {
      width: width + 4,
      padding: 2,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
