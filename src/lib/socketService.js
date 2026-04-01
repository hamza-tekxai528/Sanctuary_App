import { io } from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL, SOCKET_URL } from '../../baseUrl';

const USE_POLLING_ONLY = false;

let socket = null;
let newMessageListener = null;
let messageCountAlertListener = null;
let jobCreatedListener = null;
let jobUpdatedListener = null;
let jobDeletedListener = null;

const getSocketUrl = () => {
  const url = (SOCKET_URL ?? BASE_URL)?.trim() ?? '';
  try {
    const u = new URL(url);
    return u.origin;
  } catch {
    return url.replace(/\/$/, '');
  }
};

export const connectSocket = async () => {
  if (socket?.connected) return socket;
  const token = await AsyncStorage.getItem('accessToken');
  const url = getSocketUrl();
  if (__DEV__) console.log('[Socket] connecting to', url);
  socket = io(url, {
    auth: { token: token ?? '' },
    transports: USE_POLLING_ONLY ? ['polling'] : ['polling', 'websocket'],
    path: '/socket.io',
    forceNew: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
    timeout: 20000,
  });
  socket.on('connect', () => {
    if (__DEV__) console.log('[Socket] connected');
  });
  socket.on('connect_error', err => {
    if (__DEV__) console.log('[Socket] connect_error', err?.message);
  });
  socket.on('emitNewMessage', message => {
    if (__DEV__) console.log('[Socket] emitNewMessage', message);
    if (typeof newMessageListener === 'function') newMessageListener(message);
  });
  socket.on('messageCountAlert', data => {
    if (__DEV__) console.log('[Socket] messageCountAlert', data);
    if (typeof messageCountAlertListener === 'function')
      messageCountAlertListener(data);
  });
  socket.on('jobCreated', data => {
    if (__DEV__) console.log('[Socket] jobCreated', data);
    if (typeof jobCreatedListener === 'function') jobCreatedListener(data);
  });
  socket.on('jobUpdated', data => {
    if (__DEV__) console.log('[Socket] jobUpdated', data);
    if (typeof jobUpdatedListener === 'function') jobUpdatedListener(data);
  });
  socket.on('jobDeleted', data => {
    if (__DEV__) console.log('[Socket] jobDeleted', data);
    if (typeof jobDeletedListener === 'function') jobDeletedListener(data);
  });
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
  newMessageListener = null;
  messageCountAlertListener = null;
  jobCreatedListener = null;
  jobUpdatedListener = null;
  jobDeletedListener = null;
};

export const getSocket = () => socket;

export const setNewMessageListener = fn => {
  newMessageListener = fn;
};

export const setMessageCountAlertListener = fn => {
  messageCountAlertListener = fn;
};

export const setJobCreatedListener = fn => {
  jobCreatedListener = fn;
};

export const setJobUpdatedListener = fn => {
  jobUpdatedListener = fn;
};

export const setJobDeletedListener = fn => {
  jobDeletedListener = fn;
};
