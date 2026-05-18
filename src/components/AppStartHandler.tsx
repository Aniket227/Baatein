import React, { useEffect } from 'react';
import { initializeCleverTapPush } from '../services/notifications/clevertap-push-service';
import { useAppDispatch } from '../store';
import { processPendingLocalChunks } from '../store/slices/aiSlice';

export const AppStartHandler: React.FC = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    // Process any pending local chunks when app starts
    dispatch(processPendingLocalChunks());
    initializeCleverTapPush().catch(error => {
      console.warn('[Notifications] init failed', error);
    });
  }, [dispatch]);

  return null; // This component doesn't render anything
};
