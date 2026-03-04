import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Modal,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import React, { useState } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import Theme from '../../lib/Theme.json';
import { accountSetupStyle } from './style';
import Icons from 'react-native-vector-icons/MaterialCommunityIcons';
import Iconss from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import StartRotation from '../../components/startRotation';
import AppIcons from '../../lib/NativeIcon';
import { scale } from '../../utils/responsive';

const roleTypes = [
  'Driver',
  'Guide',
  'Activity Planner',
  'Driver / Tour Guide',
];

const vehicleTypes = ['Sedan', 'SUV', 'Van', 'Truck', 'Motorcycle'];
const languages = [
  'English',
  'Spanish',
  'French',
  'German',
  'Catalan',
  'Italian',
  'Portuguese',
];
const activityTypes = ['Safari', 'Boat', 'Tickets', 'Adventure'];

const AccountSetup = () => {
  const navigation = useNavigation();
  const [currentStep, setCurrentStep] = useState(1);
  const [companyName, setCompanyName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [selectedRole, setSelectedRole] = useState(null);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [contactNumber, setContactNumber] = useState('');
  const [licensePlate, setLicensePlate] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [vehicleDropdownOpen, setVehicleDropdownOpen] = useState(false);
  const [vehicleModel, setVehicleModel] = useState('');
  const [makeYear, setMakeYear] = useState('');
  const [selectedLanguages, setSelectedLanguages] = useState([]);
  const [languagesDropdownOpen, setLanguagesDropdownOpen] = useState(false);
  const [maxGroupCount, setMaxGroupCount] = useState('');
  const [guideId, setGuideId] = useState('');
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [activityDropdownOpen, setActivityDropdownOpen] = useState(false);
  const [capacityPerSlot, setCapacityPerSlot] = useState('');
  const [voucherRequired, setVoucherRequired] = useState(false);

  const isStep1Complete =
    companyName.trim() && ownerName.trim() && selectedRole;

  return (
    <LinearGradient
      colors={[Theme.Colors.primary, Theme.Colors.white, Theme.Colors.primary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={accountSetupStyle.container}
    >
      <ScrollView
        contentContainerStyle={accountSetupStyle.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo */}
        <View style={accountSetupStyle.logoSection}>
          <Text
            style={
              currentStep === 2
                ? { ...accountSetupStyle.logoText, marginLeft: scale(35) }
                : accountSetupStyle.logoText
            }
          >
            SANCTUARY
          </Text>
        </View>

        <View style={accountSetupStyle.stepIndicator}>
          <View
            style={[
              accountSetupStyle.stepCircle,
              currentStep >= 1 && accountSetupStyle.activeStep,
            ]}
          >
            <Text
              style={
                currentStep >= 1
                  ? { ...accountSetupStyle.stepText, color: Theme.Colors.white }
                  : accountSetupStyle.stepText
              }
            >
              1
            </Text>
          </View>
          <View style={accountSetupStyle.stepLine} />
          <View
            style={[
              accountSetupStyle.stepCircle,
              currentStep >= 2 && accountSetupStyle.activeStep,
            ]}
          >
            <Text
              style={
                currentStep >= 2
                  ? { ...accountSetupStyle.stepText, color: Theme.Colors.white }
                  : accountSetupStyle.stepText
              }
            >
              2
            </Text>
          </View>
        </View>

        {/* Step 1: Basic Info */}
        {currentStep === 1 && (
          <View style={accountSetupStyle.stepContent}>
            <View style={accountSetupStyle.titleSection}>
              <Text style={accountSetupStyle.titleText}>Account Setup</Text>
              <Text style={accountSetupStyle.subtitleText}>
                You've been invited by your DMC operations team.
              </Text>
            </View>

            <View style={accountSetupStyle.inputWrapper}>
              <Icons
                name="office-building"
                size={20}
                color={Theme.Colors.secondary}
                style={accountSetupStyle.inputIcon}
              />
              <TextInput
                placeholder="Elite Transfers Barcelona"
                value={companyName}
                onChangeText={setCompanyName}
                placeholderTextColor="#999"
                style={accountSetupStyle.input}
              />
            </View>

            {/* Owner Name */}
            <View style={accountSetupStyle.inputWrapper}>
              <Icons
                name="account"
                size={20}
                color={Theme.Colors.secondary}
                style={accountSetupStyle.inputIcon}
              />
              <TextInput
                placeholder="Carlos Mendez"
                value={ownerName}
                onChangeText={setOwnerName}
                placeholderTextColor="#999"
                style={accountSetupStyle.input}
              />
            </View>

            {/* Role Type Dropdown */}
            <View>
              <Pressable
                onPress={() => setRoleDropdownOpen(!roleDropdownOpen)}
                style={accountSetupStyle.dropdownButton}
              >
                <Icons
                  name="apps"
                  size={20}
                  color={Theme.Colors.secondary}
                  style={accountSetupStyle.inputIcon}
                />
                <Text
                  style={[
                    accountSetupStyle.dropdownText,
                    !selectedRole && accountSetupStyle.placeholderText,
                  ]}
                >
                  {selectedRole || 'Select role type'}
                </Text>
                <Icons
                  name="chevron-down"
                  size={20}
                  color={Theme.Colors.secondary}
                  style={accountSetupStyle.dropdownIcon}
                />
              </Pressable>

              <Modal
                visible={roleDropdownOpen}
                transparent
                animationType="fade"
              >
                <Pressable
                  style={accountSetupStyle.modalOverlay}
                  onPress={() => setRoleDropdownOpen(false)}
                >
                  <View style={accountSetupStyle.modalContent}>
                    <FlatList
                      data={roleTypes}
                      renderItem={({ item, index }) => (
                        <Pressable
                          onPress={() => {
                            setSelectedRole(item);
                            setRoleDropdownOpen(false);
                          }}
                          style={[
                            accountSetupStyle.dropdownItem,
                            index === roleTypes.length - 1 && {
                              borderBottomWidth: 0,
                            },
                          ]}
                        >
                          <Text style={accountSetupStyle.dropdownItemText}>
                            {item}
                          </Text>
                          {selectedRole === item && (
                            <Icons
                              name="check"
                              size={20}
                              color={Theme.Colors.secondary}
                            />
                          )}
                        </Pressable>
                      )}
                      keyExtractor={item => item}
                      scrollEnabled={false}
                    />
                  </View>
                </Pressable>
              </Modal>
            </View>

            <TouchableOpacity
              onPress={() => setCurrentStep(2)}
              //   disabled={!isStep1Complete}
              style={[
                accountSetupStyle.saveButton,
                // isStep1Complete && { backgroundColor: Theme.Colors.secondary },
                // !isStep1Complete && { opacity: 0.5 },
              ]}
            >
              <Text style={accountSetupStyle.saveButtonText}>Save</Text>
            </TouchableOpacity>
          </View>
        )}

        {currentStep === 2 && (
          <View style={accountSetupStyle.stepContent}>
            <View></View>
            <TouchableOpacity
              onPress={() => setCurrentStep(1)}
              activeOpacity={0.7}
              style={{
                position: 'absolute',
                left: scale(-15),
                top: scale(-165),
                padding: scale(8),
              }}
            >
              <AppIcons.leftArrow
                size={28}
                color={Theme.Colors.secondary}
                disabled={true}
              />
            </TouchableOpacity>
            <View
              style={[
                accountSetupStyle.titleSection,
                {
                  flexDirection: 'row',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={accountSetupStyle.titleText}>Account Setup</Text>
                <Text style={accountSetupStyle.subtitleText}>
                  {selectedRole === 'Driver' ||
                  selectedRole === 'Driver / Tour Guide'
                    ? 'Verify your phone & vehicle details..'
                    : 'Verify your phone & guide details..'}
                </Text>
              </View>
            </View>

            {/* Contact Number - Always Show */}
            <View style={accountSetupStyle.inputWrapper}>
              <Icons
                name="phone"
                size={20}
                color={Theme.Colors.secondary}
                style={accountSetupStyle.inputIcon}
              />
              <TextInput
                placeholder="Enter contact number"
                value={contactNumber}
                onChangeText={setContactNumber}
                placeholderTextColor="#999"
                style={accountSetupStyle.input}
                keyboardType="phone-pad"
              />
            </View>

            {/* DRIVER FIELDS - Show only for Driver roles */}
            {(selectedRole === 'Driver' ||
              selectedRole === 'Driver / Tour Guide') && (
              <>
                <View style={accountSetupStyle.inputWrapper}>
                  <Icons
                    name="license"
                    size={20}
                    color={Theme.Colors.secondary}
                    style={accountSetupStyle.inputIcon}
                  />
                  <TextInput
                    placeholder="License plate number"
                    value={licensePlate}
                    onChangeText={setLicensePlate}
                    placeholderTextColor="#999"
                    style={accountSetupStyle.input}
                  />
                </View>

                <View>
                  <Pressable
                    onPress={() => setVehicleDropdownOpen(!vehicleDropdownOpen)}
                    style={accountSetupStyle.dropdownButton}
                  >
                    <Icons
                      name="car"
                      size={20}
                      color={Theme.Colors.secondary}
                      style={accountSetupStyle.inputIcon}
                    />
                    <Text
                      style={[
                        accountSetupStyle.dropdownText,
                        !selectedVehicle && accountSetupStyle.placeholderText,
                      ]}
                    >
                      {selectedVehicle || 'Sedan'}
                    </Text>
                    <Icons
                      name="chevron-down"
                      size={20}
                      color={Theme.Colors.secondary}
                      style={accountSetupStyle.dropdownIcon}
                    />
                  </Pressable>

                  <Modal
                    visible={vehicleDropdownOpen}
                    transparent
                    animationType="fade"
                  >
                    <Pressable
                      style={accountSetupStyle.modalOverlay}
                      onPress={() => setVehicleDropdownOpen(false)}
                    >
                      <View style={accountSetupStyle.modalContent}>
                        <FlatList
                          data={vehicleTypes}
                          renderItem={({ item, index }) => (
                            <Pressable
                              onPress={() => {
                                setSelectedVehicle(item);
                                setVehicleDropdownOpen(false);
                              }}
                              style={[
                                accountSetupStyle.dropdownItem,
                                index === vehicleTypes.length - 1 && {
                                  borderBottomWidth: 0,
                                },
                              ]}
                            >
                              <Text style={accountSetupStyle.dropdownItemText}>
                                {item}
                              </Text>
                              {selectedVehicle === item && (
                                <Icons
                                  name="check"
                                  size={20}
                                  color={Theme.Colors.secondary}
                                />
                              )}
                            </Pressable>
                          )}
                          keyExtractor={item => item}
                          scrollEnabled={false}
                        />
                      </View>
                    </Pressable>
                  </Modal>
                </View>

                <View style={accountSetupStyle.inputWrapper}>
                  <TextInput
                    placeholder="Vehicle model"
                    value={vehicleModel}
                    onChangeText={setVehicleModel}
                    placeholderTextColor="#999"
                    style={accountSetupStyle.input}
                  />
                </View>

                <View style={accountSetupStyle.inputWrapper}>
                  <TextInput
                    placeholder="Make year"
                    value={makeYear}
                    onChangeText={setMakeYear}
                    placeholderTextColor="#999"
                    style={accountSetupStyle.input}
                  />
                </View>
              </>
            )}

            {/* GUIDE FIELDS - Show only for Guide role */}
            {selectedRole === 'Guide' && (
              <>
                {/* Select Languages Dropdown */}
                <View>
                  <Pressable
                    onPress={() =>
                      setLanguagesDropdownOpen(!languagesDropdownOpen)
                    }
                    style={accountSetupStyle.dropdownButton}
                  >
                    <Iconss
                      name="globe"
                      size={20}
                      color={Theme.Colors.secondary}
                      style={accountSetupStyle.inputIcon}
                    />
                    <Text
                      style={[
                        accountSetupStyle.dropdownText,
                        selectedLanguages.length === 0 &&
                          accountSetupStyle.placeholderText,
                      ]}
                    >
                      {selectedLanguages.length > 0
                        ? selectedLanguages.join(', ')
                        : 'Select languages'}
                    </Text>
                    <Icons
                      name="chevron-down"
                      size={20}
                      color={Theme.Colors.secondary}
                      style={accountSetupStyle.dropdownIcon}
                    />
                  </Pressable>

                  <Modal
                    visible={languagesDropdownOpen}
                    transparent
                    animationType="fade"
                  >
                    <Pressable
                      style={accountSetupStyle.modalOverlay}
                      onPress={() => setLanguagesDropdownOpen(false)}
                    >
                      <View style={accountSetupStyle.modalContent}>
                        <FlatList
                          data={languages}
                          renderItem={({ item, index }) => (
                            <Pressable
                              onPress={() => {
                                if (selectedLanguages.includes(item)) {
                                  setSelectedLanguages(
                                    selectedLanguages.filter(
                                      lang => lang !== item,
                                    ),
                                  );
                                } else {
                                  setSelectedLanguages([
                                    ...selectedLanguages,
                                    item,
                                  ]);
                                }
                              }}
                              style={[
                                accountSetupStyle.dropdownItem,
                                index === languages.length - 1 && {
                                  borderBottomWidth: 0,
                                },
                              ]}
                            >
                              <Text style={accountSetupStyle.dropdownItemText}>
                                {item}
                              </Text>
                              {selectedLanguages.includes(item) && (
                                <Icons
                                  name="check"
                                  size={20}
                                  color={Theme.Colors.secondary}
                                />
                              )}
                            </Pressable>
                          )}
                          keyExtractor={item => item}
                          scrollEnabled={false}
                        />
                      </View>
                    </Pressable>
                  </Modal>
                </View>

                {/* Max Group Count */}
                <View style={accountSetupStyle.inputWrapper}>
                  <Icons
                    name="account-multiple"
                    size={20}
                    color={Theme.Colors.secondary}
                    style={accountSetupStyle.inputIcon}
                  />
                  <TextInput
                    placeholder="Max group count"
                    value={maxGroupCount}
                    onChangeText={setMaxGroupCount}
                    placeholderTextColor="#999"
                    style={accountSetupStyle.input}
                    keyboardType="numeric"
                  />
                </View>

                {/* Guide ID */}
                <View style={accountSetupStyle.inputWrapper}>
                  <Icons
                    name="id-card"
                    size={20}
                    color={Theme.Colors.secondary}
                    style={accountSetupStyle.inputIcon}
                  />
                  <TextInput
                    placeholder="Guide ID (optional)"
                    value={guideId}
                    onChangeText={setGuideId}
                    placeholderTextColor="#999"
                    style={accountSetupStyle.input}
                  />
                </View>
              </>
            )}

            {/* ACTIVITY PLANNER FIELDS - Show only for Activity Planner role */}
            {selectedRole === 'Activity Planner' && (
              <>
                {/* Activity Type Dropdown */}
                <View>
                  <Pressable
                    onPress={() =>
                      setActivityDropdownOpen(!activityDropdownOpen)
                    }
                    style={accountSetupStyle.dropdownButton}
                  >
                    <Icons
                      name="calendar"
                      size={20}
                      color={Theme.Colors.secondary}
                      style={accountSetupStyle.inputIcon}
                    />
                    <Text
                      style={[
                        accountSetupStyle.dropdownText,
                        !selectedActivity && accountSetupStyle.placeholderText,
                      ]}
                    >
                      {selectedActivity || 'Safari'}
                    </Text>
                    <Icons
                      name="chevron-down"
                      size={20}
                      color={Theme.Colors.secondary}
                      style={accountSetupStyle.dropdownIcon}
                    />
                  </Pressable>

                  <Modal
                    visible={activityDropdownOpen}
                    transparent
                    animationType="fade"
                  >
                    <Pressable
                      style={accountSetupStyle.modalOverlay}
                      onPress={() => setActivityDropdownOpen(false)}
                    >
                      <View style={accountSetupStyle.modalContent}>
                        <FlatList
                          data={activityTypes}
                          renderItem={({ item, index }) => (
                            <Pressable
                              onPress={() => {
                                setSelectedActivity(item);
                                setActivityDropdownOpen(false);
                              }}
                              style={[
                                accountSetupStyle.dropdownItem,
                                index === activityTypes.length - 1 && {
                                  borderBottomWidth: 0,
                                },
                              ]}
                            >
                              <Text style={accountSetupStyle.dropdownItemText}>
                                {item}
                              </Text>
                              {selectedActivity === item && (
                                <Icons
                                  name="check"
                                  size={20}
                                  color={Theme.Colors.secondary}
                                />
                              )}
                            </Pressable>
                          )}
                          keyExtractor={item => item}
                          scrollEnabled={false}
                        />
                      </View>
                    </Pressable>
                  </Modal>
                </View>

                {/* Capacity Per Slot */}
                <View style={accountSetupStyle.inputWrapper}>
                  <Icons
                    name="account-multiple"
                    size={20}
                    color={Theme.Colors.secondary}
                    style={accountSetupStyle.inputIcon}
                  />
                  <TextInput
                    placeholder="Capacity per slot"
                    value={capacityPerSlot}
                    onChangeText={setCapacityPerSlot}
                    placeholderTextColor="#999"
                    style={accountSetupStyle.input}
                    keyboardType="numeric"
                  />
                </View>

                {/* Voucher Required Toggle */}
                <View
                  style={[
                    accountSetupStyle.inputWrapper,
                    { justifyContent: 'space-between' },
                  ]}
                >
                  <Text style={accountSetupStyle.input}>Voucher Required</Text>
                  <Pressable
                    onPress={() => setVoucherRequired(!voucherRequired)}
                    style={[
                      accountSetupStyle.toggle,
                      {
                        backgroundColor: voucherRequired
                          ? Theme.Colors.secondary
                          : '#ddd',
                      },
                    ]}
                  >
                    <View
                      style={[
                        accountSetupStyle.toggleThumb,
                        {
                          transform: [{ translateX: voucherRequired ? 20 : 0 }],
                        },
                      ]}
                    />
                  </Pressable>
                </View>
              </>
            )}

            <TouchableOpacity
              onPress={() => {
                navigation.navigate('Jobs');
              }}
              style={accountSetupStyle.nextButton}
            >
              <Text style={accountSetupStyle.nextButtonText}>Next</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
      <StartRotation />
    </LinearGradient>
  );
};

export default AccountSetup;
