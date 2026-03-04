import { View, Text } from 'react-native';
import React from 'react';
import { scale, verticalScale } from '../../../utils/responsive';
import { jobDetailStyles } from './style';
import Theme from '../../../lib/Theme.json';

const LocationsSection = ({ job }) => {
  const pickup = job?.pickup ?? {};
  const dropoff = job?.dropoff ?? {};
  return (
    <View>
      <View style={jobDetailStyles.locationItem}>
        <View style={jobDetailStyles.locationNumber}>
          <Text style={jobDetailStyles.locationNumberText}>1</Text>
        </View>
        <View>
          <Text style={jobDetailStyles.locationLabel}>PICKUP</Text>
          <Text style={jobDetailStyles.locationName}>
            {pickup.address ?? '—'}
          </Text>
          {pickup.lat != null && pickup.long != null && (
            <Text style={jobDetailStyles.locationAddress}>
              Lat: {pickup.lat}, Long: {pickup.long}
            </Text>
          )}
        </View>
      </View>
      <View style={jobDetailStyles.verticalLine} />
      <View
        style={[
          jobDetailStyles.locationItem,
          { paddingTop: verticalScale(12), marginTop: verticalScale(12) },
        ]}
      >
        <View
          style={{
            ...jobDetailStyles.locationNumber,
            backgroundColor: Theme.Colors.primary,
          }}
        >
          <Text
            style={{
              ...jobDetailStyles.locationNumberText,
              color: Theme.Colors.secondary,
            }}
          >
            2
          </Text>
        </View>
        <View>
          <Text style={jobDetailStyles.locationLabel}>DROPOFF</Text>
            <Text style={jobDetailStyles.locationName}>
              {dropoff.address ?? '—'}
            </Text>
          {dropoff.lat != null && dropoff.long != null && (
            <Text style={jobDetailStyles.locationAddress}>
              Lat: {dropoff.lat}, Long: {dropoff.long}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
};

export default LocationsSection;
