import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { ImageConstants } from '../../../constants/image-constants';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from '../../../components/constants/Constants';
import { useVoiceChat } from '../../hooks/useVoiceChat';
import LudoSubscriptionManager from '../../cric_ludo/ludo-firebase-subscribers-manger';
import { DiceLoader } from '../../cric_ludo/components/ludo-animated-dice';
import { DiceImages } from '../../cric_ludo/components/ludo-user-bottom-action';
import { PlayersPosition } from '../../cric_ludo/constants/constants';
import { CLContest } from '../../redux/actions/ludo-contests/action/cl-all-contests-action-types';
import { palette } from '../../../theme/palette';
import OptimizedAudioLevelIndicator from '../../../components/common/OptimizedAudioLevelIndicator';
import { useContest } from '../context/ContestContext';

interface ILudoLiveVoiceIndicator {
    colour: string;
    thisUserId: string;
    position: PlayersPosition;
    contest?: CLContest
}

const description = (position: string) => {
    switch (position) {
        case 'BLUE':
            return ImageConstants.CL_BLUE_ICON;
        case 'GREEN':
            return ImageConstants.CL_GREEN_ICON;
        case 'RED':
            return ImageConstants.CL_RED_ICON;
        case 'YELLOW':
            return ImageConstants.CL_YELLOW_ICON;
        default:
            return ImageConstants.CL_BLUE_ICON;
    }
};

const LudoLiveVoiceIndicator: React.FC<ILudoLiveVoiceIndicator> = (props) => {
    const { voiceChat } = useVoiceChat();
    const contest = useSelector((state: RootState) => state.ludo.contest) || useContest()?.contest;
    const creatorFlow = !!useContest()?.contest
    const sessionId = useSelector((state: RootState) => state.ludoLiveGame?.sessionId);
    const isLiveLudoGame = !!sessionId;

    // Only render if it's a live ludo game and the current user is not the same as this user
    if (!isLiveLudoGame) {
        return null;
    }
    const isMyUserId = LudoSubscriptionManager.myAuthId === props.thisUserId;

    // Get dice-related state using useSelector
    const currentTurn = useSelector((state: RootState) => state.ludo.currentTurn);
    const diceValue = useSelector((state: RootState) => state.ludo.diceValue);


    // Calculate showDiceLoader and showDiceValue similar to cric-ludo-user-home
    const showDiceLoader = currentTurn !== LudoSubscriptionManager.myAuthId && currentTurn == props.thisUserId;
    const showDiceValue = currentTurn && currentTurn != 'NA' && (currentTurn !== LudoSubscriptionManager.myAuthId) && diceValue;

    // Map colour prop to displayNameContainerBgColor
    const getDisplayNameContainerBgColor = (colour: string): string => {
        switch (colour.toUpperCase()) {
            case 'RED':
                return palette.ludoVoiceRed;
            case 'YELLOW':
                return palette.ludoVoiceYellow;
            case 'GREEN':
                return palette.ludoVoiceGreen;
            case 'BLUE':
                return palette.ludoVoiceBlue;
        }
    };

    const displayNameContainerBgColor = getDisplayNameContainerBgColor(props.colour);

    return (
        <>
            <View
                style={isMyUserId ?
                    {
                        position: 'absolute',
                        left: '25%',
                        top: '54%',
                        backgroundColor: displayNameContainerBgColor,
                        width: SCREEN_WIDTH * 0.3,
                        height: SCREEN_HEIGHT * 0.025,
                        borderRadius: 4,
                        alignItems: 'flex-start',
                        justifyContent: 'center'
                    }
                    : {
                        position: 'absolute',
                        right: '25%',
                        bottom: '54%',
                        backgroundColor: displayNameContainerBgColor,
                        width: SCREEN_WIDTH * 0.3,
                        height: SCREEN_HEIGHT * 0.025,
                        borderRadius: 4,
                        alignItems: 'flex-start',
                        justifyContent: 'center'
                    }}
            >
                <Text style={[styles.displayNameText, props.position !== PlayersPosition.bottom && creatorFlow ? styles.displayNameTextTop : styles.displayNameTextBottom]} >
                    {props.position !== PlayersPosition.bottom && creatorFlow ? props.contest?.creatorDisplayName || contest?.creatorDisplayName : 'YOU'}
                </Text>
            </View>
            {
                (showDiceLoader && props.position !== PlayersPosition.bottom) || (showDiceValue && props.position !== PlayersPosition.bottom)
                    ? <View style={{
                        position: 'absolute',
                        bottom: '53%',
                        height: SCREEN_HEIGHT * 0.06,
                        aspectRatio: 1
                    }}>
                        {
                            showDiceLoader
                                ? <DiceLoader key={props.thisUserId + 'dice'} position={props.position} />
                                : showDiceValue
                                    ? <FastImage
                                        source={ImageConstants[DiceImages[parseInt(showDiceValue)]]}
                                        style={{
                                            height: "100%",
                                            width: "100%",
                                            overflow: 'visible'
                                        }
                                        }
                                    />
                                    : null
                        }
                    </View>
                    : <FastImage
                        source={
                            creatorFlow && props.position == PlayersPosition.bottom
                                ? description(props.colour)
                                : { uri: props.contest?.creatorAvatar || contest?.creatorAvatar }
                        }
                        resizeMode={'contain'}
                        style={[isMyUserId ?
                            {
                                borderRadius: 200,
                                position: 'absolute',
                                top: '53%',
                                height: SCREEN_HEIGHT * 0.06,
                                aspectRatio: 1,

                            }
                            : {
                                borderRadius: 200,
                                borderWidth: 1.5,
                                borderColor: 'white',
                                bottom: '53%',
                                position: 'absolute',
                                height: SCREEN_HEIGHT * 0.06,
                                aspectRatio: 1
                            },
                        (creatorFlow ? isMyUserId : !isMyUserId)
                            ? {
                                borderWidth: 1.5,
                                borderColor: 'white',
                            }
                            : {}]
                        }
                    />

            }
            <View style={isMyUserId ?
                {
                    position: 'absolute',
                    left: '123%',
                    top: '105%'
                }
                : {
                    position: 'absolute',
                    right: '123%',
                    bottom: '105%'
                }}>
                <OptimizedAudioLevelIndicator
                    position={props.position}
                    isMuted={voiceChat?.isMuted || false}
                    height={SCREEN_HEIGHT * 0.020}
                    width={SCREEN_WIDTH * 0.19}
                    showMicButton={false}
                />
            </View>
        </>
    );
};

const styles = StyleSheet.create({
    displayNameText: {
        fontSize: 9,
        fontWeight: "600",
        fontFamily: "Inter-SemiBold",
        color: palette.whiteColor
    },
    displayNameTextTop: {
        marginLeft: '4%'
    },
    displayNameTextBottom: {
        marginLeft: '33%'
    }
});


export default LudoLiveVoiceIndicator; 