import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  ActivityIndicator,
  Image,
  TouchableOpacity,
} from 'react-native';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Icons from 'react-native-vector-icons/Feather';
import Theme from '../../../lib/Theme.json';
import { scale } from '../../../utils/responsive';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ChatScreenStyles } from './style';
import LinearGradient from 'react-native-linear-gradient';
import Toast from 'react-native-toast-message';
import { useUserStore } from '../../../store/userStore';
import { postChatApi, getChatMessagesApi } from '../../../api/chatApi';
import {
  connectSocket,
  setNewMessageListener,
  setMessageCountAlertListener,
} from '../../../lib/socketService';
import { launchImageLibrary } from 'react-native-image-picker';
import { getImageUrl } from '../../../utils/helper';

const formatMessageTime = (dateStr) => {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
};

const mapRecordToMessage = (record, currentUserId) => {
  const senderId = record?.user_id ?? record?.sender_id ?? record?.userId;
  const content = record?.content ?? record?.text ?? '';
  const isReceived = senderId != null && String(senderId) !== String(currentUserId);
  const attachmentObj = record?.attachment ?? record?.attachments?.[0];
  return {
    id: record?.id ?? record?.created_at ?? Math.random(),
    text: content,
    time: formatMessageTime(record?.sent_at ?? record?.created_at ?? record?.createdAt),
    isReceived,
    attachment: attachmentObj,
  };
};

const ChatScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const jobId = route.params?.jobId;
  const userId = route.params?.userId;
  const userName = route.params?.userName ?? 'Chat';
  const currentUser = useUserStore((s) => s.user);
  const currentUserId = currentUser?.id;
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(!!userId);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const [conversationId, setConversationId] = useState(null);
  const [attachment, setAttachment] = useState(null);
  const scrollRef = useRef(null);

  const fetchMessages = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const { data } = await getChatMessagesApi(userId);      
      const records = data?.data?.records ?? data?.payload?.records ?? [];
      const list = Array.isArray(records)
        ? records.map((r) => mapRecordToMessage(r, currentUserId))
        : [];
      setMessages(list);
      const cId = data?.data?.conversationId ?? data?.payload?.conversationId;
      if (cId != null) setConversationId(cId);
    } catch (err) {
      if (err?.response?.status !== 401) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: err?.response?.data?.message ?? err?.message ?? 'Failed to load messages',
        });
      }
    } finally {
      setLoading(false);
    }
  }, [userId, currentUserId]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  useEffect(() => {
    connectSocket().catch(() => {});
  }, []);

  useEffect(() => {
    const onNewMessage = (payload) => {
      const convId = payload?.conversationId ?? payload?.conversation_id;
      const msgUserId = payload?.user_id ?? payload?.sender_id ?? payload?.userId;
      const belongsToThisChat =
        convId != null && conversationId != null
          ? String(convId) === String(conversationId)
          : msgUserId != null && String(msgUserId) === String(userId);
      if (!belongsToThisChat && conversationId != null) return;
      const mapped = mapRecordToMessage(
        {
          ...payload,
          user_id: msgUserId,
          content: payload?.content ?? payload?.text,
          created_at: payload?.created_at ?? payload?.createdAt,
        },
        currentUserId,
      );
      setMessages((prev) => [...prev, mapped]);
    };
    setNewMessageListener(onNewMessage);
    return () => setNewMessageListener(null);
  }, [conversationId, userId, currentUserId]);

  useEffect(() => {
    const onCountAlert = (data) => {
      if (__DEV__ && data) {
        console.log('Message count alert:', data?.unseenCount, data?.lastMessage);
      }
    };
    setMessageCountAlertListener(onCountAlert);
    return () => setMessageCountAlertListener(null);
  }, []);

  const scrollToEnd = useCallback(() => {
    setTimeout(() => {
      scrollRef.current?.scrollToEnd?.({ animated: true });
    }, 100);
  }, []);

  useEffect(() => {
    if (messages.length) scrollToEnd();
  }, [messages.length, scrollToEnd]);

  const pickImage = useCallback(() => {
    launchImageLibrary(
      { mediaType: 'photo', quality: 0.8, selectionLimit: 1 },
      (res) => {
        if (res.didCancel || !res.assets?.[0]) return;
        const asset = res.assets[0];
        setAttachment({
          uri: asset.uri,
          type: asset.type ?? 'image/jpeg',
          fileName: asset.fileName ?? 'image.jpg',
        });
      },
    );
  }, []);

  const sendMessage = useCallback(async () => {
    const text = (message || '').trim();
    if (!text && !attachment) return;
    if (!userId || !jobId) {
      Toast.show({ type: 'error', text1: 'Missing job or user' });
      return;
    }
    setSending(true);
    try {
      const formData = new FormData();
      formData.append('content', text || ' ');
      const userIdsArray = [Number(userId)];
      userIdsArray.forEach((id, index) => {
        formData.append(`userIds[${index}]`, String(id));
      });
      formData.append('jobId', String(jobId));
      if (attachment?.uri) {
        formData.append('attachments', {
          uri: attachment.uri,
          type: attachment.type ?? 'image/jpeg',
          name: attachment.fileName ?? 'image.jpg',
        });
      }
      const { data } = await postChatApi(formData);

      if (data?.success !== false) {
        setMessage('');
        setAttachment(null);
        const record = data?.payload?.record ?? data?.data?.record;
        const sent = mapRecordToMessage(
          record
            ? { ...record, sender_id: currentUserId, user_id: currentUserId }
            : {
                id: data?.payload?.id ?? data?.data?.id,
                content: text,
                created_at: new Date().toISOString(),
                user_id: currentUserId,
              },
          currentUserId,
        );
        setMessages((prev) => [...prev, sent]);
        scrollToEnd();
      } else {
        Toast.show({
          type: 'error',
          text1: data?.message ?? 'Failed to send',
        });
      }
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: err?.response?.data?.message ?? err?.message ?? 'Failed to send',
      });
    } finally {
      setSending(false);
    }
  }, [message, attachment, userId, jobId, currentUserId, scrollToEnd]);

  if (!userId) {
    return (
      <LinearGradient
        colors={[Theme.Colors.primary, Theme.Colors.white, Theme.Colors.primary]}
        style={ChatScreenStyles.container}
      >
        <View style={ChatScreenStyles.header}>
          <Pressable onPress={() => navigation.goBack()}>
            <Icons name="arrow-left" size={scale(24)} color={Theme.Colors.secondary} />
          </Pressable>
          <Text style={ChatScreenStyles.headerTitle}>Chat</Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: Theme.Colors.secondary }}>Open a chat from collaborators.</Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={[Theme.Colors.primary, Theme.Colors.white, Theme.Colors.primary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={ChatScreenStyles.container}
    >
      <View style={ChatScreenStyles.header}>
        <Pressable onPress={() => navigation.goBack()} style={{ padding: scale(4) }}>
          <Icons name="arrow-left" size={scale(24)} color={Theme.Colors.secondary} />
        </Pressable>
        <Text style={[ChatScreenStyles.headerTitle, { flex: 1 }]} numberOfLines={1}>
          {userName}
        </Text>
      </View>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={Theme.Colors.secondary} />
          <Text style={{ color: Theme.Colors.secondary, marginTop: scale(12) }}>
            Loading messages...
          </Text>
        </View>
      ) : (
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={ChatScreenStyles.messagesContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {messages.map((msg) => (
            <View
              key={msg.id}
              style={[
                ChatScreenStyles.messageBubbleContainer,
                msg.isReceived ? ChatScreenStyles.receivedContainer : ChatScreenStyles.sentContainer,
              ]}
            >
              <View
                style={[
                  ChatScreenStyles.messageBubble,
                  msg.isReceived ? ChatScreenStyles.receivedBubble : ChatScreenStyles.sentBubble,
                ]}
              >
                {msg.attachment ? (() => {
                  const uri = msg.attachment?.file_url
                    ? getImageUrl(msg.attachment.file_url)
                    : typeof msg.attachment === 'string'
                      ? getImageUrl(msg.attachment)
                      : msg.attachment?.uri;
                  return uri ? (
                    <Image
                      source={{ uri }}
                      style={{ width: scale(200), height: scale(160), borderRadius: scale(8), marginBottom: scale(4) }}
                      resizeMode="cover"
                    />
                  ) : null;
                })() : null}
                <Text
                  style={[
                    ChatScreenStyles.messageText,
                    msg.isReceived ? ChatScreenStyles.receivedText : ChatScreenStyles.sentText,
                  ]}
                >
                  {msg.text}
                </Text>
                <Text
                  style={[
                    ChatScreenStyles.messageTime,
                    msg.isReceived ? ChatScreenStyles.receivedTime : ChatScreenStyles.sentTime,
                  ]}
                >
                  {msg.time}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      <View style={ChatScreenStyles.inputContainer}>
        <TouchableOpacity onPress={pickImage} style={{ padding: scale(8), justifyContent: 'center' }}>
          <Icons name="image" size={scale(22)} color={Theme.Colors.secondary} />
        </TouchableOpacity>
        {attachment?.uri ? (
          <View style={{ marginRight: scale(8), position: 'relative' }}>
            <Image
              source={{ uri: attachment.uri }}
              style={{ width: scale(44), height: scale(44), borderRadius: scale(8) }}
              resizeMode="cover"
            />
            <Pressable
              onPress={() => setAttachment(null)}
              style={{
                position: 'absolute',
                top: -4,
                right: -4,
                backgroundColor: Theme.Colors.secondary,
                borderRadius: scale(10),
                width: scale(20),
                height: scale(20),
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Icons name="x" size={scale(12)} color={Theme.Colors.white} />
            </Pressable>
          </View>
        ) : null}
        <TextInput
          style={ChatScreenStyles.input}
          placeholder="Type a message..."
          placeholderTextColor="#999"
          value={message}
          onChangeText={setMessage}
          multiline
          maxLength={2000}
          editable={!sending}
        />
        <Pressable
          style={[ChatScreenStyles.sendButton, sending && { opacity: 0.6 }]}
          onPress={sendMessage}
          disabled={sending}
        >
          {sending ? (
            <ActivityIndicator size="small" color={Theme.Colors.white} />
          ) : (
            <Icons name="send" size={scale(20)} color={Theme.Colors.white} />
          )}
        </Pressable>
      </View>
    </LinearGradient>
  );
};

export default ChatScreen;
