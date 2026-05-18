import { NativeModules } from 'react-native';

interface SoundPlayerInterface {
  playSound(soundName: string): Promise<boolean>;
  stopSound(): void;
  stopAllSounds(): void;
}

const { SoundPlayer } = NativeModules;

export default SoundPlayer as SoundPlayerInterface;

