import { BASE_URL, IMAGE_PATH } from '../../baseUrl';

/**
 * Returns full URL for profile image from API (filename e.g. "01KJV8539Z1R4V8765E9YM1GZ5.jpg").
 * Result: BASE_URL + IMAGE_PATH + "/" + filename e.g. .../public/01KJV8539Z1R4V8765E9YM1GZ5.jpg
 */
export const getImageUrl = (image) => {
  if (image == null || image === '') return null;
  const str = typeof image === 'string' ? image.trim() : image?.url;
  if (!str) return null;
  if (str.startsWith('http://') || str.startsWith('https://')) return str;
  const base = BASE_URL.endsWith('/') ? BASE_URL.slice(0, -1) : BASE_URL;
  const path = IMAGE_PATH.endsWith('/') ? IMAGE_PATH.slice(0, -1) : IMAGE_PATH;
  return `${base}/${path}/${str}`;
};

export const features = [
    'Accept Or Reject Assignments',
    'Share Live Status Updates',
    'Update Required Job Info',
    'Chat With Operations Per Job',
  ];