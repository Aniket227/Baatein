import { Platform } from 'react-native';
import SoundPlayer from '../native-modules/sound-player';
import store from '../store';

/**
 * Plays a sound file from Android res/raw resources using native module
 * @param soundName - Name of the sound file without extension (e.g., 'round_correct', 'click')
 * @param options - Optional configuration
 * @param options.checkPlayGameSound - If true, checks the playGameSound setting from store (default: true)
 * @returns Promise that resolves when sound starts playing, or rejects on error
 * 
 * @example
 * // Basic usage
 * await playAssetSound('round_correct');
 * 
 * // Force play regardless of settings
 * await playAssetSound('click', { checkPlayGameSound: false });
 */
export const playAssetSound = async (
  soundName: string,
  options: { checkPlayGameSound?: boolean } = {}
): Promise<void> => {
  const { checkPlayGameSound = true } = options;

  // Check if sound should be played based on user settings
  if (checkPlayGameSound) {
    try {
      const playGameSound = store.getState()?.commonConfig?.playGameSound;
      if (!playGameSound) {
        return;
      }
    } catch (error) {
      console.warn('Failed to check playGameSound setting:', error);
      // Continue playing sound if we can't check the setting
    }
  }

  try {
    if (Platform.OS === 'android') {
      // Use native module to play sounds from res/raw
      await SoundPlayer.playSound(soundName);
    } else {
      // iOS: Not yet implemented
      console.warn('[playAssetSound] iOS support not yet implemented');
    }
  } catch (error) {
    console.error(`Failed to play sound "${soundName}":`, error);
    throw error;
  }
};

/**
 * Stops the currently playing sound
 */
export const stopAssetSound = (): void => {
  try {
    if (Platform.OS === 'android') {
      SoundPlayer.stopSound();
    }
  } catch (error) {
    console.error('Failed to stop sound:', error);
  }
};

/**
 * Convenience method to play common game sounds
 */
export const SoundEffects = {
  roundCorrect: () => playAssetSound('round_correct'),
  roundWrong: () => playAssetSound('round_wrong'),
  click: () => playAssetSound('click'),
  toss: () => playAssetSound('toss'),
  clapping: () => playAssetSound('clapping'),
  out: () => playAssetSound('out'),
  hcSelect: () => playAssetSound('hc_select'),
  timerRed: () => playAssetSound('timer_red'),
  extraTimeWarning: () => playAssetSound('extra_time_warning'),
  ludoDiceRoll: () => playAssetSound('ludo_dice_roll'),
  ludoSix: () => playAssetSound('ludo_six'),
  ludoHome1: () => playAssetSound('ludo_home_1'),
  ludoHome2: () => playAssetSound('ludo_home_2'),
  ludoTokenMove: () => playAssetSound('ludo_token_move_single'),
  ludoTokenOut: () => playAssetSound('ludo_token_out'),
  ludo4SecondsWarning: () => playAssetSound('ludo_4_seconds_warning'),
};

