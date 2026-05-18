// import Sound from "react-native-sound";
// import store from "../../store";
// import { HandCricketSoundFiles, HandCricketSounds } from "../../hand-cricket/utility/sound-utility";

// export default class SoundManagerClass {

//     soundRefs = new Map<string, Sound>
//     static instance: SoundManagerClass | null = null
//     queue: any[] = []
//     delayedQueue: any[] = []
//     playing: boolean = false

//     static getInstance = () => {
//         if (!this.instance) {
//             this.instance = new SoundManagerClass();
//         }
//         return this.instance;
//     }

//     setupSoundFile = (soundType: string, looper?: boolean) => {
//         let filename = ''
//         switch (true) {
//             case CricLudoSounds.hasOwnProperty(soundType):
//                 filename = CricLudoSoundFiles[soundType]
//                 break;
//             case HandCricketSounds.hasOwnProperty(soundType):
//                 filename = HandCricketSoundFiles[soundType]
//                 break;

//         }
//         if (filename) {
//             let soundRef = new Sound(filename, Sound.MAIN_BUNDLE, (error) => {
//                 if (error) {
//                     return;
//                 }
//                 else {
//                     if (looper) {
//                         soundRef?.setNumberOfLoops(-1)
//                     }
//                 }
//             })
//             this.soundRefs.set(soundType, soundRef);
//         }
//     }

//     releaseSoundFile = (soundType: string) => {
//         this.soundRefs.get(soundType)?.release();
//         this.soundRefs.delete(soundType);
//         if (this.soundRefs.size === 0) this.soundRefs.get(soundType)?.release();
//     }

//     playSound = (soundType: string, timeLeft?: number) => {
//         // this.addToQueue(soundType);
//         const soundRef = this.soundRefs.get(soundType)
//         soundRef?.play((success) => {

//         });
//         let playGameSound = true;
//         try {
//             playGameSound = store.getState()?.commonConfig?.playGameSound;
//         }catch(err){
//         } 
//         if(playGameSound)
//         {
//             soundRef?.setVolume(1);
//         } else {
//             soundRef?.setVolume(0);
//         }
//         timeLeft && soundRef?.setCurrentTime(soundRef.getDuration() - timeLeft);
//     }

//     stopSound = (soundType: string) => {
//         const soundRef = this.soundRefs.get(soundType)
//         soundRef?.pause()
//         soundRef?.stop()
//     }

//     constructor() {
//         Sound.setCategory('Playback');
//     }
// }

import { HandCricketSoundFiles } from '../../hand-cricket/utility/sound-utility';
import SoundPlayer from '../../native-modules/sound-player';
import { playAssetSound } from '../../utils/sound-utility';

export default class SoundManagerClass {
    soundRefs = new Map<string, any>();
    static instance: SoundManagerClass | null = null;

    static getInstance() {
        if (!SoundManagerClass.instance) {
            SoundManagerClass.instance = new SoundManagerClass();
        }
        return SoundManagerClass.instance;
    }

    constructor() {
        // empty constructor
    }

    setupSoundFile(soundType: string, looper?: boolean) {
        // No longer needed, but keeping for compatibility
        this.soundRefs.set(soundType, {});
    }

    releaseSoundFile(soundType: string) {
        // No longer needed, but keeping for compatibility
        this.soundRefs.delete(soundType);
    }

    playSound(soundType: string, timeLeft?: number) {
        let filename = '';

        // Map sound type to actual file name
        if (CricLudoSoundFiles.hasOwnProperty(soundType)) {
            filename = CricLudoSoundFiles[soundType];
        } else if (HandCricketSoundFiles.hasOwnProperty(soundType)) {
            filename = HandCricketSoundFiles[soundType];
        }

        if (filename) {
            // Remove .mp3 extension for native module
            const soundName = filename.replace('.mp3', '');
            playAssetSound(soundName).catch((error) => {
                console.error(`Failed to play sound ${soundType}:`, error);
            });
        }
    }

    stopSound(soundType?: string) {
        // Stop currently playing sound
        try {
            SoundPlayer.stopSound();
        } catch (error) {
            console.error('Failed to stop sound:', error);
        }
    }
}



export const CricLudoSounds = {
    time_limit: 'time_limit',
    dice_roll: 'dice_roll',
    home_1: 'home_1',
    home_2: 'home_2',
    six: 'six',
    token_kill: 'token_kill',
    token_move: 'token_move',
    extra_time_warning: 'extra_time_warning'
}

export const CricLudoSoundFiles = {
    [CricLudoSounds.time_limit]: 'ludo_4_seconds_warning.mp3',
    [CricLudoSounds.dice_roll]: 'ludo_dice_roll.mp3',
    [CricLudoSounds.home_2]: 'ludo_home_2.mp3',
    [CricLudoSounds.home_1]: 'ludo_home_1.mp3',
    [CricLudoSounds.six]: 'ludo_six.mp3',
    [CricLudoSounds.token_kill]: 'ludo_token_out.mp3',
    [CricLudoSounds.token_move]: 'ludo_token_move_single.mp3',
    [CricLudoSounds.extra_time_warning]: 'extra_time_warning.mp3',
}