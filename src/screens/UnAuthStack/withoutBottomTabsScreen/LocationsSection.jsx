import { View, Text, Pressable, Linking, Alert, Platform } from 'react-native';
import React from 'react';
import Icons from 'react-native-vector-icons/Feather';
import { scale, verticalScale } from '../../../utils/responsive';
import { jobDetailStyles } from './style';
import Theme from '../../../lib/Theme.json';

const LocationsSection = ({ job }) => {
  const pickup = job?.pickup ?? {};
  const dropoff = job?.dropoff ?? {};

  const openGoogleMaps = async () => {
    try {
      if (
        pickup.lat == null ||
        pickup.long == null ||
        dropoff.lat == null ||
        dropoff.long == null
      ) {
        Alert.alert(
          'Error',
          'Pickup or dropoff location coordinates are not available.',
        );
        return;
      }

      const pickupCoords = `${pickup.lat},${pickup.long}`;
      const dropoffCoords = `${dropoff.lat},${dropoff.long}`;
      const pickupName = pickup.address
        ? encodeURIComponent(pickup.address.trim())
        : encodeURIComponent(`Pickup ${pickupCoords}`);
      const dropoffName = dropoff.address
        ? encodeURIComponent(dropoff.address.trim())
        : encodeURIComponent(`Dropoff ${dropoffCoords}`);

      if (Platform.OS === 'ios') {
        const mapsAppUrl = `comgooglemaps://?saddr=${pickupCoords}&daddr=${dropoffCoords}`;
        try {
          const canOpenApp = await Linking.canOpenURL(mapsAppUrl);
          if (canOpenApp) {
            await Linking.openURL(mapsAppUrl);
            return;
          }
        } catch (error) {
          console.log('Google Maps app not available, using web version');
        }
        const webUrl = `https://www.google.com/maps/dir/${pickupName}/${dropoffName}/@${pickupCoords},15z?hl=en`;
        try {
          await Linking.openURL(webUrl);
        } catch (error) {
          const simpleUrl = `https://www.google.com/maps/search/${dropoffCoords}`;
          await Linking.openURL(simpleUrl);
        }
      } else {
        const mapsUrl = `google.navigation:q=${dropoffCoords}&origin=${pickupCoords}`;
        try {
          const canOpenMaps = await Linking.canOpenURL(mapsUrl);
          if (canOpenMaps) {
            await Linking.openURL(mapsUrl);
            return;
          }
        } catch (error) {
          console.log('Google Navigation not available');
        }
        const webUrl = `https://www.google.com/maps/dir/${pickupName}/${dropoffName}/@${pickupCoords},15z?hl=en`;
        try {
          await Linking.openURL(webUrl);
        } catch (error) {
          const simpleUrl = `https://www.google.com/maps/search/${dropoffCoords}`;
          await Linking.openURL(simpleUrl);
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Unable to open directions. Please try again.');
      console.error('Error opening Google Maps:', error);
    }
  };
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

      {/* Google Maps Direction Button */}
      <Pressable
        style={jobDetailStyles.openMapsButton}
        onPress={openGoogleMaps}
      >
        <Icons name="map" size={scale(18)} color={Theme.Colors.white} />
        <Text style={jobDetailStyles.openMapsButtonText}>View Directions</Text>
      </Pressable>
    </View>
  );
};

export default LocationsSection;
