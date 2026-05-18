import crashlytics from '@react-native-firebase/crashlytics';

export const initCrashlytics = () => {
    const errorUtils = (globalThis as any)?.ErrorUtils;

    const defaultErrorHandler = errorUtils?.getGlobalHandler?.();
    
    errorUtils?.setGlobalHandler?.((error: Error, isFatal?: boolean) => {
      try {
        crashlytics().recordError(error);
        crashlytics().log(`Global JS Crash | Fatal: ${isFatal}`);
      } catch (_) {}
    
      defaultErrorHandler?.(error, isFatal);
    });
};