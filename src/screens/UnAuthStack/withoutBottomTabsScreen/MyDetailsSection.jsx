import { View, Text, Pressable } from 'react-native';
import React from 'react';
import Icons from 'react-native-vector-icons/Feather';
import Theme from '../../../lib/Theme.json';
import { scale } from '../../../utils/responsive';
import { jobDetailStyles } from './style';
import { useNavigation } from '@react-navigation/native';

const MyDetailsSection = ({ job }) => {
  const navigation = useNavigation();

  const handleOpenDetails = () => {
    navigation.navigate('WithOutBottomTabs', {
      screen: 'MyDetailsScreen',
      params: { jobId: job?.id },
    });
  };

  return (
    <View>
      <Text style={jobDetailStyles.sectionDescription}>
        Add vehicle information, guide details, and any notes about this job.
      </Text>
      <Pressable 
        style={[jobDetailStyles.acceptButton, { marginTop: scale(12) }]}
        onPress={handleOpenDetails}
      >
        <Icons name="edit" size={scale(18)} color={Theme.Colors.white} />
        <Text style={jobDetailStyles.acceptButtonText}>Edit Details</Text>
      </Pressable>
    </View>
  );
};

export default MyDetailsSection;
