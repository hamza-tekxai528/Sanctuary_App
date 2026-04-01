import {
  View,
  Text,
  ScrollView,
  Pressable,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import React, { useState, useEffect, useCallback } from 'react';
import Icons from 'react-native-vector-icons/Feather';
import Theme from '../../../lib/Theme.json';
import { scale, verticalScale } from '../../../utils/responsive';
import { useNavigation, useRoute } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { getFriendlyErrorMessage } from '../../../utils/toastHelper';
import { jobDetailStyles } from './style';
import BriefingSection from './BriefingSection';
import LocationsSection from './LocationsSection';
import AttachmentsSection from './AttachmentsSection';
import CollaboratorsSection from './CollaboratorsSection';
import JobChatSection from './JobChatSection';
import MyDetailsSection from './MyDetailsSection';
import PassengerSection from './PassengerSection';
import RejectJobModal from './RejectJobModal';
import LinearGradient from 'react-native-linear-gradient';
import { getJobByIdApi } from '../../../api/jobsApi';

const formatJobDetailDateTime = datetimeStr => {
  if (!datetimeStr) return '—';
  try {
    const d = new Date(datetimeStr);
    const options = {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    };
    return d.toLocaleDateString('en-US', options);
  } catch {
    return '—';
  }
};

const JobDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const jobId = route.params?.jobId;
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(!!jobId);
  const [expandedSection, setExpandedSection] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  useEffect(() => {
    if (!jobId) return;
    let cancelled = false;
    const fetch = async () => {
      try {
        const { data } = await getJobByIdApi(jobId);
        if (cancelled) return;
        if (data?.success && data?.payload) setJob(data.payload);
      } catch (err) {
        if (!cancelled && err?.response?.status !== 401) {
          Toast.show({
            type: 'error',
            text1: getFriendlyErrorMessage(err, 'We couldn’t load this job. Please try again.'),
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetch();
    return () => {
      cancelled = true;
    };
  }, [jobId]);

  const refetchJob = useCallback(async () => {
    if (!jobId) return;
    try {
      const { data } = await getJobByIdApi(jobId);
      if (data?.success && data?.payload) setJob(data.payload);
    } catch (_) {}
  }, [jobId]);

  const toggleSection = section => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const SectionCard = ({ icon, title, subtitle, sectionKey, children }) => (
    <View style={jobDetailStyles.sectionCard}>
      <Pressable
        style={jobDetailStyles.sectionHeader}
        onPress={() => toggleSection(sectionKey)}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: scale(12),
            flex: 1,
          }}
        >
          <Icons name={icon} size={scale(20)} color={Theme.Colors.secondary} />
          <View style={{ flexDirection: 'column', gap: scale(6) }}>
            <Text style={jobDetailStyles.sectionTitle}>{title}</Text>
            {subtitle && (
              <Text style={jobDetailStyles.sectionSubtitle}>{subtitle}</Text>
            )}
          </View>
        </View>
        <Icons
          name={expandedSection === sectionKey ? 'chevron-up' : 'chevron-down'}
          size={scale(20)}
          color={Theme.Colors.secondary}
        />
      </Pressable>
      {expandedSection === sectionKey && (
        <View style={jobDetailStyles.sectionContent}>{children}</View>
      )}
    </View>
  );

  const passengerCount = job?.job_passengers?.length ?? 0;
  const attachmentCount = job?.job_attachments?.length ?? 0;
  const collaboratorCount = (job?.job_collaborators?.length ?? 0) + (job?.job_partners?.length ?? 0);

  if (jobId && loading) {
    return (
      <LinearGradient
        colors={[
          Theme.Colors.primary,
          Theme.Colors.white,
          Theme.Colors.primary,
        ]}
        style={jobDetailStyles.container}
      >
        <View style={jobDetailStyles.header}>
          <Pressable
            style={jobDetailStyles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Icons
              name="arrow-left"
              size={scale(24)}
              color={Theme.Colors.secondary}
            />
          </Pressable>
          <Text style={jobDetailStyles.headerText}>Back</Text>
        </View>
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        >
          <ActivityIndicator size="large" color={Theme.Colors.secondary} />
          <Text style={{ marginTop: scale(12), color: Theme.Colors.secondary }}>
            Loading job...
          </Text>
        </View>
      </LinearGradient>
    );
  }

  const displayJob = job || {};

  return (
    <LinearGradient
      colors={[Theme.Colors.primary, Theme.Colors.white, Theme.Colors.primary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={jobDetailStyles.container}
    >
      <View style={jobDetailStyles.header}>
        <Pressable
          style={jobDetailStyles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icons
            name="arrow-left"
            size={scale(24)}
            color={Theme.Colors.secondary}
          />
        </Pressable>
        <Text style={jobDetailStyles.headerText}>Back</Text>
      </View>

      <ScrollView
        contentContainerStyle={jobDetailStyles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={jobDetailStyles.jobTitle}>{displayJob.title ?? '—'}</Text>
        <Text style={jobDetailStyles.jobSubtitle}>
          {displayJob.service_type ?? '—'}
        </Text>

        {displayJob.status && (
          <View style={jobDetailStyles.badgeContainer}>
            <View style={jobDetailStyles.badge}>
              <Text style={jobDetailStyles.badgeText}>{displayJob.status}</Text>
            </View>
          </View>
        )}

        <View
          style={{
            flexDirection: 'row',
            gap: scale(22),
            paddingVertical: verticalScale(8),
          }}
        >
          <View style={jobDetailStyles.jobInfoRow}>
            <Icons
              name="clock"
              size={scale(18)}
              color={Theme.Colors.secondary}
            />
            <Text style={jobDetailStyles.jobInfoText}>
              {formatJobDetailDateTime(displayJob.datetime)}
            </Text>
          </View>
          <View style={jobDetailStyles.jobInfoRow}>
            <Icons
              name="users"
              size={scale(18)}
              color={Theme.Colors.secondary}
            />
            <Text style={jobDetailStyles.jobInfoText}>
              {passengerCount} Passenger{passengerCount !== 1 ? 's' : ''}
            </Text>
          </View>
        </View>

        <SectionCard icon="clipboard" title="Briefing" sectionKey="briefing">
          <BriefingSection job={displayJob} />
        </SectionCard>

        <SectionCard
          icon="users"
          title="Passengers"
          subtitle={`(${passengerCount})`}
          sectionKey="passengers"
        >
          <PassengerSection job={displayJob} onJobUpdated={refetchJob} />
        </SectionCard>

        <SectionCard
          icon="map-pin"
          title="Locations"
          subtitle="(2)"
          sectionKey="locations"
        >
          <LocationsSection job={displayJob} />
        </SectionCard>

        <SectionCard
          icon="paperclip"
          title="Attachments"
          subtitle={`(${attachmentCount})`}
          sectionKey="attachments"
        >
          <AttachmentsSection job={displayJob} />
        </SectionCard>

        <SectionCard
          icon="users"
          title="Chat with Collaborators"
          subtitle={
            collaboratorCount ? `${collaboratorCount} people assigned` : ''
          }
          sectionKey="collaborators"
        >
          <CollaboratorsSection job={displayJob} />
        </SectionCard>

      

        <SectionCard icon="edit" title="My Details" sectionKey="details">
          <MyDetailsSection job={displayJob} />
        </SectionCard>
      </ScrollView>

      {(job?.status || '').toLowerCase() !== 'completed' && (
        <View style={jobDetailStyles.buttonContainer}>
          <TouchableOpacity
            style={{
              flex: 1,
              backgroundColor: Theme.Colors.secondary,
              paddingVertical: verticalScale(14),
              paddingHorizontal: scale(16),
              borderRadius: scale(25),
              justifyContent: 'center',
              alignItems: 'center',
              flexDirection: 'row',
              gap: scale(8),
            }}
            onPress={() =>
              navigation.navigate('WithOutBottomTabs', {
                screen: 'UpdateStatusScreen',
                params: { jobId: job?.id ?? jobId, jobTitle: job?.title },
              })
            }
          >
            <Text
              style={{
                fontSize: scale(16),
                fontWeight: '600',
                color: Theme.Colors.white,
              }}
            >
              Update Status
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <RejectJobModal
        visible={showRejectModal}
        onClose={() => setShowRejectModal(false)}
        onConfirm={reason => {
          setShowRejectModal(false);
          navigation.goBack();
        }}
      />
    </LinearGradient>
  );
};

export default JobDetailScreen;
