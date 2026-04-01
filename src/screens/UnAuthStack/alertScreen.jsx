import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import React, { useState, useCallback, useMemo } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { allertStyle } from './style';
import Theme from '../../lib/Theme.json';
import LinearGradient from 'react-native-linear-gradient';
import { scale } from '../../utils/responsive';
import Icons from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { getFriendlyErrorMessage } from '../../utils/toastHelper';
import {
  getNotificationsApi,
  getUnreadCountApi,
  markAllNotificationsReadApi,
  deleteNotificationApi,
} from '../../api/notificationsApi';
import { useUserStore } from '../../store/userStore';

const formatNotificationDate = (dateStr) => {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    return d.toLocaleString(undefined, {
      month: 'numeric',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
};

const getAlertIcon = (type) => {
  if (!type) return 'bell';
  const t = (type || '').toLowerCase();
  if (t.includes('job')) return 'briefcase';
  if (t.includes('message')) return 'message-circle';
  if (t.includes('update') || t.includes('status')) return 'refresh-cw';
  return 'bell';
};

const parseAppActionJobId = (appAction) => {
  if (!appAction || typeof appAction !== 'string') return null;
  const match = appAction.match(/jobs\/(\d+)/);
  return match ? match[1] : null;
};

const AlertScreen = () => {
  const navigation = useNavigation();
  const setNotificationsUnreadCount = useUserStore((s) => s.setNotificationsUnreadCount);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [markingAllRead, setMarkingAllRead] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const { data } = await getNotificationsApi();
      const records =
        data?.success && data?.payload?.records ? data.payload.records : [];
      setNotifications(Array.isArray(records) ? records : []);
    } catch (err) {
      if (err?.response?.status !== 401) {
        Toast.show({
          type: 'error',
          text1: getFriendlyErrorMessage(err, 'We couldn’t load notifications. Pull down to try again.'),
        });
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const { data } = await getUnreadCountApi();
      if (data?.success && data?.payload?.unread_count != null) {
        setNotificationsUnreadCount(data.payload.unread_count);
      }
    } catch (_) {}
  }, [setNotificationsUnreadCount]);

  const loadAll = useCallback(async () => {
    await Promise.all([fetchNotifications(), fetchUnreadCount()]);
  }, [fetchNotifications, fetchUnreadCount]);

  useFocusEffect(
    useCallback(() => {
      loadAll();
    }, [loadAll]),
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadAll();
  }, [loadAll]);

  const handleMarkAllRead = useCallback(async () => {
    setMarkingAllRead(true);
    try {
      const { data } = await markAllNotificationsReadApi();
      if (data?.success !== false) {
        setNotificationsUnreadCount(0);
        setNotifications((prev) =>
          prev.map((n) => ({ ...n, is_read: true })),
        );
        Toast.show({
          type: 'success',
          text1: 'All marked as read',
          text2: data?.message ?? 'All notifications have been marked as read.',
        });
      } else {
        Toast.show({
          type: 'error',
          text1: data?.message && data.message.length < 80 ? data.message : 'We couldn’t mark all as read. Please try again.',
        });
      }
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: getFriendlyErrorMessage(err, 'We couldn’t mark all as read. Please try again.'),
      });
    } finally {
      setMarkingAllRead(false);
    }
  }, [setNotificationsUnreadCount]);

  const handleDelete = useCallback(
    async (notification) => {
      const id = notification?.id;
      if (id == null) return;
      setDeletingId(id);
      try {
        await deleteNotificationApi(id);
        const wasUnread = !notification.is_read;
        setNotifications((prev) => prev.filter((n) => n.id !== id));
        if (wasUnread) {
          setNotificationsUnreadCount(
            useUserStore.getState().notificationsUnreadCount - 1,
          );
        }
        Toast.show({ type: 'success', text1: 'Notification removed.' });
      } catch (err) {
        Toast.show({
          type: 'error',
          text1: getFriendlyErrorMessage(err, 'We couldn’t remove this notification. Please try again.'),
        });
      } finally {
        setDeletingId(null);
      }
    },
    [setNotificationsUnreadCount],
  );

  const handlePressNotification = useCallback(
    (notification) => {
      const jobId = parseAppActionJobId(notification?.app_action);
      if (jobId) {
        navigation.navigate('WithOutBottomTabs', {
          screen: 'JobDetailScreen',
          params: { jobId: Number(jobId) },
        });
      }
    },
    [navigation],
  );

  const AlertCard = ({ notification }) => {
    const subject = notification?.data?.subject ?? 'Notification';
    const detail = notification?.data?.detail ?? '';
    const isRead = !!notification?.is_read;
    const isDeleting = deletingId === notification?.id;

    return (
      <Pressable
        onPress={() => handlePressNotification(notification)}
        style={[
          allertStyle.alertCard,
          isRead ? allertStyle.alertCardRead : allertStyle.alertCardUnread,
        ]}
      >
        <View style={allertStyle.iconContainer}>
          <Icons
            name={getAlertIcon(notification?.type)}
            size={scale(24)}
            color={Theme.Colors.secondary}
          />
        </View>
        <View style={allertStyle.alertContent}>
          <Text style={allertStyle.alertTitle}>{subject}</Text>
          <Text style={allertStyle.alertDescription} numberOfLines={2}>
            {detail}
          </Text>
          <Text style={allertStyle.alertTimestamp}>
            {formatNotificationDate(notification?.created_at)}
          </Text>
        </View>
        {!isRead && <View style={allertStyle.newDot} />}
        <TouchableOpacity
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          onPress={() => handleDelete(notification)}
          disabled={isDeleting}
          style={{ padding: scale(8), marginLeft: scale(4) }}
        >
          {isDeleting ? (
            <ActivityIndicator size="small" color={Theme.Colors.secondary} />
          ) : (
            <Icons name="trash-2" size={scale(20)} color={Theme.Colors.secondary} />
          )}
        </TouchableOpacity>
      </Pressable>
    );
  };

  const hasUnread = notifications.some((n) => !n.is_read);

  const sortedNotifications = useMemo(() => {
    return [...notifications].sort((a, b) => {
      const aRead = !!a.is_read;
      const bRead = !!b.is_read;
      if (aRead !== bRead) return aRead ? 1 : -1;
      const dateA = new Date(a.created_at || 0).getTime();
      const dateB = new Date(b.created_at || 0).getTime();
      return dateB - dateA;
    });
  }, [notifications]);

  return (
    <LinearGradient
      colors={[Theme.Colors.primary, Theme.Colors.white, Theme.Colors.primary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={allertStyle.container}
    >
      <ScrollView
        contentContainerStyle={allertStyle.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Theme.Colors.secondary}
          />
        }
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Text style={allertStyle.header}>ALERTS</Text>
          {notifications.length > 0 && (
            <TouchableOpacity
              onPress={handleMarkAllRead}
              disabled={markingAllRead || !hasUnread}
              style={{
                paddingVertical: scale(8),
                paddingHorizontal: scale(14),
                backgroundColor:
                  hasUnread && !markingAllRead
                    ? Theme.Colors.secondary
                    : '#999',
                borderRadius: scale(8),
                marginTop:40
              }}
            >
              {markingAllRead ? (
                <ActivityIndicator size="small" color={Theme.Colors.white} />
              ) : (
                <Text
                  style={{
                    color: Theme.Colors.white,
                    fontSize: scale(12),
                    fontWeight: '600',
                  }}
                >
                  Mark all read
                </Text>
              )}
            </TouchableOpacity>
          )}
        </View>

        {loading ? (
          <View style={{ paddingVertical: scale(40), alignItems: 'center' }}>
            <ActivityIndicator size="large" color={Theme.Colors.secondary} />
            <Text
              style={{
                color: Theme.Colors.secondary,
                fontSize: scale(14),
                marginTop: scale(12),
              }}
            >
              Loading notifications...
            </Text>
          </View>
        ) : notifications.length === 0 ? (
          <View
            style={{
              paddingVertical: scale(60),
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icons name="bell-off" size={scale(48)} color="#999" />
            <Text
              style={{
                color: Theme.Colors.secondary,
                fontSize: scale(16),
                marginTop: scale(16),
              }}
            >
              No notifications yet
            </Text>
          </View>
        ) : (
          <View style={allertStyle.alertsContainer}>
            {sortedNotifications.map((n) => (
              <AlertCard key={n.id} notification={n} />
            ))}
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
};

export default AlertScreen;
