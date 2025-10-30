import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system';

/**
 * Compress and optimize image for faster uploads
 */
export const optimizeImage = async (uri, options = {}) => {
  try {
    const {
      maxWidth = 1080,
      maxHeight = 1920,
      quality = 0.7,
      compress = 0.8,
    } = options;

    // Get original image info
    const imageInfo = await FileSystem.getInfoAsync(uri);
    const originalSize = imageInfo.size;

    // Manipulate image
    const manipulatedImage = await ImageManipulator.manipulateAsync(
      uri,
      [
        {
          resize: {
            width: maxWidth,
            height: maxHeight,
          },
        },
      ],
      {
        compress: compress,
        format: ImageManipulator.SaveFormat.JPEG,
      }
    );

    const optimizedSize = (await FileSystem.getInfoAsync(manipulatedImage.uri)).size;
    
    console.log(`Image optimized: ${(originalSize / 1024 / 1024).toFixed(2)}MB -> ${(optimizedSize / 1024 / 1024).toFixed(2)}MB`);

    return {
      uri: manipulatedImage.uri,
      width: manipulatedImage.width,
      height: manipulatedImage.height,
      originalSize,
      optimizedSize,
    };
  } catch (error) {
    console.error('Image optimization error:', error);
    // Return original if optimization fails
    return { uri };
  }
};

/**
 * Compress video for faster uploads
 */
export const optimizeVideo = async (uri) => {
  try {
    // For video, we just return the URI
    // Consider adding video compression library in future
    const info = await FileSystem.getInfoAsync(uri);
    return {
      uri,
      size: info.size,
    };
  } catch (error) {
    console.error('Video optimization error:', error);
    return { uri };
  }
};

/**
 * Check file size and warn if too large
 */
export const checkFileSize = (size, maxSizeMB = 50) => {
  const sizeMB = size / 1024 / 1024;
  return {
    isValid: sizeMB <= maxSizeMB,
    sizeMB: sizeMB.toFixed(2),
    maxSizeMB,
  };
};

/**
 * Get media type from URI
 */
export const getMediaType = (uri) => {
  const extension = uri.split('.').pop().toLowerCase();
  const videoExtensions = ['mp4', 'mov', 'avi', 'mkv', 'm4v'];
  const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];

  if (videoExtensions.includes(extension)) {
    return 'video';
  } else if (imageExtensions.includes(extension)) {
    return 'image';
  }
  return 'unknown';
};

/**
 * Upload with progress tracking
 */
export const uploadWithProgress = async (uri, fileName, contentType, onProgress) => {
  try {
    // This is a placeholder for chunked upload
    // Implement actual chunked upload logic based on your backend
    const response = await fetch(uri);
    const blob = await response.blob();
    
    // Simulate progress for now
    if (onProgress) {
      onProgress(0.3);
      setTimeout(() => onProgress(0.6), 500);
      setTimeout(() => onProgress(1), 1000);
    }

    return blob;
  } catch (error) {
    console.error('Upload error:', error);
    throw error;
  }
};
