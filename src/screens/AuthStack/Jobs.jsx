import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import React from 'react';
import Theme from '../../lib/Theme.json';
import LinearGradient from 'react-native-linear-gradient';
import { jobsStyle } from './style';
import { useNavigation } from '@react-navigation/native';
import StartRotation from '../../components/startRotation';
import { useUserStore } from '../../store/userStore';

const Jobs = () => {
  const navigation = useNavigation();
  const user = useUserStore((s) => s.user);
  const setHasSeenJobsScreen = useUserStore((s) => s.setHasSeenJobsScreen);

  const features = [
    'Accept Or Reject Assignments',
    'Share Live Status Updates',
    'Update Required Job Info',
    'Chat With Operations Per Job',
  ];

  return (
    <LinearGradient
      colors={[Theme.Colors.primary, Theme.Colors.white, Theme.Colors.primary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={jobsStyle.container}
    >
      <ScrollView
        contentContainerStyle={jobsStyle.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={jobsStyle.logoSection}>
          <Text style={jobsStyle.logoText}>SANCTUARY</Text>
        </View>

        <View style={jobsStyle.welcomeContainer}>
          <Text style={jobsStyle.welcomeText}>
            Welcome Onboard {user?.name ?? 'Driver'}!
          </Text>
        </View>

        <Text style={jobsStyle.descriptionText}>
          We cross checked your details your are Driver / Tour Guide associated
          with Elite Transfers Barcelona..
        </Text>

        <View style={jobsStyle.readySection}>
          <Text style={jobsStyle.readyTitle}>You're Ready</Text>
          <Text style={jobsStyle.readyDescription}>
            You'll See Assigned Jobs Here As Soon As Operations Sends Them.
          </Text>
        </View>

        <View style={jobsStyle.canDoSection}>
          <Text style={jobsStyle.canDoTitle}>What You Can Do</Text>
          {features.map((feature, index) => (
            <View key={index} style={jobsStyle.featureItem}>
              <Text style={jobsStyle.checkmark}>✓</Text>
              <Text style={jobsStyle.featureText}>{feature}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={jobsStyle.goToJobsButton}
          onPress={() => {
            setHasSeenJobsScreen(true);
            navigation.replace('Dashboard');
          }}
        >
          <Text style={jobsStyle.goToJobsButtonText}>Go to jobs</Text>
        </TouchableOpacity>
      </ScrollView>
      <StartRotation/>
    </LinearGradient>
  );
};

export default Jobs;
