import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  Image,
  ActivityIndicator,
} from 'react-native';
import React, { useState, useEffect } from 'react';
import { launchImageLibrary } from 'react-native-image-picker';
import Toast from 'react-native-toast-message';
import LinearGradient from 'react-native-linear-gradient';
import Theme from '../../lib/Theme.json';
import { editProfileStyles, settingStyles } from './style';
import { scale, verticalScale } from '../../utils/responsive';
import Icons from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { updateUserProfileApi } from '../../api/authApi';
import { useUserStore } from '../../store/userStore';
import { getImageUrl } from '../../utils/helper';

const EditProfileImageScreen = () => {
  const navigation = useNavigation();
  const user = useUserStore((s) => s.user);
  const setUserData = useUserStore((s) => s.setUserData);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name ?? '');
      setEmail(user.email ?? '');
      setImageUri(null);
    }
  }, [user?.id]);

  const pickImage = () => {
    launchImageLibrary(
      { mediaType: 'photo', includeBase64: false },
      (res) => {
        if (res.didCancel || !res.assets?.[0]) return;
        setImageUri(res.assets[0].uri);
      },
    );
  };

  const handleSave = async () => {
    const userId = user?.id;
    if (!userId) return;
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('email', email.trim());
      if (imageUri) {
        formData.append('image', {
          uri: imageUri,
          type: 'image/jpeg',
          name: 'profile.jpg',
        });
      }
      const { data } = await updateUserProfileApi(userId, formData);
      const raw = data?.payload ?? data?.user ?? data?.data;
      if (raw) {
        const updated = {
          ...raw,
          image: raw.image ? (getImageUrl(raw.image) ?? raw.image) : raw.image,
        };
        setUserData(updated);
      }
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: data?.message ?? 'Profile updated successfully',
      });
      navigation.goBack();
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2:
          err?.response?.data?.message ??
          err?.message ??
          'Failed to update profile',
      });
    } finally {
      setSaving(false);
    }
  };

  const avatarSource =
    imageUri
      ? { uri: imageUri }
      : getImageUrl(user?.image)
        ? { uri: getImageUrl(user.image) }
        : null;

  return (
    <LinearGradient
      colors={[Theme.Colors.primary, Theme.Colors.white, Theme.Colors.primary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={editProfileStyles.container}
    >
      <View style={editProfileStyles.header}>
        <Pressable onPress={() => navigation.goBack()} disabled={saving}>
          <Icons
            name="chevron-left"
            size={scale(28)}
            color={Theme.Colors.secondary}
          />
        </Pressable>
        <Text style={editProfileStyles.headerTitle}>EDIT PROFILE</Text>
        <View style={{ width: scale(28) }} />
      </View>

      <ScrollView
        contentContainerStyle={editProfileStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          onPress={pickImage}
          style={[settingStyles.modalAvatar, { marginBottom: verticalScale(24) }]}
        >
          {avatarSource ? (
            <Image
              source={avatarSource}
              style={settingStyles.modalAvatarImage}
            />
          ) : (
            <View style={settingStyles.modalAvatarPlaceholder}>
              <Icons name="camera" size={scale(32)} color={Theme.Colors.secondary} />
            </View>
          )}
        </Pressable>

        <TextInput
          style={settingStyles.modalInput}
          placeholder="Name"
          placeholderTextColor="#999"
          value={name}
          onChangeText={setName}
          editable={!saving}
        />
        <TextInput
          style={settingStyles.modalInput}
          placeholder="Email"
          placeholderTextColor="#999"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!saving}
        />

        <Pressable
          style={editProfileStyles.saveButton}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color={Theme.Colors.white} />
          ) : (
            <Text style={editProfileStyles.saveButtonText}>Save Changes</Text>
          )}
        </Pressable>
      </ScrollView>
    </LinearGradient>
  );
};

export default EditProfileImageScreen;
