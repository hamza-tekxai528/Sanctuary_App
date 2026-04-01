import { View, Text, Pressable } from 'react-native';
import React from 'react';
import Icons from 'react-native-vector-icons/Feather';
import Theme from '../../../lib/Theme.json';
import { scale } from '../../../utils/responsive';
import { jobDetailStyles } from './style';
import { useNavigation } from '@react-navigation/native';

const JobChatSection = ({ job }) => {
  const navigation = useNavigation();
  const handleOpenChat = () => {
    navigation.navigate('WithOutBottomTabs', { screen: 'ChatScreen' });
  };

  return (
    <View>
      <Text style={jobDetailStyles.sectionDescription}>
        You have 2 messages from the dispatcher and guest communications.
      </Text>
      <Pressable
        style={[jobDetailStyles.acceptButton, { marginTop: scale(12) }]}
        onPress={handleOpenChat}
      >
        <Icons
          name="message-circle"
          size={scale(18)}
          color={Theme.Colors.white}
        />
        <Text style={jobDetailStyles.acceptButtonText}>Open Chat</Text>
      </Pressable>
    </View>
  );
};

export default JobChatSection;
