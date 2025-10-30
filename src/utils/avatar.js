/**
 * Default Avatar Utility
 * Provides default avatar URL for users without profile pictures
 */

// Instagram-style default avatar (gray silhouette)
export const DEFAULT_AVATAR = 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png';

/**
 * Get avatar URL with fallback to default
 * @param {string|null|undefined} avatarUrl - User's avatar URL
 * @returns {string} - Avatar URL or default
 */
export const getAvatarUrl = (avatarUrl) => {
  return avatarUrl && avatarUrl.trim() !== '' ? avatarUrl : DEFAULT_AVATAR;
};

/**
 * Check if user has uploaded an avatar
 * @param {string|null|undefined} avatarUrl - User's avatar URL
 * @returns {boolean} - True if user has custom avatar
 */
export const hasCustomAvatar = (avatarUrl) => {
  return avatarUrl && avatarUrl.trim() !== '' && avatarUrl !== DEFAULT_AVATAR;
};

export default {
  DEFAULT_AVATAR,
  getAvatarUrl,
  hasCustomAvatar,
};
