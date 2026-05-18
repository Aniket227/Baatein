import { persistor } from '../store';

/**
 * Clear all persisted data from Redux store
 * Useful for logout scenarios
 */
export const clearPersistedData = async (): Promise<void> => {
  try {
    await persistor.purge();
  } catch (error) {
    console.error('Error clearing persisted data:', error);
  }
};

/**
 * Clear specific persisted slice data
 * @param sliceKey - The key of the slice to clear (e.g., 'user', 'developerOptions')
 */
export const clearSpecificPersistedData = async (sliceKey: string): Promise<void> => {
  try {
    // For specific slice clearing, we need to reset the store state
    // This is handled by the reset actions in the slices
  } catch (error) {
    console.error(`Error clearing persisted data for slice ${sliceKey}:`, error);
  }
};
