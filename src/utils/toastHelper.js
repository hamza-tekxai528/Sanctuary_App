import Toast from 'react-native-toast-message';

/**
 * Maps API/network errors to user-friendly messages for better UX.
 * @param {Error} err - Error from catch (may have err.response, err.message, err.code)
 * @param {string} fallback - Message to show when no specific mapping exists
 * @returns {string} User-friendly message
 */
export const getFriendlyErrorMessage = (err, fallback = 'Something went wrong. Please try again.') => {
  const msg = (err?.response?.data?.message ?? err?.message ?? '').toString().trim();
  const code = (err?.code ?? err?.response?.status ?? '').toString();
  const lower = msg.toLowerCase();

  if (!msg && !code) return fallback;

  // Network / connection
  if (code === 'ERR_NETWORK' || lower.includes('network error') || lower.includes('network request failed')) {
    return 'Please check your internet connection and try again.';
  }
  if (lower.includes('timeout') || lower.includes('timed out')) {
    return 'The request took too long. Please try again.';
  }

  // HTTP status based
  if (code === '403' || lower.includes('forbidden')) {
    return 'You don\'t have permission to do this.';
  }
  if (code === '404' || lower.includes('not found')) {
    return 'The requested item was not found.';
  }
  if (code === '500' || code === '502' || code === '503' || lower.includes('internal server error')) {
    return 'We\'re having trouble right now. Please try again in a moment.';
  }

  // Validation – show server message if it's short and clear, else generic
  if (code === '422' || lower.includes('validation') || lower.includes('invalid')) {
    return msg.length > 0 && msg.length < 120 ? msg : 'Please check the information you entered and try again.';
  }

  // Unauthorized – usually handled by Axios interceptor; fallback
  if (code === '401') {
    return 'Please sign in again.';
  }

  // If server sent a clear message, use it (avoid long stack traces)
  if (msg && msg.length < 150 && !msg.includes(' at ') && !msg.includes('Error:')) {
    return msg;
  }

  return fallback;
};

/**
 * Show error toast with a friendly message.
 */
export const showErrorToast = (err, fallback = 'Something went wrong. Please try again.') => {
  Toast.show({
    type: 'error',
    text1: getFriendlyErrorMessage(err, fallback),
  });
};

/**
 * Show success toast with optional subtitle.
 */
export const showSuccessToast = (text1, text2 = null) => {
  Toast.show({
    type: 'success',
    text1,
    ...(text2 ? { text2 } : {}),
  });
};
