import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Modal,
  ActivityIndicator,
} from 'react-native';
import React, { useState, useEffect } from 'react';
import { launchImageLibrary } from 'react-native-image-picker';
import Toast from 'react-native-toast-message';
import { getFriendlyErrorMessage } from '../../../utils/toastHelper';
import Icons from 'react-native-vector-icons/Feather';
import MCIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Theme from '../../../lib/Theme.json';
import { scale, verticalScale } from '../../../utils/responsive';
import { useNavigation, useRoute } from '@react-navigation/native';
import { MyDetailStyles } from './style';
import LinearGradient from 'react-native-linear-gradient';
import { useUserStore } from '../../../store/userStore';
import { updateUserDetailsApi, reportIssueApi } from '../../../api/authApi';

const MyDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const jobId = route.params?.jobId;
  const userDetails = useUserStore((s) => s.userDetails);
  const setUserDetails = useUserStore((s) => s.setUserDetails);

  const [licensePlate, setLicensePlate] = useState('');
  const [vehicleDetails, setVehicleDetails] = useState('');
  const [supplierReference, setSupplierReference] = useState('');
  const [notes, setNotes] = useState('');
  const [savingDetails, setSavingDetails] = useState(false);

  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [issueType, setIssueType] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const [reportFileUri, setReportFileUri] = useState(null);
  const [submittingReport, setSubmittingReport] = useState(false);

  useEffect(() => {
    if (userDetails) {
      setLicensePlate(userDetails.license_plate ?? '');
      setVehicleDetails(userDetails.vehicle_detail ?? '');
      setSupplierReference(userDetails.supplier_reference ?? '');
      setNotes(userDetails.notes ?? '');
    }
  }, [userDetails?.id]);

  const handleSaveDetails = async () => {
    setSavingDetails(true);
    try {
      const { data } = await updateUserDetailsApi({
        license_plate: licensePlate.trim(),
        vehicle_detail: vehicleDetails.trim(),
        supplier_reference: supplierReference.trim(),
        notes: notes.trim(),
      });
      if (data?.success && data?.payload) {
        setUserDetails(data.payload);
        Toast.show({
          type: 'success',
          text1: 'Details saved',
          text2: data?.message ?? 'Your details have been saved successfully.',
        });
        navigation.goBack();
      } else {
        Toast.show({
          type: 'error',
          text1: data?.message && data.message.length < 80 ? data.message : 'We couldn’t save your details. Please try again.',
        });
      }
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: getFriendlyErrorMessage(err, 'We couldn’t save your details. Please try again.'),
      });
    } finally {
      setSavingDetails(false);
    }
  };

  const resetReportForm = () => {
    setIssueType('');
    setIssueDescription('');
    setReportFileUri(null);
  };

  const pickReportFile = () => {
    launchImageLibrary(
      { mediaType: 'photo', includeBase64: false },
      (res) => {
        if (res.didCancel || !res.assets?.[0]) return;
        setReportFileUri(res.assets[0].uri);
      },
    );
  };

  const handleSubmitReport = async () => {
    const typeTrim = issueType.trim();
    const descTrim = issueDescription.trim();

    if (!typeTrim) {
      Toast.show({ type: 'error', text1: 'Please select an issue type.' });
      return;
    }
    if (!descTrim) {
      Toast.show({ type: 'error', text1: 'Please enter a description of the issue.' });
      return;
    }
    if (!jobId) {
      Toast.show({ type: 'error', text1: 'Please open this screen from a job to submit a report.' });
      return;
    }

    setSubmittingReport(true);
    try {
      const formData = new FormData();
      formData.append('issue_type', typeTrim);
      formData.append('job_id', String(jobId));
      formData.append('description', descTrim);
      if (reportFileUri) {
        formData.append('file', {
          uri: reportFileUri,
          type: 'image/jpeg',
          name: 'report.jpg',
        });
      }
      const { data } = await reportIssueApi(formData);
      if (data?.success !== false) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: data?.message ?? 'Report submitted successfully',
        });
        resetReportForm();
        setReportModalVisible(false);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: data?.message ?? 'Failed to submit report',
        });
      }
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: getFriendlyErrorMessage(err, 'We couldn’t submit your report. Please try again.'),
      });
    } finally {
      setSubmittingReport(false);
    }
  };

  const closeReportModal = () => {
    if (!submittingReport) {
      setReportModalVisible(false);
      resetReportForm();
    }
  };

  return (
    <LinearGradient
      colors={[Theme.Colors.primary, Theme.Colors.white, Theme.Colors.primary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={MyDetailStyles.container}
    >
      <View style={MyDetailStyles.header}>
        <Pressable onPress={() => navigation.goBack()}>
          <Icons
            name="arrow-left"
            size={scale(24)}
            color={Theme.Colors.secondary}
          />
        </Pressable>
        <Text style={MyDetailStyles.headerTitle}>Back</Text>
      </View>

      <ScrollView
        contentContainerStyle={MyDetailStyles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text
          style={{
            fontSize: scale(24),
            fontWeight: '700',
            color: Theme.Colors.secondary,
            marginBottom: verticalScale(4),
          }}
        >
          My Details
        </Text>
        <Text
          style={{
            fontSize: scale(13),
            color: Theme.Colors.secondary,
            marginBottom: verticalScale(16),
          }}
        >
          Add information for this job
        </Text>

        <Text style={MyDetailStyles.sectionTitle}>License Plate</Text>
        <TextInput
          style={MyDetailStyles.input}
          placeholder="e.g., 1234 BCN"
          placeholderTextColor={Theme.Colors.secondary}
          value={licensePlate}
          onChangeText={setLicensePlate}
        />

        <Text style={MyDetailStyles.sectionTitle}>Vehicle Details</Text>
        <TextInput
          style={MyDetailStyles.input}
          placeholder="e.g., Mercedes S-Class, Black"
          placeholderTextColor={Theme.Colors.secondary}
          value={vehicleDetails}
          onChangeText={setVehicleDetails}
        />

        <Text style={MyDetailStyles.sectionTitle}>Supplier Reference</Text>
        <TextInput
          style={MyDetailStyles.input}
          placeholder="Your internal reference number"
          placeholderTextColor={Theme.Colors.secondary}
          value={supplierReference}
          onChangeText={setSupplierReference}
        />

        <Text style={MyDetailStyles.sectionTitle}>Notes</Text>
        <TextInput
          style={MyDetailStyles.textArea}
          placeholder="Add any notes or comments..."
          placeholderTextColor={Theme.Colors.secondary}
          value={notes}
          onChangeText={setNotes}
          multiline
        />

        <View style={MyDetailStyles.reportIssueContainer}>
          <Pressable
            onPress={() => setReportModalVisible(true)}
            style={({ pressed }) => [
              MyDetailStyles.reportIssueButton,
              pressed && { opacity: 0.7 },
            ]}
          >
            <Text style={MyDetailStyles.reportIssueText}>Report an Issue</Text>
          </Pressable>
        </View>
        <Modal
          visible={reportModalVisible}
          transparent
          animationType="fade"
          onRequestClose={closeReportModal}
        >
          <View style={MyDetailStyles.modalOverlay}>
            <View style={MyDetailStyles.modalContainer}>
              <View style={MyDetailStyles.modalHeader}>
                <Text style={MyDetailStyles.modalTitle}>Report an Issue</Text>
                <Pressable onPress={closeReportModal} disabled={submittingReport}>
                  <MCIcons
                    name="close"
                    size={scale(24)}
                    color={Theme.Colors.secondary}
                  />
                </Pressable>
              </View>

              <View style={MyDetailStyles.modalContent}>
                <Text style={MyDetailStyles.modalLabel}>Issue Type *</Text>
                <ScrollView
                  style={MyDetailStyles.issueTypeContainer}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: scale(6) }}
                >
                  {['Technical', 'Safety', 'Billing', 'Other'].map(type => (
                    <Pressable
                      key={type}
                      onPress={() => setIssueType(type)}
                      disabled={submittingReport}
                      style={[
                        MyDetailStyles.issueTypeButton,
                        issueType === type &&
                          MyDetailStyles.issueTypeButtonActive,
                      ]}
                    >
                      <Text
                        style={[
                          MyDetailStyles.issueTypeText,
                          issueType === type &&
                            MyDetailStyles.issueTypeTextActive,
                        ]}
                      >
                        {type}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>

                <Text
                  style={[
                    MyDetailStyles.modalLabel,
                    { marginTop: verticalScale(16) },
                  ]}
                >
                  Description *
                </Text>
                <TextInput
                  style={MyDetailStyles.modalTextArea}
                  placeholder="Describe the issue in detail..."
                  placeholderTextColor="#999"
                  value={issueDescription}
                  onChangeText={setIssueDescription}
                  multiline
                  textAlignVertical="top"
                  editable={!submittingReport}
                />

                <Text
                  style={[
                    MyDetailStyles.modalLabel,
                    { marginTop: verticalScale(16) },
                  ]}
                >
                  Attachments (optional)
                </Text>
                <Pressable
                  onPress={pickReportFile}
                  style={MyDetailStyles.attachmentButton}
                  disabled={submittingReport}
                >
                  <Icons
                    name="paperclip"
                    size={scale(20)}
                    color={Theme.Colors.secondary}
                  />
                  <Text style={MyDetailStyles.attachmentButtonText}>
                    {reportFileUri ? 'Photo attached' : 'Add Photo or File'}
                  </Text>
                </Pressable>
              </View>

              <View style={MyDetailStyles.modalActions}>
                <Pressable
                  onPress={closeReportModal}
                  style={MyDetailStyles.cancelButton}
                  disabled={submittingReport}
                >
                  <Text style={MyDetailStyles.cancelButtonText}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={handleSubmitReport}
                  style={MyDetailStyles.submitButton}
                  disabled={submittingReport}
                >
                  {submittingReport ? (
                    <ActivityIndicator size="small" color={Theme.Colors.white} />
                  ) : (
                    <Text style={MyDetailStyles.submitButtonText}>
                      Submit Report
                    </Text>
                  )}
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </ScrollView>

      <View style={MyDetailStyles.buttonWrapper}>
        <Pressable
          style={MyDetailStyles.saveButton}
          onPress={handleSaveDetails}
          disabled={savingDetails}
        >
          {savingDetails ? (
            <ActivityIndicator size="small" color={Theme.Colors.white} />
          ) : (
            <Icons name="save" size={scale(20)} color={Theme.Colors.white} />
          )}
          <Text style={MyDetailStyles.saveButtonText}>Save Details</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
};

export default MyDetailsScreen;
