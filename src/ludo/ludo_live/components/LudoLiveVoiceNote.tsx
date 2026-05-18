import React, { useState, useRef } from 'react';
import { View, ImageBackground, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import Video, { VideoRef } from 'react-native-video';
import { ImageConstants } from '../../../constants/image-constants';
import { SCREEN_WIDTH } from '../../../components/constants/Constants';
import { palette } from '../../../theme/palette';

interface LudoLiveVoiceNoteProps {
    voiceMemoLink: string;
}

const LudoLiveVoiceNote: React.FC<LudoLiveVoiceNoteProps> = ({ voiceMemoLink }) => {
    const [playing, setPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const videoRef = useRef<VideoRef>(null);

    // Calculate dimensions based on SCREEN_WIDTH 360 reference
    // Container: 28% height, 91% width
    const containerWidth = SCREEN_WIDTH * 0.25; // 91% of screen width
    const containerHeight = containerWidth * 0.31; // 28% of screen width

    const handlePress = () => {
        console.log('TouchableOpacity pressed, current playing state:', playing);
        setError(null);

        if (playing) {
            // Stop audio
            console.log('Stopping audio...');
            videoRef.current?.resume();
            videoRef.current?.setVolume(0)
            setPlaying(false);
        } else {
            // Play audio
            videoRef.current?.setVolume(7.0);
            console.log('Starting audio...');
            setIsLoading(true);
            setPlaying(true);
        }
    };

    const handleVideoEnd = () => {
        console.log('Video ended');
        setPlaying(false);
        setIsLoading(false);
        videoRef.current?.seek(0);
    };

    const handleVideoError = (error: any) => {
        console.error('Video playback error:', error);
        const errorMessage = error.error?.errorString || error.error?.localizedDescription || 'Unknown error';
        setError(errorMessage);
        Alert.alert('Audio Error', `Failed to play audio: ${errorMessage}`);
        setPlaying(false);
        setIsLoading(false);
    };

    const handleVideoLoad = (data: any) => {
        console.log('Video loaded successfully:', data);
        setIsLoading(false);
        videoRef.current?.seek(0);
    };

    const handleVideoProgress = (data: any) => {
        if (isLoading) setIsLoading(false);
    };

    const handleVideoBuffer = (data: any) => {
        console.log('Video buffer:', data);
    };

    return (
        <TouchableOpacity onPress={handlePress} style={[styles.container, { height: containerHeight, width: containerWidth }]}>
            <ImageBackground
                source={ImageConstants.LL_VOICE_NOTE}
                style={styles.backgroundImage}
                resizeMode="contain"
            >
                {playing && (
                    <View style={styles.playingOverlay}>
                    </View>
                )}
                {/* {error && (
                    <View style={styles.errorOverlay}>
                        <Text style={styles.errorText}>Error: {error}</Text>
                    </View>
                )} */}
                {isLoading && (
                    <View style={styles.loadingOverlay} />
                )}
            </ImageBackground>
            <Video
                ref={videoRef}
                source={{ uri: voiceMemoLink }}
                style={styles.hiddenVideo}
                paused={!playing}
                onEnd={handleVideoEnd}
                onError={handleVideoError}
                onLoad={handleVideoLoad}
                onProgress={handleVideoProgress}
                onBuffer={handleVideoBuffer}
                repeat={false}
                playInBackground={false}
                playWhenInactive={false}
                volume={7.0}
                muted={false}
                rate={1.0}
                progressUpdateInterval={1000}
                resizeMode="contain"
            />
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'relative',
    },
    backgroundImage: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'center',
        marginLeft: '-25%',
    },
    playingOverlay: {
        position: 'absolute',
        top: '32%',
        left: '26.5%',
        right: 0,
        bottom: 0,
        width: '7.5%',
        height: '31%',
        aspectRatio: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'white', // Semi-transparent overlay
    },
    errorOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: palette.ludoVoiceNoteRed,
    },
    loadingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: palette.ludoVoiceNoteBlack,
    },
    playingText: {
        color: 'white',
        fontSize: 14,
        fontWeight: 'bold',
        textTransform: 'lowercase',
    },
    errorText: {
        color: 'white',
        fontSize: 10,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    loadingText: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold',
    },
    hiddenVideo: {
        position: 'absolute',
        width: 0,
        height: 0,
        opacity: 0,
    },
});

export default LudoLiveVoiceNote;
