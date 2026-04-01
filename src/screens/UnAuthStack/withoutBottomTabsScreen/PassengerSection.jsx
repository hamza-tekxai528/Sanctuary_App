import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import React, { useState, useCallback } from 'react';
import Icons from 'react-native-vector-icons/Feather';
import Theme from '../../../lib/Theme.json';
import { scale, verticalScale } from '../../../utils/responsive';
import { jobDetailStyles } from './style';
import Toast from 'react-native-toast-message';
import { getFriendlyErrorMessage } from '../../../utils/toastHelper';
import { updateJobApi } from '../../../api/jobsApi';

const PassengerSection = ({ job, onJobUpdated }) => {
  const rawList = job?.job_passengers ?? [];
  const jobBags = job?.number_bags ?? 0;
  const passengers = rawList.map(jp => ({
    id: jp.id ?? jp.passenger_id,
    name: jp.passenger?.name ?? '—',
    age: jp.passenger?.age ?? '—',
    contact: jp.passenger?.contact_number ?? '—',
    bags: jobBags,
  }));

  const [bagsModalVisible, setBagsModalVisible] = useState(false);
  const [bagsInput, setBagsInput] = useState(String(jobBags || 0));
  const [savingBags, setSavingBags] = useState(false);

  const openBagsModal = useCallback(() => {
    setBagsInput(String(job?.number_bags ?? 0));
    setBagsModalVisible(true);
  }, [job?.number_bags]);

  const saveBags = useCallback(async () => {
    const num = parseInt(bagsInput, 10);
    if (isNaN(num) || num < 0) {
      Toast.show({ type: 'error', text1: 'Please enter a valid number of bags (0 or more).' });
      return;
    }
    const jobId = job?.id;
    if (!jobId) return;
    setSavingBags(true);
    try {
      await updateJobApi(jobId, num);
      setBagsModalVisible(false);
      onJobUpdated?.();
      Toast.show({ type: 'success', text1: 'Number of bags updated' });
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: getFriendlyErrorMessage(err, 'We couldn’t update the number of bags. Please try again.'),
      });
    } finally {
      setSavingBags(false);
    }
  }, [bagsInput, job?.id, onJobUpdated]);

  const PassengerCard = ({ passenger, showEditBags }) => (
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

      <View style={jobDetailStyles.passengerDetailsContainer}>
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
          {showEditBags && (
            <TouchableOpacity
              onPress={openBagsModal}
              style={{
                padding: scale(8),
                flexDirection: 'row',
                alignItems: 'center',
                gap: scale(3),
                backgroundColor: Theme.Colors.primary,
                borderRadius: scale(8),
                paddingHorizontal: scale(8),
                paddingVertical: scale(4),
               marginTop:10
              }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text>Edit</Text>

              <Icons
                name="edit-2"
                size={scale(10)}
                color={Theme.Colors.secondary}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <View style={{ marginTop: verticalScale(8) }}>
      {passengers.length === 0 ? (
        <View>
          <Text style={jobDetailStyles.sectionDescription}>No passengers.</Text>
          <View
            style={[
              jobDetailStyles.passengerDetailRow,
              { marginTop: verticalScale(12) },
            ]}
          >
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
                {jobBags} {jobBags === 1 ? 'bag' : 'bags'}
              </Text>
            </View>
            <TouchableOpacity
              onPress={openBagsModal}
              style={{ padding: scale(8) }}
            >
              <Icons
                name="edit-2"
                size={scale(18)}
                color={Theme.Colors.secondary}
              />
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        passengers.map((passenger, index) => (
          <PassengerCard
            key={passenger.id}
            passenger={passenger}
            showEditBags={index === 0}
          />
        ))
      )}

      <Modal
        visible={bagsModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => !savingBags && setBagsModalVisible(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'center',
            alignItems: 'center',
            padding: scale(24),
          }}
          onPress={() => !savingBags && setBagsModalVisible(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={e => e.stopPropagation()}
            style={{
              backgroundColor: Theme.Colors.white,
              borderRadius: scale(12),
              padding: scale(24),
              width: '100%',
              maxWidth: scale(320),
            }}
          >
            <Text
              style={[
                jobDetailStyles.passengerName,
                { marginBottom: scale(12) },
              ]}
            >
              Edit Number of Bags
            </Text>
            <TextInput
              value={bagsInput}
              onChangeText={setBagsInput}
              keyboardType="number-pad"
              placeholder="0"
              style={{
                borderWidth: 1,
                borderColor: '#e0e0e0',
                borderRadius: scale(8),
                paddingHorizontal: scale(12),
                paddingVertical: scale(12),
                fontSize: scale(16),
                color: Theme.Colors.secondary,
                marginBottom: scale(16),
              }}
            />
            <TouchableOpacity
              onPress={saveBags}
              disabled={savingBags}
              style={{
                backgroundColor: Theme.Colors.secondary,
                borderRadius: scale(8),
                paddingVertical: scale(12),
                alignItems: 'center',
              }}
            >
              {savingBags ? (
                <ActivityIndicator size="small" color={Theme.Colors.white} />
              ) : (
                <Text
                  style={{
                    color: Theme.Colors.white,
                    fontSize: scale(16),
                    fontWeight: '600',
                  }}
                >
                  Save Changes
                </Text>
              )}
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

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
