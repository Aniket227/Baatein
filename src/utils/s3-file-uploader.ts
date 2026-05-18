import RNFS from "react-native-fs";
import ImageResizer from '@bam.tech/react-native-image-resizer';

const fileToBlob = async (filePath: string) => {
  const res = await fetch(`${filePath}`);
  const blob = await res.blob();
  return blob;
};

export const uploadAudioToS3 = async (filePath: string, presignedUrl: string) => {
  try {
    const blob = await fileToBlob(filePath);

    const uploadRes = await fetch(presignedUrl, {
      method: "PUT",
      headers: {
        "Content-Type": blob.type || "audio/m4a",
      },
      body: blob,
    });

    if (uploadRes.status === 200) {
      return presignedUrl.split("?")[0]; // public S3 file URL
    } else {
      return null;
    }
  } catch (err) {
    return null;
  }
};


import AWS from 'aws-sdk';
import auth from '@react-native-firebase/auth';
import { AWS_CONFIG } from '../config/aws-exports';
import { AUTH_TOKEN } from './../components/constants/Constants';
import store from '../store';
import AsyncStorage from '@react-native-async-storage/async-storage';

const urlToBlob = (url: string) => {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.onerror = reject;
    xhr.onreadystatechange = () => {
      if (xhr.readyState === 4) {
        resolve(xhr.response);
      }
    };
    xhr.open('GET', url);
    xhr.responseType = 'blob';
    xhr.send();
  });
};

const createAudioData = async (uid: string, filePath: string) => {
  const ext = filePath.split('.').pop() || 'mp3';
  const fileName = `audio/${uid}/recording_${Date.now()}.${ext}`;

  const blob = await urlToBlob(filePath);

  return {
    Body: blob,
    Bucket: AWS_CONFIG.bucket,
    Key: fileName,
    ContentType: `audio/${ext}`,
  };
};


export const uploadAudio = async (filePath: string) => {
  try {
    const token = store.getState().userRegister.userData?.sessionToken;
    const uid = store.getState().userRegister.userData?.userId;

    if (!uid) return { error: "No UID found", submitStatus: "FAIL" };

    const params = await createAudioData(uid, filePath);

    AWS.config.credentials = new AWS.WebIdentityCredentials({
      RoleArn: AWS_CONFIG.RoleArn,
      WebIdentityToken: token,
    });

    const S3 = new AWS.S3(AWS_CONFIG);

    await S3.putObject(params).promise();

    return { url: params.Key, submitStatus: "SUCCESS" };
  } catch (error) {
    return { error, submitStatus: "FAIL" };
  }
};

export const createImageData = async (uid: string, filePath: string, type?: string) => {
  let ext
  if (type) {
    ext = type
  } else {
    ext = filePath.split('.').pop() || 'jpg';
  }
  const fileName = `images/${uid}/image_${Date.now()}.${ext}`;

  const blob = await urlToBlob(filePath);

  return {
    Body: blob,
    Bucket: AWS_CONFIG.bucket,
    Key: fileName,
    ContentType: `image/${ext === 'jpg' ? 'jpeg' : ext}`,
  };
};

const compressImage = async (
  uri: string,
  maxWidth = 1280,
  maxHeight = 1280,
  quality = 80
) => {
  const result = await ImageResizer.createResizedImage(
    uri,
    maxWidth,
    maxHeight,
    'JPEG',
    quality
  );

  return {
    uri: result.uri,
    size: result.size,
  };
};


export const uploadImage = async (filePath: string, type?: string) => {
   let compressedUri: string | null = null;
  try {
    const token = store.getState().userRegister.userData?.sessionToken;
    const uid = store.getState().userRegister.userData?.userId;

    if (!uid) return { error: "No UID found", submitStatus: "FAIL" };
    const compressed = await compressImage(filePath);
    compressedUri = compressed.uri;
    const params = await createImageData(uid, compressedUri, 'jpg');

    AWS.config.credentials = new AWS.WebIdentityCredentials({
      RoleArn: AWS_CONFIG.RoleArn,
      WebIdentityToken: token,
    });

    const S3 = new AWS.S3(AWS_CONFIG);
    await S3.putObject(params).promise();
    await clearTempCameraFile(compressedUri);

    return { url: params.Key, submitStatus: "SUCCESS" };
  } catch (error) {
    if (compressedUri) {
      await clearTempCameraFile(compressedUri);
    }
    return { error, submitStatus: "FAIL" };
  }
};

export const clearTempCameraFile = async (uri: string) => {
  try {
    const path = uri.replace('file://', '');
    await RNFS.unlink(path);
  } catch (e) {
  }
};


