// import Sound from 'react-native-sound';

// export const getSound = (fileName: string, timeLeft?: number) => {
//   Sound.setCategory('Playback');
//   var sound = new Sound(fileName, Sound.MAIN_BUNDLE, (error) => {
//     if (error) {
//       return;
//     } else {
//       sound.play((success) => {
//         if (success) {
//           sound.release()
//           sound.reset()
//         }
//       });
//     }
//     // when loaded successfully
//     sound.setVolume(1);
//     timeLeft && sound.setCurrentTime(sound.getDuration() - timeLeft);
//   });
//   return sound;
// };

// soundService.ts