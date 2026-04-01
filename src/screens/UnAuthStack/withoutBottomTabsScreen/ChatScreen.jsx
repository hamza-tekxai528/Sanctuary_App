import {
  View,
  Text,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Image,
  TouchableOpacity,
  InteractionManager,
  Linking,
  Modal,
  Platform,
  Dimensions,
  Alert,
} from 'react-native';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Icons from 'react-native-vector-icons/Feather';
import Theme from '../../../lib/Theme.json';
import { scale } from '../../../utils/responsive';
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from '@react-navigation/native';
import { ChatScreenStyles } from './style';
import LinearGradient from 'react-native-linear-gradient';
import Toast from 'react-native-toast-message';
import { getFriendlyErrorMessage } from '../../../utils/toastHelper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useUserStore } from '../../../store/userStore';
import { BASE_URL } from '../../../../baseUrl';
import { getChatMessagesApi } from '../../../api/chatApi';
import {
  connectSocket,
  setNewMessageListener,
  setMessageCountAlertListener,
} from '../../../lib/socketService';
import { launchImageLibrary } from 'react-native-image-picker';
import { getImageUrl } from '../../../utils/helper';
import {
  pick as documentPick,
  types as documentTypes,
  errorCodes as docErrorCodes,
  isErrorWithCode as isDocErrorWithCode,
} from '@react-native-documents/picker';

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'application/pdf',
  'text/plain',
];

const normalizeMimeType = (fileName, mime) => {
  const allowed = new Set(ALLOWED_MIME_TYPES);
  if (mime && allowed.has(mime)) return mime;
  const ext = (fileName || '').split('.').pop()?.toLowerCase();
  const byExt = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    webp: 'image/webp',
    pdf: 'application/pdf',
    txt: 'text/plain',
  };
  return byExt[ext] ?? 'text/plain';
};

const formatMessageTime = dateStr => {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    return d.toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
};

const truncateFileName = (name, maxLen = 18) => {
  if (!name || typeof name !== 'string') return name ?? 'File';
  return name.length > maxLen ? name.slice(0, maxLen - 3) + '...' : name;
};

const EMOJI_LIST = [
 '👏', '💪', '😇', '🤗', '😴', '🥳', '😤', '🤝', '💬', '📌', '⭐', '🌟',
  '😋', '😜', '🤪', '😏', '🤨', '😐', '😑', '😶', '🙄', '😮', '😯', '😲',
  '😳', '🥺', '😢', '😭', '😤', '😠', '😈', '👿', '💀', '☠️', '💩', '🤡',
  '👻', '👽', '👾', '🤖', '😺', '😸', '😹', '😻', '😼', '😽', '🙀', '😿',
  '💋', '💌', '💘', '💝', '💖', '💗', '💓', '💞', '💕', '💟', '❣️', '💔',
  '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💯', '💢', '💥', '💫',
  '💦', '💨', '🕳️', '💣', '💬', '👁️‍🗨️', '🗨️', '🗯️', '💭', '💤', '👋', '🤚',
  '🖐️', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈',
  '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏',
  '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💅', '🤳', '💪', '🦾', '🦿', '🦵',
  '🦶', '👂', '🦻', '👃', '🧠', '🫀', '🫁', '🦷', '🦴', '👀', '👁️', '👅',
  '👄', '🍎', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍈', '🍒', '🍑',
  '🥭', '🍍', '🥥', '🥝', '🍅', '🍆', '🥑', '🥦', '🥬', '🥒', '🌶️', '🫑',
  '🌽', '🥕', '🫒', '🧄', '🧅', '🥔', '🍠', '🥐', '🥯', '🍞', '🥖', '🥨',
  '🧀', '🥚', '🍳', '🧈', '🥞', '🧇', '🥓', '🥩', '🍗', '🍖', '🦴', '🌭',
  '🍔', '🍟', '🍕', '🫓', '🥪', '🥙', '🧆', '🌮', '🌯', '🫔', '🥗', '🥘',
  '🫕', '🥫', '🍝', '🍜', '🍲', '🍛', '🍣', '🍱', '🥟', '🦪', '🍤', '🍙',
  '📱', '📲', '💻', '🖥️', '🖨️', '⌨️', '🖱️', '🖲️', '💽', '💾', '💿', '📀',
  '🎯', '🎮', '🕹️', '🎲', '🧩', '♟️', '🎰', '🃏', '🀄', '🎴', '🎭', '🖼️',
  '🎨', '🧵', '🪡', '🪢', '👓', '🕶️', '🥽', '🥼', '🦺', '👔', '👕', '👖',
  '🧣', '🧤', '🧥', '🧦', '👗', '👘', '🥻', '🩱', '🩲', '🩳', '👙', '👚',
  '👛', '👜', '👝', '🛍️', '🎒', '👞', '👟', '🥾', '🥿', '👠', '👡', '🩰',
  '⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🪀', '🏓',
  '🏸', '🏒', '🏑', '🥍', '🏏', '🪃', '🥅', '⛳', '🪁', '🏹', '🎣', '🤿',
];


const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const mapRecordToMessage = (record, currentUserId) => {
  const senderId = record?.user_id ?? record?.sender_id ?? record?.userId;
  const content = record?.content ?? record?.text ?? '';
  const isReceived =
    senderId != null && String(senderId) !== String(currentUserId);
  const attachmentObj = record?.attachment ?? record?.attachments?.[0];
  return {
    id: record?.id ?? record?.created_at ?? Math.random(),
    text: content,
    time: formatMessageTime(
      record?.sent_at ?? record?.created_at ?? record?.createdAt,
    ),
    isReceived,
    attachment: attachmentObj,
    attachments: record?.attachments,
  };
};

const ChatScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const jobId = route.params?.jobId;
  const userId = route.params?.userId;
  const userName = route.params?.userName ?? 'Chat';
  const currentUser = useUserStore(s => s.user);
  const currentUserId = currentUser?.id;
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(!!userId);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const [conversationId, setConversationId] = useState(null);
  const [attachments, setAttachments] = useState([]);
  const [selectedImageUris, setSelectedImageUris] = useState([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const scrollRef = useRef(null);
  const imageViewerScrollRef = useRef(null);

  const fetchMessages = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const { data } = await getChatMessagesApi(userId);
      const currentUserIdFromStore = useUserStore.getState().user?.id;
      const records = data?.data?.records ?? data?.payload?.records ?? [];
      const list = Array.isArray(records)
        ? records.map(r => mapRecordToMessage(r, currentUserIdFromStore))
        : [];
      setMessages(list);
      const cId = data?.data?.conversationId ?? data?.payload?.conversationId;
      if (cId != null) setConversationId(cId);
    } catch (err) {
      if (err?.response?.status !== 401) {
        Toast.show({
          type: 'error',
          text1: getFriendlyErrorMessage(err, 'Unable to load messages. Please try again.'),
        });
      }
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const prevUserIdRef = useRef(null);
  useEffect(() => {
    if (!userId) return;
    if (prevUserIdRef.current !== userId) {
      prevUserIdRef.current = userId;
      setMessages([]);
      setLoading(true);
    }
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      if (!userId) return;
      const task = InteractionManager.runAfterInteractions(() => {
        fetchMessages();
      });
      return () => task.cancel();
    }, [userId, fetchMessages]),
  );

  useEffect(() => {
    connectSocket().catch(() => {});
  }, []);

  useEffect(() => {
    const onNewMessage = payload => {
      const convId = payload?.conversationId ?? payload?.conversation_id;
      const msgUserId =
        payload?.user_id ?? payload?.sender_id ?? payload?.userId;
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
      setMessages(prev => [...prev, mapped]);
    };
    setNewMessageListener(onNewMessage);
    return () => setNewMessageListener(null);
  }, [conversationId, userId, currentUserId]);

  useEffect(() => {
    const onCountAlert = data => {
      if (__DEV__ && data) {
        console.log(
          'Message count alert:',
          data?.unseenCount,
          data?.lastMessage,
        );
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

  useEffect(() => {
    if (selectedImageUris.length > 0 && imageViewerScrollRef.current) {
      const t = setTimeout(() => {
        imageViewerScrollRef.current?.scrollTo({
          x: selectedImageIndex * SCREEN_WIDTH,
          animated: false,
        });
      }, 100);
      return () => clearTimeout(t);
    }
  }, [selectedImageUris.length, selectedImageIndex]);

  const pickImage = useCallback(() => {
    launchImageLibrary(
      { mediaType: 'photo', quality: 0.8, selectionLimit: 10 },
      res => {
        if (res.didCancel || !res.assets?.length) return;
        const newItems = res.assets.map(asset => ({
          uri: asset.uri,
          type: asset.type ?? 'image/jpeg',
          fileName: asset.fileName ?? 'image.jpg',
          isImage: true,
        }));
        setAttachments(prev => [...prev, ...newItems]);
      },
    );
  }, []);

  const pickFile = useCallback(async () => {
    try {
      const results = await documentPick({
        type: [documentTypes.allFiles],
        allowMultiSelection: true,
      });
      if (!results?.length) return;
      const newFiles = results.map(r => {
        const type = r.type ?? 'application/octet-stream';
        const isImage = (type + '').startsWith('image/');
        return {
          uri: r.uri,
          type,
          fileName: r.name ?? (isImage ? 'image.jpg' : 'file'),
          isImage,
        };
      });
      setAttachments(prev => [...prev, ...newFiles]);
    } catch (e) {
      if (
        isDocErrorWithCode(e) &&
        e.code === docErrorCodes.OPERATION_CANCELED
      ) {
        return;
      }
      Toast.show({
        type: 'error',
        text1: getFriendlyErrorMessage(e, 'Could not open file picker. Please try again.'),
      });
    }
  }, []);

  const openAttachmentPicker = useCallback(() => {
    Alert.alert(
      'Attach',
      'Choose photo or document',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Photo', onPress: pickImage },
        { text: 'Document', onPress: pickFile },
      ],
      { cancelable: true },
    );
  }, [pickImage, pickFile]);

  const removeAttachment = useCallback((index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  }, []);

  const sendMessage = useCallback(async () => {
    const text = (message || '').trim();
    if (!text && !attachments.length) return;
    if (!userId || !jobId) {
      Toast.show({ type: 'error', text1: 'Please open a chat from a job to send messages.' });
      return;
    }
    setSending(true);
    try {
      const formData = new FormData();
      formData.append('content', text || ' ');
      formData.append('userIds[0]', String(userId));
      if (conversationId != null) {
        formData.append('conversationId', String(conversationId));
      }
      formData.append('jobId', String(jobId));
      attachments.forEach((att) => {
        const mime = normalizeMimeType(att.fileName, att.type);
        formData.append('attachments', {
          uri: att.uri,
          type: mime,
          name: att.fileName ?? (att.isImage ? 'image.jpg' : 'file'),
        });
      });

      const token = await AsyncStorage.getItem('accessToken');
      const url = `${BASE_URL.replace(/\/$/, '')}/api/v1/chat`;
      const res = await fetch(url, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        Toast.show({
          type: 'error',
          text1: getFriendlyErrorMessage({ response: { data: json }, message: json?.message }, 'Your message could not be sent. Please try again.'),
        });
        return;
      }
      const data = json;

      if (data?.success !== false) {
        try {
          setMessage('');
          setAttachments([]);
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
          setMessages(prev => (Array.isArray(prev) ? [...prev, sent] : [sent]));
          scrollToEnd();
        } catch (e) {
          if (__DEV__) console.warn('Chat state update:', e);
        }
      } else {
        Toast.show({
          type: 'error',
          text1: data?.message && data.message.length < 100 ? data.message : 'Your message could not be sent. Please try again.',
        });
      }
    } catch (err) {
      console.log(JSON.stringify(err, null, 2),'err-------->>>');
      
      Toast.show({
        type: 'error',
        text1: getFriendlyErrorMessage(err, 'Your message could not be sent. Please try again.'),
      });
    } finally {
      setSending(false);
    }
  }, [message, attachments, userId, jobId, conversationId, currentUserId, scrollToEnd]);

  if (!userId) {
    return (
      <LinearGradient
        colors={[
          Theme.Colors.primary,
          Theme.Colors.white,
          Theme.Colors.primary,
        ]}
        style={ChatScreenStyles.container}
      >
        <View style={ChatScreenStyles.header}>
          <TouchableOpacity activeOpacity={0.7} onPress={() => navigation.goBack()}>
            <Icons
              name="arrow-left"
              size={scale(24)}
              color={Theme.Colors.secondary}
            />
          </TouchableOpacity>
          <Text style={ChatScreenStyles.headerTitle}>Chat</Text>
        </View>
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        >
          <Text style={{ color: Theme.Colors.secondary }}>
            Open a chat from collaborators.
          </Text>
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
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => navigation.goBack()}
          style={{ padding: scale(4) }}
        >
          <Icons
            name="arrow-left"
            size={scale(24)}
            color={Theme.Colors.secondary}
          />
        </TouchableOpacity>
        <Text
          style={[ChatScreenStyles.headerTitle, { flex: 1 }]}
          numberOfLines={1}
        >
          {userName}
        </Text>
      </View>

      {loading ? (
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        >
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
          {messages.map(msg => (
            <View
              key={msg.id}
              style={[
                ChatScreenStyles.messageBubbleContainer,
                msg.isReceived
                  ? ChatScreenStyles.receivedContainer
                  : ChatScreenStyles.sentContainer,
              ]}
            >
              <View
                style={[
                  ChatScreenStyles.messageBubble,
                  msg.isReceived
                    ? ChatScreenStyles.receivedBubble
                    : ChatScreenStyles.sentBubble,
                ]}
              >
                {(() => {
                  const list = msg.attachments?.length
                    ? msg.attachments
                    : msg.attachment
                    ? [msg.attachment]
                    : [];
                  const imageItems = [];
                  const fileItems = [];
                  list.forEach((att, idx) => {
                    const uri = att?.file_url
                      ? getImageUrl(att.file_url)
                      : typeof att === 'string'
                      ? getImageUrl(att)
                      : att?.uri;
                    const isImage = (att?.file_type ?? att?.type ?? '')
                      .toString()
                      .startsWith('image/');
                    if (isImage && uri) {
                      imageItems.push({ att, uri, key: att?.id ?? idx });
                    } else if (uri || att?.file_name) {
                      fileItems.push({ att, uri, key: att?.id ?? idx });
                    }
                  });
                  const imageUris = imageItems.map((i) => i.uri);
                  return (
                    <>
                      {imageItems.length > 0 && (
                        <View
                          style={{
                            flexDirection: 'row',
                            flexWrap: 'wrap',
                            marginBottom: scale(6),
                            gap: scale(4),
                            maxWidth: scale(260),
                          }}
                        >
                          {imageItems.map(({ att, uri, key }, idx) => (
                            <TouchableOpacity
                              key={key}
                              activeOpacity={1}
                              onPress={() => {
                                setSelectedImageUris(imageUris);
                                setSelectedImageIndex(idx);
                              }}
                              style={{
                                width: imageItems.length === 1
                                  ? scale(200)
                                  : (scale(260) - scale(4)) / 2,
                                height: imageItems.length === 1
                                  ? scale(160)
                                  : scale(120),
                                borderRadius: scale(8),
                                overflow: 'hidden',
                              }}
                            >
                              <Image
                                source={{ uri }}
                                style={{
                                  width: '100%',
                                  height: '100%',
                                  borderRadius: scale(8),
                                }}
                                resizeMode="cover"
                              />
                            </TouchableOpacity>
                          ))}
                        </View>
                      )}
                      {fileItems.map(({ att, uri, key }) => {
                        const fileUrl = uri || (att?.file_url ? getImageUrl(att.file_url) : null);
                        return (
                          <TouchableOpacity
                            key={key}
                            activeOpacity={0.7}
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              marginBottom: scale(4),
                              gap: scale(8),
                            }}
                            onPress={() => {
                              if (fileUrl) {
                                Linking.openURL(fileUrl).catch(() => {
                                  Toast.show({
                                    type: 'error',
                                    text1: 'This file could not be opened. Try again or use another app.',
                                  });
                                });
                              }
                            }}
                          >
                            <Icons
                              name="file"
                              size={scale(24)}
                              color={Theme.Colors.secondary}
                            />
                            <Text
                              style={[
                                ChatScreenStyles.messageText,
                                msg.isReceived
                                  ? ChatScreenStyles.receivedText
                                  : ChatScreenStyles.sentText,
                              ]}
                              numberOfLines={1}
                            >
                              {truncateFileName(att?.file_name)}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </>
                  );
                })()}
                {!(msg.attachments?.length || msg.attachment) && msg.text ? (
                  <Text
                    style={[
                      ChatScreenStyles.messageText,
                      msg.isReceived
                        ? ChatScreenStyles.receivedText
                        : ChatScreenStyles.sentText,
                    ]}
                  >
                    {msg.text}
                  </Text>
                ) : null}
                <Text
                  style={[
                    ChatScreenStyles.messageTime,
                    msg.isReceived
                      ? ChatScreenStyles.receivedTime
                      : ChatScreenStyles.sentTime,
                  ]}
                >
                  {msg.time}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      {showEmojiPicker && (
        <View
          style={{
            backgroundColor: Theme.Colors.white,
            borderTopWidth: 1,
            borderTopColor: 'rgba(0,0,0,0.08)',
            paddingVertical: scale(10),
            paddingHorizontal: scale(10),
            maxHeight: scale(168),
          }}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: scale(4),
              paddingHorizontal: scale(4),
            }}
          >
            {EMOJI_LIST.map((emoji, i) => (
              <TouchableOpacity
                key={i}
                onPress={() => setMessage((prev) => prev + emoji)}
                style={{
                  width: scale(38),
                  height: scale(38),
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderRadius: scale(8),
                }}
              >
                <Text style={{ fontSize: scale(26) }}>{emoji}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      <View style={ChatScreenStyles.inputContainer}>
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'flex-end',
            backgroundColor: Theme.Colors.white,
            borderRadius: scale(10),
            borderWidth: 1,
            borderColor: 'rgba(0,0,0,0.08)',
            paddingLeft: scale(14),
            paddingRight: scale(8),
            paddingVertical: scale(8),
            minHeight: scale(48),
            maxHeight: scale(120),
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.06,
            shadowRadius: 4,
            elevation: 2,
          }}
        >
          <TextInput
            style={{
              flex: 1,
              fontSize: scale(15),
              color: Theme.Colors.secondary,
              paddingVertical: scale(10),
              paddingHorizontal: scale(6),
              maxHeight: scale(96),
            }}
            placeholder="Type a message..."
            placeholderTextColor="#9ca3af"
            value={message}
            onChangeText={setMessage}
            multiline
            maxLength={2000}
            editable={!sending}
          />
          {attachments.length > 0 ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginRight: scale(4), gap: scale(4), alignSelf: 'flex-end' }}>
              {attachments.map((att, index) => (
                <View key={index} style={{ position: 'relative' }}>
                  {att.isImage !== false ? (
                    <Image
                      source={{ uri: att.uri }}
                      style={{
                        width: scale(34),
                        height: scale(34),
                        borderRadius: scale(8),
                      }}
                      resizeMode="cover"
                    />
                  ) : (
                    <View
                      style={{
                        paddingHorizontal: scale(6),
                        paddingVertical: scale(4),
                        backgroundColor: Theme.Colors.secondary,
                        borderRadius: scale(8),
                        maxWidth: scale(82),
                        alignItems: 'center',
                      }}
                    >
                      <Icons name="file" size={scale(14)} color={Theme.Colors.white} />
                      <Text
                        style={{ color: Theme.Colors.white, fontSize: scale(9) }}
                        numberOfLines={1}
                      >
                        {truncateFileName(att.fileName)}
                      </Text>
                    </View>
                  )}
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => removeAttachment(index)}
                    style={{
                      position: 'absolute',
                      top: -5,
                      right: -5,
                      backgroundColor: Theme.Colors.secondary,
                      borderRadius: scale(8),
                      width: scale(16),
                      height: scale(16),
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <Icons name="x" size={scale(9)} color={Theme.Colors.white} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          ) : null}
          <TouchableOpacity
            onPress={() => setShowEmojiPicker((prev) => !prev)}
            style={{
              width: scale(40),
              height: scale(40),
              justifyContent: 'center',
              alignItems: 'center',
              borderRadius: scale(20),
              backgroundColor: showEmojiPicker ? 'rgba(0,0,0,0.06)' : 'transparent',
            }}
          >
            <Text style={{ fontSize: scale(22) }}>😊</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={openAttachmentPicker}
            style={{
              width: scale(40),
              height: scale(40),
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Icons name="paperclip" size={scale(22)} color={Theme.Colors.secondary} />
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.7}
            style={[
              ChatScreenStyles.sendButton,
              {
                width: scale(40),
                height: scale(40),
                borderRadius: scale(20),
                marginLeft: scale(2),
              },
              sending && { opacity: 0.6 },
            ]}
            onPress={sendMessage}
            disabled={sending}
          >
            {sending ? (
              <ActivityIndicator size="small" color={Theme.Colors.white} />
            ) : (
              <Icons name="send" size={scale(18)} color={Theme.Colors.white} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Image zoom modal: tap image to open, swipe for next/prev, pinch (iOS), close to return */}
      <Modal
        visible={selectedImageUris.length > 0}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => {
          setSelectedImageUris([]);
          setSelectedImageIndex(0);
        }}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.96)',
          }}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={{
              position: 'absolute',
              top: Platform.OS === 'ios' ? scale(54) : scale(44),
              right: scale(16),
              zIndex: 10,
              width: scale(40),
              height: scale(40),
              borderRadius: scale(20),
              backgroundColor: 'rgba(255,255,255,0.25)',
              justifyContent: 'center',
              alignItems: 'center',
            }}
            onPress={() => {
              setSelectedImageUris([]);
              setSelectedImageIndex(0);
            }}
          >
            <Icons name="x" size={scale(24)} color="#fff" />
          </TouchableOpacity>
          {selectedImageUris.length > 1 && (
            <View
              style={{
                position: 'absolute',
                top: Platform.OS === 'ios' ? scale(54) : scale(44),
                left: 0,
                right: 0,
                zIndex: 10,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: scale(14) }}>
                {selectedImageIndex + 1} / {selectedImageUris.length}
              </Text>
            </View>
          )}
          <ScrollView
            ref={imageViewerScrollRef}
            horizontal
            pagingEnabled
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
              setSelectedImageIndex(Math.min(idx, selectedImageUris.length - 1));
            }}
            showsHorizontalScrollIndicator={false}
            style={{ flex: 1 }}
            contentContainerStyle={{ flexGrow: 1 }}
          >
            {selectedImageUris.map((uri, idx) => (
              <View
                key={uri + idx}
                style={{
                  width: SCREEN_WIDTH,
                  height: SCREEN_HEIGHT,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                {Platform.OS === 'ios' && selectedImageUris.length === 1 ? (
                  <ScrollView
                    style={{ width: SCREEN_WIDTH, height: SCREEN_HEIGHT }}
                    contentContainerStyle={{
                      flexGrow: 1,
                      justifyContent: 'center',
                      alignItems: 'center',
                      minHeight: SCREEN_HEIGHT,
                    }}
                    centerContent
                    minimumZoomScale={1}
                    maximumZoomScale={4}
                    showsHorizontalScrollIndicator={false}
                    showsVerticalScrollIndicator={false}
                  >
                    <Image
                      source={{ uri }}
                      style={{
                        width: SCREEN_WIDTH,
                        height: SCREEN_HEIGHT * 0.8,
                      }}
                      resizeMode="contain"
                    />
                  </ScrollView>
                ) : (
                  <Image
                    source={{ uri }}
                    style={{
                      width: SCREEN_WIDTH,
                      height: SCREEN_HEIGHT * 0.8,
                    }}
                    resizeMode="contain"
                  />
                )}
              </View>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </LinearGradient>
  );
};

export default ChatScreen;
