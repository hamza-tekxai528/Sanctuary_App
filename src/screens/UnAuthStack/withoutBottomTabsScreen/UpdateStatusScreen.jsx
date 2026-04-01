import {
  View,
  Text,
  ScrollView,
  Pressable,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import React, { useState, useEffect } from 'react';
import Icons from 'react-native-vector-icons/Feather';
import { useUserStore } from '../../../store/userStore';
import Toast from 'react-native-toast-message';
import { getFriendlyErrorMessage } from '../../../utils/toastHelper';
import Theme from '../../../lib/Theme.json';
import { scale} from '../../../utils/responsive';
import { useNavigation, useRoute } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { UpdateStatusStyles } from './style';
import { updateJobStatusApi } from '../../../api/jobsApi';
import { STEP_INDEX_TO_STATUS } from '../../../lib/jobStatus';
import { reverseGeocode } from '../../../lib/mapboxConfig';

const DEFAULT_STEPS = [
  {
    title: 'Confirmed',
    time: null,
    location: 'Barcelona Airport',
    completed: false,
  },
  {
    title: 'Arrived at Meeting Point',
    time: null,
    location: 'Terminal 1, Arrivals Hall',
    completed: false,
  },
  {
    title: 'Tour Started',
    time: null,
    location: 'Gothic Quarter, Barcelona',
    completed: false,
  },
  {
    title: 'Tour Finished',
    time: null,
    location: 'Park Güell, Barcelona',
    completed: false,
  },
  {
    title: 'Completed',
    time: null,
    location: 'Hotel Four Seasons, Barcelona',
    completed: false,
  },
];

const formatDateTime = () => {
  const d = new Date();
  return d.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const UpdateStatusScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const jobId = route.params?.jobId;
  const jobTitle = route.params?.jobTitle ?? 'Job';
  const jobStatusSteps = useUserStore(s => s.jobStatusSteps);
  const setJobStatusSteps = useUserStore(s => s.setJobStatusSteps);
  const setRefreshHomeJobsTrigger = useUserStore(
    s => s.setRefreshHomeJobsTrigger,
  );

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedStepIndex, setSelectedStepIndex] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [pickingLocationForIndex, setPickingLocationForIndex] = useState(null);
  const [steps, setSteps] = useState(DEFAULT_STEPS);
  const [stepLocations, setStepLocations] = useState({});
  const currentStepIndex = steps.findIndex(step => !step.completed);

  useEffect(() => {
    if (jobId == null) return;
    const saved = jobStatusSteps[String(jobId)];
    if (saved?.steps?.length) {
      setSteps(saved.steps);
      if (saved.stepLocations && typeof saved.stepLocations === 'object') {
        setStepLocations(saved.stepLocations);
      }
    }
  }, [jobId, jobStatusSteps]);

  const handlePickCurrentLocation = async index => {
    setPickingLocationForIndex(index);
    let Geolocation;
    try {
      Geolocation = require('@react-native-community/geolocation').default;
    } catch (e) {
      setPickingLocationForIndex(null);
      Toast.show({
        type: 'error',
        text1: 'Location is unavailable. Rebuild the app in Xcode (Product → Clean, then run) for location support.',
      });
      return;
    }
    try {
      Geolocation.getCurrentPosition(
        async position => {
          const lat = position.coords.latitude;
          const long = position.coords.longitude;
          try {
            const address = await reverseGeocode(lat, long);
            setStepLocations(prev => ({
              ...prev,
              [index]: { lat, long, address },
            }));
            setSteps(prev => {
              const next = [...prev];
              next[index] = { ...next[index], location: address };
              return next;
            });
            Toast.show({
              type: 'success',
              text1: 'Location captured',
              text2: 'Your current location has been saved.',
            });
          } catch {
            setStepLocations(prev => ({
              ...prev,
              [index]: {
                lat,
                long,
                address: `${lat.toFixed(4)}, ${long.toFixed(4)}`,
              },
            }));
            setSteps(prev => {
              const next = [...prev];
              next[index] = {
                ...next[index],
                location: `${lat.toFixed(4)}, ${long.toFixed(4)}`,
              };
              return next;
            });
          }
          setPickingLocationForIndex(null);
        },
        err => {
          setPickingLocationForIndex(null);
          Toast.show({
            type: 'error',
            text1: getFriendlyErrorMessage(err, 'We couldn’t get your location. Please enable location access in Settings.'),
          });
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
      );
    } catch (e) {
      setPickingLocationForIndex(null);
      Toast.show({
        type: 'error',
        text1: e?.message?.includes('linked')
          ? 'Location is unavailable. Rebuild the app in Xcode for location support.'
          : getFriendlyErrorMessage(e, 'We couldn’t get your location. Please try again.'),
      });
    }
  };

  const handleTapToUpdate = index => {
    setSelectedStepIndex(index);
    setModalVisible(true);
  };

  const handleConfirmUpdate = async () => {
    if (selectedStepIndex === null) {
      setModalVisible(false);
      return;
    }
    if (!jobId) {
      Toast.show({
        type: 'error',
        text1: 'Please open this screen from a job (tap a job first, then update status).',
      });
      setModalVisible(false);
      return;
    }

    const step = steps[selectedStepIndex];
    const apiStatus = STEP_INDEX_TO_STATUS[selectedStepIndex] ?? 'confirmed';
    const picked = stepLocations[selectedStepIndex];
    const locationPayload = picked
      ? { address: picked.address, lat: picked.lat, long: picked.long }
      : { address: step?.location ?? 'N/A', lat: 0, long: 0 };

    setUpdating(true);
    try {
      const { data } = await updateJobStatusApi(jobId, {
        status: apiStatus,
        location: locationPayload,
      });
      if (data?.success !== false) {
        setRefreshHomeJobsTrigger(Date.now());
        const updatedSteps = [...steps];
        updatedSteps[selectedStepIndex] = {
          ...updatedSteps[selectedStepIndex],
          completed: true,
          time: formatDateTime(),
          location: locationPayload.address,
        };
        setSteps(updatedSteps);
        setJobStatusSteps(jobId, { steps: updatedSteps, stepLocations });
        Toast.show({
          type: 'success',
          text1: 'Status updated',
          text2: data?.message ?? 'The job status has been updated.',
        });
        if (updatedSteps.every(s => s.completed)) {
          Toast.show({
            type: 'success',
            text1: 'All done',
            text2: 'All steps for this job are completed.',
          });
          navigation.navigate('WithOutBottomTabs', {
            screen: 'JobDetailScreen',
            params: { jobId, refresh: true },
          });
        }
      } else {
        Toast.show({
          type: 'error',
          text1: data?.message && data.message.length < 80 ? data.message : 'We couldn’t update the status. Please try again.',
        });
      }
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: getFriendlyErrorMessage(err, 'We couldn’t update the status. Please try again.'),
      });
    } finally {
      setUpdating(false);
      setModalVisible(false);
      setSelectedStepIndex(null);
    }
  };

  const closeModal = () => {
    if (!updating) setModalVisible(false);
  };

  return (
    <LinearGradient
      colors={[Theme.Colors.primary, Theme.Colors.white, Theme.Colors.primary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={UpdateStatusStyles.container}
    >
      <View style={UpdateStatusStyles.header}>
        <Pressable
          style={UpdateStatusStyles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icons
            name="arrow-left"
            size={scale(24)}
            color={Theme.Colors.secondary}
          />
        </Pressable>
        <Text style={UpdateStatusStyles.headerText}>Back</Text>
      </View>

      <ScrollView
        contentContainerStyle={UpdateStatusStyles.updateStatusContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={UpdateStatusStyles.updateStatusTitle}>UPDATE STATUS</Text>
        <Text style={UpdateStatusStyles.updateStatusSubtitle}>
          {jobTitle || 'Job'}
        </Text>
        <View style={UpdateStatusStyles.timelineContainer}>
          {steps.map((step, index) => {
            const isCurrentStep = index === currentStepIndex;
            const isStepDisabled = index > currentStepIndex;

            return (
              <View key={index} style={UpdateStatusStyles.timelineWrapper}>
                <View style={UpdateStatusStyles.timelineColumn}>
                  <View
                    style={[
                      UpdateStatusStyles.timelineDot,
                      step.completed && UpdateStatusStyles.timelineDotCompleted,
                      isStepDisabled && UpdateStatusStyles.timelineDotDisabled,
                    ]}
                  >
                    {step.completed && (
                      <Icons
                        name="check"
                        size={scale(16)}
                        color={Theme.Colors.white}
                      />
                    )}
                  </View>
                  {index < steps.length - 1 && (
                    <View
                      style={[
                        UpdateStatusStyles.timelineLine,
                        index < currentStepIndex &&
                          UpdateStatusStyles.timelineLineCompleted,
                        isStepDisabled && UpdateStatusStyles.timelineLineDisabled,
                      ]}
                    />
                  )}
                </View>

                <View style={UpdateStatusStyles.stepCardWrapper}>
                  {step.completed ? (
                    <View
                      style={[
                        UpdateStatusStyles.stepCard,
                        UpdateStatusStyles.stepCardCompleted,
                      ]}
                    >
                      <View>
                        <Text style={UpdateStatusStyles.stepCardTitle}>
                          {step.title}
                        </Text>
                        {step.time && (
                          <Text style={UpdateStatusStyles.stepCardTime}>
                            {step.time}
                          </Text>
                        )}
                      </View>
                      {step.location && (
                        <View style={UpdateStatusStyles.locationStampContainer}>
                          <View style={UpdateStatusStyles.locationStampIcon}>
                            <Icons
                              name="map-pin"
                              size={scale(14)}
                              color={Theme.Colors.white}
                            />
                          </View>
                          <Text style={UpdateStatusStyles.locationStampText}>
                            {step.location}
                          </Text>
                        </View>
                      )}
                    </View>
                  ) : (
                    <View
                      style={[
                        UpdateStatusStyles.stepCard,
                        isCurrentStep
                          ? UpdateStatusStyles.stepCardActive
                          : UpdateStatusStyles.stepCardDisabled,
                      ]}
                    >
                      <View style={{ flexDirection: 'column', gap: scale(8) }}>
                        <Text
                          style={[
                            UpdateStatusStyles.stepCardTitle,
                            isStepDisabled && UpdateStatusStyles.stepCardTitleDisabled,
                          ]}
                        >
                          {step.title}
                        </Text>
                        <View style={UpdateStatusStyles.locationStampContainer}>
                          <View
                            style={[
                              UpdateStatusStyles.locationStampIcon,
                              isStepDisabled && UpdateStatusStyles.locationStampIconDisabled,
                            ]}
                          >
                            <Icons
                              name="map-pin"
                              size={scale(14)}
                              color={isStepDisabled ? Theme.Colors.gray : Theme.Colors.secondary}
                            />
                          </View>
                          <Text
                            style={[
                              UpdateStatusStyles.locationStampText,
                              isStepDisabled && UpdateStatusStyles.locationStampTextDisabled,
                            ]}
                            numberOfLines={2}
                          >
                            {step.location}
                          </Text>
                        </View>
                        <Pressable
                          style={[
                            UpdateStatusStyles.pickLocationButton,
                            isStepDisabled && UpdateStatusStyles.pickLocationButtonDisabled,
                          ]}
                          onPress={() => handlePickCurrentLocation(index)}
                          disabled={pickingLocationForIndex !== null || isStepDisabled}
                        >
                          {pickingLocationForIndex === index ? (
                            <ActivityIndicator
                              size="small"
                              color={isStepDisabled ? Theme.Colors.gray : Theme.Colors.secondary}
                            />
                          ) : (
                            <Icons
                              name="map-pin"
                              size={scale(18)}
                              color={isStepDisabled ? Theme.Colors.gray : Theme.Colors.secondary}
                            />
                          )}
                          <Text
                            style={[
                              UpdateStatusStyles.pickLocationButtonText,
                              isStepDisabled && UpdateStatusStyles.pickLocationButtonTextDisabled,
                            ]}
                          >
                            {pickingLocationForIndex === index
                              ? 'Getting location...'
                              : 'Pick current location'}
                          </Text>
                        </Pressable>
                        <Pressable
                          style={[
                            UpdateStatusStyles.tapToUpdateButton,
                            !stepLocations[index] && { opacity: 0.5 },
                            isStepDisabled && UpdateStatusStyles.tapToUpdateButtonDisabled,
                          ]}
                          onPress={() => handleTapToUpdate(index)}
                          disabled={!stepLocations[index] || isStepDisabled}
                        >
                          <Text
                            style={[
                              UpdateStatusStyles.tapToUpdateText,
                              isStepDisabled && UpdateStatusStyles.tapToUpdateTextDisabled,
                            ]}
                          >
                            {isStepDisabled ? 'Complete previous step' : 'Tap to update'}
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      <View style={UpdateStatusStyles.updateStatusButtonContainer}>
        <Pressable
          style={UpdateStatusStyles.updateStatusButton}
          onPress={() => {
            setRefreshHomeJobsTrigger(Date.now());
            navigation.navigate('Dashboard', {
              screen: 'HomeJobs',
              params: { activeTab: 'completed', refreshJobs: true },
            });
          }}
        >
          <Icons
            name="check-circle"
            size={scale(20)}
            color={Theme.Colors.white}
          />
          <Text style={UpdateStatusStyles.updateStatusButtonText}>
            Mark as Completed
          </Text>
        </Pressable>
      </View>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <View style={UpdateStatusStyles.modalOverlay}>
          <View style={UpdateStatusStyles.confirmModal}>
            <Text style={UpdateStatusStyles.confirmModalTitle}>
              CONFIRM STATUS UPDATE
            </Text>
            <Text style={UpdateStatusStyles.confirmModalText}>
              Are you sure you want to update the status to "
              {selectedStepIndex !== null && steps[selectedStepIndex]?.title}"?
            </Text>
            <View style={UpdateStatusStyles.confirmModalButtonContainer}>
              <TouchableOpacity
                style={UpdateStatusStyles.confirmModalCancelButton}
                onPress={closeModal}
                disabled={updating}
              >
                <Text style={UpdateStatusStyles.confirmModalCancelText}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={UpdateStatusStyles.confirmModalConfirmButton}
                onPress={handleConfirmUpdate}
                disabled={updating}
              >
                {updating ? (
                  <ActivityIndicator size="small" color={Theme.Colors.white} />
                ) : (
                  <>
                    <Icons
                      name="check"
                      size={scale(20)}
                      color={Theme.Colors.white}
                    />
                    <Text style={UpdateStatusStyles.confirmModalConfirmText}>
                      Confirm
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
};

export default UpdateStatusScreen;
