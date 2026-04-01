import {
  View,
  Text,
  ScrollView,
  Image,
  TextInput,
  Pressable,
  Switch,
  TouchableOpacity,
} from 'react-native';
import React, { useState, useEffect, useCallback } from 'react';
import { homeJobs } from './style';
import Icons from 'react-native-vector-icons/Feather';
import Theme from '../../lib/Theme.json';
import { scale } from '../../utils/responsive';
import LinearGradient from 'react-native-linear-gradient';
import profileImage from '../../assets/image/profile.png';
import AppIcons from '../../lib/NativeIcon';
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { getFriendlyErrorMessage } from '../../utils/toastHelper';
import { useUserStore } from '../../store/userStore';
import { meApi } from '../../api/authApi';
import { getJobsApi } from '../../api/jobsApi';
import { getImageUrl } from '../../utils/helper';
import {
  connectSocket,
  setJobCreatedListener,
  setJobUpdatedListener,
  setJobDeletedListener,
} from '../../lib/socketService';

const formatJobDateTime = datetimeStr => {
  if (!datetimeStr) return { date: '—', time: '—' };
  try {
    const d = new Date(datetimeStr);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const mins = String(d.getMinutes()).padStart(2, '0');
    return { date: `${day}/${month}`, time: `${hours}:${mins}` };
  } catch {
    return { date: '—', time: '—' };
  }
};

const getStatusColor = status => {
  const s = (status || '').toLowerCase();
  if (s.includes('awaiting') || s === 'draft') {
    return {
      badgeStyle: homeJobs.awaitingBadge,
      textStyle: homeJobs.awaitingBadgeText,
    };
  }
  if (s.includes('pending')) {
    return {
      badgeStyle: homeJobs.pendingBadge,
      textStyle: homeJobs.pendingBadgeText,
    };
  }
  if (s.includes('progress') || s.includes('active') || s === 'in_progress') {
    return {
      badgeStyle: homeJobs.inProgressBadge,
      textStyle: homeJobs.inProgressBadgeText,
    };
  }
  if (s.includes('arived') || s.includes('arrived')) {
    return {
      badgeStyle: homeJobs.arrivedBadge,
      textStyle: homeJobs.arrivedBadgeText,
    };
  }
  if (s.includes('completed')) {
    return {
      badgeStyle: homeJobs.completedBadge,
      textStyle: homeJobs.completedBadgeText,
    };
  }
  return {
    badgeStyle: homeJobs.defaultStatusBadge,
    textStyle: homeJobs.defaultStatusBadgeText,
  };
};

const filterJobsBySearch = (jobs, query) => {
  if (!query || typeof query !== 'string') return jobs;
  const q = query.trim().toLowerCase();
  if (!q) return jobs;
  return jobs.filter(job => {
    const title = (job.title || '').toLowerCase();
    const serviceType = (job.service_type || job.type || '').toLowerCase();
    const address = (job.pickup?.address || '').toLowerCase();
    const status = (job.status || '').toLowerCase();
    return (
      title.includes(q) ||
      serviceType.includes(q) ||
      address.includes(q) ||
      status.includes(q)
    );
  });
};

const JobCard = ({ job }) => {
  const navigation = useNavigation();
  const getJobIcon = type => {
    if (!type) return 'clock';
    if (type.includes('transfer') || type.includes('Transfer'))
      return 'briefcase';
    if (type.includes('tour') || type.includes('Tour')) return 'calendar';
    if (type.includes('activity') || type.includes('Activity')) return 'clock';
    return 'clock';
  };
  const { date, time } = formatJobDateTime(job.datetime);
  const timeStr = `${date} • ${time}`;
  const location = job.pickup?.address
    ? job.pickup.address.length > 18
      ? job.pickup.address.slice(0, 40) + '...'
      : job.pickup.address
    : '—';
  const passengerCount = job.job_passengers?.length ?? 0;
  const passengerStr = `${passengerCount} ${passengerCount !== 1 ? 's' : ''}`.trim();
  const statuses = job.status ? [job.status] : [];

  return (
    <Pressable
      style={({ pressed }) => [
        homeJobs.jobCard,
        pressed && { opacity: 0.92 },
      ]}
      onPress={() =>
        navigation.navigate('WithOutBottomTabs', {
          screen: 'JobDetailScreen',
          params: { jobId: job.id },
        })
      }
    >
      <View style={homeJobs.jobCardContent}>
        <View style={homeJobs.jobCardIcon}>
          <Icons
            name={getJobIcon(job.service_type || job.type)}
            size={scale(22)}
            color={Theme.Colors.secondary}
          />
        </View>
        <View style={homeJobs.jobCardTextSection}>
          <View style={homeJobs.jobCardHeader}>
            <View style={{ flex: 1 }}>
              <Text style={homeJobs.jobTitle}>{job.title ?? '—'}</Text>
              <Text style={homeJobs.jobSubtitle}>
                {job.service_type ?? job.type ?? '—'}
              </Text>
            </View>
            {job.isNew && (
              <View style={{ flexDirection: 'row' }}>
                <View style={homeJobs.newBadge}>
                  <Text style={homeJobs.newBadgeText}>NEW</Text>
                </View>
              </View>
            )}
            <Icons
              name="chevron-right"
              size={scale(22)}
              color={Theme.Colors.secondary}
            />
          </View>

          <View style={homeJobs.jobDetailCellsWrap}>
            <View style={homeJobs.jobDetailRow1}>
              <View style={[homeJobs.jobDetailCell, homeJobs.jobDetailCellHalf]}>
                <AppIcons.clock
                  size={16}
                  color={Theme.Colors.black}
                  disabled={true}
                />
                <Text style={homeJobs.jobDetailText} numberOfLines={1}>
                  {timeStr}
                </Text>
              </View>
              <View style={[homeJobs.jobDetailCell, homeJobs.jobDetailCellHalf]}>
                <AppIcons.userProfile
                  size={16}
                  color={Theme.Colors.black}
                  disabled={true}
                />
                <Text style={homeJobs.jobDetailText}>{passengerStr} Passenger</Text>
              </View>
            </View>
            <View style={[homeJobs.jobDetailCell, homeJobs.jobDetailCellFull]}>
              <AppIcons.locationDot
                size={16}
                color={Theme.Colors.black}
                disabled={true}
              />
              <Text style={homeJobs.jobDetailText} numberOfLines={1}>
                {location}
              </Text>
            </View>
          </View>

          {statuses.length > 0 && (
            <View style={homeJobs.jobStatus}>
              {statuses.map((status, index) => {
                const { badgeStyle, textStyle } = getStatusColor(status);
                return (
                  <View key={index} style={[homeJobs.statusBadge, badgeStyle]}>
                    <Text style={[homeJobs.statusBadgeText, textStyle]}>
                      {status}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
};

const HomeJobs = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [searchQuery, setSearchQuery] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [upcomingJobs, setUpcomingJobs] = useState([]);
  const [completedJobs, setCompletedJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const user = useUserStore(s => s.user);
  const setMeResponse = useUserStore(s => s.setMeResponse);
  const refreshHomeJobsTrigger = useUserStore(s => s.refreshHomeJobsTrigger);
  const setRefreshHomeJobsTrigger = useUserStore(
    s => s.setRefreshHomeJobsTrigger,
  );

  useEffect(() => {
    let cancelled = false;
    const fetchMe = async () => {
      try {
        const { data } = await meApi();
        if (!cancelled && data?.success && data?.payload) {
          setMeResponse(data.payload);
        }
      } catch (err) {
        if (!cancelled && err?.response?.status !== 401) {
          Toast.show({
            type: 'error',
            text1: getFriendlyErrorMessage(err, 'We couldn’t load your profile. Please try again.'),
          });
        }
      }
    };
    fetchMe();
    return () => {
      cancelled = true;
    };
  }, [setMeResponse]);

  const fetchJobs = async () => {
    setJobsLoading(true);
    try {
      const { data } = await getJobsApi();
      const records =
        data?.success && data?.payload?.records ? data.payload.records : [];
      const completed = records.filter(r => r.status === 'completed');
      const upcoming = records.filter(r => r.status !== 'completed');
      setCompletedJobs(completed);
      setUpcomingJobs(upcoming);
    } catch (err) {
      if (err?.response?.status !== 401) {
        Toast.show({
          type: 'error',
          text1: getFriendlyErrorMessage(err, 'We couldn’t load your jobs. Please pull to refresh.'),
        });
      }
    } finally {
      setJobsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  useEffect(() => {
    const activeTabParam = route.params?.activeTab;
    const refreshJobs = route.params?.refreshJobs;
    if (activeTabParam === 'completed') setActiveTab('completed');
    if (refreshJobs) {
      fetchJobs();
      navigation.setParams({ refreshJobs: undefined });
    }
  }, [route.params?.activeTab, route.params?.refreshJobs]);

  useFocusEffect(
    React.useCallback(() => {
      if (refreshHomeJobsTrigger > 0) {
        fetchJobs();
        setRefreshHomeJobsTrigger(0);
      }
    }, [refreshHomeJobsTrigger]),
  );

  useEffect(() => {
    connectSocket();
    setJobCreatedListener(payload => {
      const job = payload?.job ?? payload;
      if (!job?.id) return;
      setUpcomingJobs(prev => [job, ...prev]);
    });
    setJobUpdatedListener(payload => {
      const job = payload?.job ?? payload;
      if (!job?.id) return;
      const id = job.id;
      const isCompleted = (job.status || '').toLowerCase() === 'completed';
      setUpcomingJobs(prev =>
        prev.filter(j => j.id !== id).concat(isCompleted ? [] : [job]),
      );
      setCompletedJobs(prev =>
        prev.filter(j => j.id !== id).concat(isCompleted ? [job] : []),
      );
    });
    setJobDeletedListener(payload => {
      const id = payload?.id ?? payload?.job?.id ?? payload?.job;
      if (id == null) return;
      setUpcomingJobs(prev => prev.filter(j => j.id !== id));
      setCompletedJobs(prev => prev.filter(j => j.id !== id));
    });
    return () => {
      setJobCreatedListener(null);
      setJobUpdatedListener(null);
      setJobDeletedListener(null);
    };
  }, []);

  const filteredUpcoming = filterJobsBySearch(upcomingJobs, searchQuery);
  const filteredCompleted = filterJobsBySearch(completedJobs, searchQuery);

  return (
    <LinearGradient
      colors={[Theme.Colors.primary, Theme.Colors.white, Theme.Colors.primary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={homeJobs.container}
    >
      <ScrollView
        contentContainerStyle={homeJobs.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={homeJobs.headerSection}>
          <View style={homeJobs.userProfileSection}>
            <Image
              source={
                getImageUrl(user?.image)
                  ? { uri: getImageUrl(user.image) }
                  : profileImage
              }
              style={homeJobs.profileImage}
            />
            <View style={homeJobs.userInfoSection}>
              <Text style={homeJobs.userName}>{user?.name ?? 'User'}</Text>
              <Text style={homeJobs.userRole}>
                {user?.role?.name ?? 'Driver'}
              </Text>
            </View>
          </View>
          {/* <View style={homeJobs.statusSection}>
            <Switch
              value={isActive}
              onValueChange={setIsActive}
              trackColor={{
                false: Theme.Colors.primary,
                true: Theme.Colors.secondary,
              }}
              thumbColor={
                isActive ? Theme.Colors.primary : Theme.Colors.secondary
              }
              style={homeJobs.switch}
            />
            <Text
              style={[
                homeJobs.activeStatus,
                { color: isActive ? '#4caf50' : Theme.Colors.secondary },
              ]}
            >
              {isActive ? 'Active' : 'Inactive'}
            </Text>
          </View> */}
        </View>

        <View style={homeJobs.partnerSection}>
          <View style={homeJobs.partnerHeader}>
            <View style={homeJobs.partnerIconContainer}>
              {user?.creator?.image && getImageUrl(user.creator.image) ? (
                <Image
                  source={{ uri: getImageUrl(user.creator.image) }}
                  style={{
                    width: scale(36),
                    height: scale(36),
                    borderRadius: scale(18),
                  }}
                  resizeMode="cover"
                />
              ) : (
                <Icons name="user" size={scale(20)} color={Theme.Colors.white} />
              )}
            </View>
            <Text style={homeJobs.partnerTitle}>
              {user?.creator?.name ?? 'Partner Account'}
            </Text>
          </View>
          {user?.creator?.company_name ? (
            <Text style={homeJobs.partnerName}>{user.creator.company_name}</Text>
          ) : null}

          <Text style={homeJobs.searchTitle}>Search Recent..</Text>
          <View style={homeJobs.searchInput}>
            <TextInput
              style={homeJobs.searchInputText}
              placeholder="Search jobs.."
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            <AppIcons.search
              size={scale(22)}
              color={Theme.Colors.white}
              disabled={true}
            />
          </View>
        </View>

        <View style={homeJobs.tabsContainer}>
          <Pressable
            style={[
              homeJobs.tab,
              activeTab === 'upcoming' && homeJobs.activeTab,
            ]}
            onPress={() => setActiveTab('upcoming')}
          >
            <Text
              style={[
                homeJobs.tabText,
                activeTab === 'upcoming' && homeJobs.activeTabText,
              ]}
            >
              Upcoming Jobs
            </Text>
          </Pressable>
          <Pressable
            style={[
              homeJobs.tab,
              activeTab === 'completed' && homeJobs.activeTab,
            ]}
            onPress={() => setActiveTab('completed')}
          >
            <Text
              style={[
                homeJobs.tabText,
                activeTab === 'completed' && homeJobs.activeTabText,
              ]}
            >
              Completed Jobs
            </Text>
          </Pressable>
          <TouchableOpacity
            style={homeJobs.refreshButton}
            onPress={fetchJobs}
            disabled={jobsLoading}
          >
            <Icons
              name="refresh-ccw"
              size={scale(20)}
              color={Theme.Colors.white}
            />
          </TouchableOpacity>
        </View>

        {activeTab === 'upcoming' && (
          <>
            {jobsLoading ? (
              <View
                style={{ paddingVertical: scale(40), alignItems: 'center' }}
              >
                <Text
                  style={{ color: Theme.Colors.secondary, fontSize: scale(16) }}
                >
                  Loading jobs...
                </Text>
              </View>
            ) : filteredUpcoming.length > 0 ? (
              filteredUpcoming.map(job => <JobCard key={job.id} job={job} />)
            ) : (
              <View
                style={{
                  paddingVertical: scale(60),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{ color: Theme.Colors.secondary, fontSize: scale(16) }}
                >
                  {searchQuery.trim()
                    ? 'No upcoming jobs match your search'
                    : 'No upcoming jobs'}
                </Text>
              </View>
            )}
          </>
        )}
        {activeTab === 'completed' && (
          <>
            {jobsLoading ? (
              <View
                style={{ paddingVertical: scale(40), alignItems: 'center' }}
              >
                <Text
                  style={{ color: Theme.Colors.secondary, fontSize: scale(16) }}
                >
                  Loading jobs...
                </Text>
              </View>
            ) : filteredCompleted.length > 0 ? (
              filteredCompleted.map(job => <JobCard key={job.id} job={job} />)
            ) : (
              <View
                style={{
                  paddingVertical: scale(60),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{ color: Theme.Colors.secondary, fontSize: scale(16) }}
                >
                  {searchQuery.trim()
                    ? 'No completed jobs match your search'
                    : 'No completed jobs yet'}
                </Text>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </LinearGradient>
  );
};

export default HomeJobs;
