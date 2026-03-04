import { View, Text } from 'react-native';
import React from 'react';
import Icons from 'react-native-vector-icons/Feather';
import Theme from '../../../lib/Theme.json';
import { scale, verticalScale } from '../../../utils/responsive';
import { jobDetailStyles } from './style';

const BriefingSection = ({ job }) => {
  const desc = job?.desc ?? '';
  return (
    <View style={{ marginTop: 14 }}>
      {desc ? (
        <Text style={jobDetailStyles.sectionDescription}>{desc}</Text>
      ) : (
        <Text style={jobDetailStyles.sectionDescription}>No briefing provided.</Text>
      )}
      {job?.number_bags != null && (
        <Text style={[jobDetailStyles.sectionDescription, { marginTop: verticalScale(12) }]}>
          Number of bags: {job.number_bags}
        </Text>
      )}
    </View>
  );
};

export default BriefingSection;
