import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import React, { useState, useEffect } from 'react';
import Toast from 'react-native-toast-message';
import { getFriendlyErrorMessage } from '../../utils/toastHelper';
import LinearGradient from 'react-native-linear-gradient';
import Theme from '../../lib/Theme.json';
import { editProfileStyles } from './style';
import { scale } from '../../utils/responsive';
import Icons from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { updateUserDetailsApi } from '../../api/authApi';
import { useUserStore } from '../../store/userStore';

const EditProfileScreen = () => {
  const navigation = useNavigation();
  const userDetails = useUserStore((s) => s.userDetails);
  const setUserDetails = useUserStore((s) => s.setUserDetails);
  const [licensePlate, setLicensePlate] = useState('');
  const [vehicleDetail, setVehicleDetail] = useState('');
  const [supplierReference, setSupplierReference] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (userDetails) {
      setLicensePlate(userDetails.license_plate ?? '');
      setVehicleDetail(userDetails.vehicle_detail ?? '');
      setSupplierReference(userDetails.supplier_reference ?? '');
      setNotes(userDetails.notes ?? '');
    }
  }, [userDetails]);

  const handleSave = async () => {
    setLoading(true);
    try {
      const { data } = await updateUserDetailsApi({
        license_plate: licensePlate.trim(),
        vehicle_detail: vehicleDetail.trim(),
        supplier_reference: supplierReference.trim(),
        notes: notes.trim(),
      });
      if (data?.success && data?.payload) {
        setUserDetails(data.payload);
        Toast.show({
          type: 'success',
          text1: 'Details saved',
          text2: data?.message ?? 'Your profile details have been updated.',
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
      setLoading(false);
    }
  };

  const InputField = ({ icon, placeholder, value, onChangeText, editable = true }) => (
    <View style={editProfileStyles.inputContainer}>
      {icon && (
        <View style={editProfileStyles.inputIcon}>
          {icon}
        </View>
      )}
      <TextInput
        style={editProfileStyles.input}
        placeholder={placeholder}
        placeholderTextColor="#999999"
        value={value}
        onChangeText={onChangeText}
        editable={editable}
      />
    </View>
  );

  return (
    <LinearGradient
      colors={[Theme.Colors.primary, Theme.Colors.white, Theme.Colors.primary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={editProfileStyles.container}
    >
      <View style={editProfileStyles.header}>
        <Pressable onPress={() => navigation.goBack()} disabled={loading}>
          <Icons
            name="chevron-left"
            size={scale(28)}
            color={Theme.Colors.secondary}
          />
        </Pressable>
        <Text style={editProfileStyles.headerTitle}>EDIT DETAILS</Text>
        <View style={{ width: scale(28) }} />
      </View>

      <ScrollView
        contentContainerStyle={editProfileStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <InputField
          placeholder="License plate"
          value={licensePlate}
          onChangeText={setLicensePlate}
          editable={!loading}
        />

        <InputField
          placeholder="Vehicle detail"
          value={vehicleDetail}
          onChangeText={setVehicleDetail}
          editable={!loading}
        />

        <InputField
          placeholder="Supplier reference"
          value={supplierReference}
          onChangeText={setSupplierReference}
          editable={!loading}
        />

        <InputField
          placeholder="Notes"
          value={notes}
          onChangeText={setNotes}
          editable={!loading}
        />

        <Pressable
          style={editProfileStyles.saveButton}
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={Theme.Colors.white} />
          ) : (
            <Text style={editProfileStyles.saveButtonText}>Save Changes</Text>
          )}
        </Pressable>
      </ScrollView>
    </LinearGradient>
  );
};

export default EditProfileScreen;
