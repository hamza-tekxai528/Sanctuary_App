import { View, Text } from 'react-native';
import React from 'react';
import Icons from 'react-native-vector-icons/Feather';
import Theme from '../../../lib/Theme.json';
import { scale, verticalScale } from '../../../utils/responsive';
import { jobDetailStyles } from './style';

const PassengerSection = ({ job }) => {
  const rawList = job?.job_passengers ?? [];
  const jobBags = job?.number_bags ?? 0;
  const passengers = rawList.map((jp) => ({
    id: jp.id ?? jp.passenger_id,
    name: jp.passenger?.name ?? '—',
    age: jp.passenger?.age ?? '—',
    contact: jp.passenger?.contact_number ?? '—',
    bags: jobBags,
  }));
  

  const PassengerCard = ({ passenger }) => (
    <View style={jobDetailStyles.passengerCard}>
      <View style={jobDetailStyles.passengerHeader}>
        <View style={jobDetailStyles.passengerAvatar}>
          <Icons name="user" size={scale(24)} color={Theme.Colors.white} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={jobDetailStyles.passengerName}>{passenger.name}</Text>
          <Text style={jobDetailStyles.passengerAge}>
            Age: {passenger.age} years
          </Text>
        </View>
      </View>

      {/* Contact and Bags Info */}
      <View style={jobDetailStyles.passengerDetailsContainer}>
        {/* Contact */}
        <View style={jobDetailStyles.passengerDetailRow}>
          <View style={jobDetailStyles.passengerDetailIcon}>
            <Icons
              name="phone"
              size={scale(16)}
              color={Theme.Colors.secondary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={jobDetailStyles.passengerDetailLabel}>
              Contact Number
            </Text>
            <Text style={jobDetailStyles.passengerDetailValue}>
              {passenger.contact}
            </Text>
          </View>
        </View>

        {/* Bags */}
        <View style={jobDetailStyles.passengerDetailRow}>
          <View style={jobDetailStyles.passengerDetailIcon}>
            <Icons
              name="briefcase"
              size={scale(16)}
              color={Theme.Colors.secondary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={jobDetailStyles.passengerDetailLabel}>
              Number of Bags
            </Text>
            <Text style={jobDetailStyles.passengerDetailValue}>
              {passenger.bags} {passenger.bags === 1 ? 'bag' : 'bags'}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <View style={{ marginTop: verticalScale(8) }}>
      {passengers.length === 0 ? (
        <Text style={jobDetailStyles.sectionDescription}>No passengers.</Text>
      ) : (
        passengers.map(passenger => (
          <PassengerCard key={passenger.id} passenger={passenger} />
        ))
      )}

      <View style={jobDetailStyles.passengerInfoBox}>
        <Text style={{ fontSize: scale(16) }}>ℹ️</Text>
        <View style={{ flex: 1, marginLeft: scale(12) }}>
          <Text style={jobDetailStyles.passengerInfoTitle}>
            Passenger Information
          </Text>
          <Text style={jobDetailStyles.passengerInfoText}>
            Please ensure all passengers are comfortable and their luggage is
            securely loaded.
          </Text>
        </View>
      </View>
    </View>
  );
};

export default PassengerSection;
