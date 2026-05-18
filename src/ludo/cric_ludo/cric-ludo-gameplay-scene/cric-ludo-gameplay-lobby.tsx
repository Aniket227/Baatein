import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

import { BackHandler, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SceneMap, TabView } from 'react-native-tab-view';
import LudoSoundManager, { CricLudoSounds } from '../ludo-sound-manager';
import CricLudoGameplayScreen from './cric-ludo-gameplay-screen';
import CricLudoGameWinnerScreen from './cric-ludo-winner-screen';
import { GameRulesCarousel } from '../components/game-rules-carousel';
import { isEmpty } from 'lodash';
import { StackActions, useNavigation, useRoute } from '@react-navigation/core';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../store';
import LudoSubscriptionManager from '../ludo-firebase-subscribers-manger';
import { FIREBASE_RTDB_CONSTANTS } from '../../ludo-constants';
import { subscribeData, unsubscribeData } from '../realtimeService';
import { resetMatchmakingId, updateGameId } from '../../redux/actions/ludo-game/ludoGameStore';
import TournamentLudoSubscriptionManager from '../tournament-ludo-firebase-subscribers-manager';
import { Game_State } from '../../redux/actions/ludo-game/ludo-actions-types';
import { GAME_TYPES } from '../../../types/gameTypes';
import GamesExitPopup from '../../../components/common/games-exit-popup';
import GamesResultsScreen from '../../../components/common/games-winner-screen';
import { ROUTE_NAMES } from '../../../navigation/constants';

const { cric_ludo, matchmaking } = FIREBASE_RTDB_CONSTANTS


export const CLGameScreenStates = {
    'MATCHMAKING': 0,
    'GAMEPLAY': 0,
    'RESULT': 1
}

const LudoSounds: [sound: any, isLooping: boolean][] = [
    [CricLudoSounds.home_1, false],
    [CricLudoSounds.six, false],
    [CricLudoSounds.token_kill, false],
    [CricLudoSounds.token_move, false],
    [CricLudoSounds.time_limit, false],
    [CricLudoSounds.dice_roll, true],
    [CricLudoSounds.extra_time_warning, true]
]

const CLTabsNavigationContext = createContext<any>({});
export const useCLGamePLayTabNavigation = () => useContext(CLTabsNavigationContext);
const CLRulesPopupContext = createContext<any>({});
export const useCLRulesPopup = () => useContext(CLRulesPopupContext);
interface PropsType {
    isChatWithLudo?: boolean;
    conversationId?: string;
    agentId?: string;
    agentData?: any;
    comingGamesTab?: boolean
}
const CricLudoGameplayLobby = (props:PropsType) => {
    const navigation = useNavigation()
    const route = useRoute()
    const layout = useWindowDimensions();
    const legacyGameState = useSelector((state: RootState) => state.ludo.legacyGameState)
    const gameState = useSelector((state: RootState) => state.ludo.gameState)
    const contestImages = useSelector((state: RootState) => state.ludo.gameRulesImages)
    const gameId = useSelector((state: RootState) => state.ludo.gameId)
    const matchMakingId = useSelector((state: RootState) => state.ludo.matchMakingId)
    const contest = useSelector((state: RootState) => state.ludo?.contest)
    const userId = useSelector((state:RootState) => state.userRegister.userData?.userId);
    const isClassicLudo = useSelector((state: RootState) => { return state.ludo?.isClassicLudo })
    const isProcessingRejoin = useRef(false)
    const [showExitPopup, setShowExitPopup] = useState(false);
    const [showGamesRulesCarousel, setShowGamesCarousel] = useState(false);
    const [gameResultUserData, setGameResultUserData] = useState<any>()
    const [isClassic, setIsClassic] = useState(false)
    const isChatWithLudo = props?.isChatWithLudo || false
    const conversationId = props?.conversationId || route?.params?.conversationId
    const agentData = props?.agentData || route?.params?.agentData
    const agentId = props?.agentId || route?.params?.agentId
    const comingGamesTab = props?.comingGamesTab

    const [index, setIndex] = useState(0);

    const gameStateRef = useRef<Game_State | null>(null);

    const dispatch = useDispatch();

    const setUpGameplay = (gameId: string) => {
        dispatch(updateGameId(gameId))
        LudoSubscriptionManager.getInstance().setupLegacyGameStateSub(gameId as unknown as string)
        dispatch(resetMatchmakingId())
    }

    useEffect(() => {
        if (matchMakingId) {
            if(contest?.isTournament){
                TournamentLudoSubscriptionManager.getInstance().matchMakingId = matchMakingId
                const path = cric_ludo + matchmaking + matchMakingId
                const localSub = subscribeData(
                    path,
                    (gameId) => {
                        if (gameId) {
                            dispatch(updateGameId(gameId))
                            TournamentLudoSubscriptionManager.getInstance().setupLegacyGameStateSub(gameId as unknown as string)
                            dispatch(resetMatchmakingId())
                            unsubscribeData(path, localSub)
                        }
                    }
                ) 
            }else{
                LudoSubscriptionManager.getInstance().matchMakingId = matchMakingId
                const path = cric_ludo + matchmaking + matchMakingId
                const localSub = subscribeData(
                    path,
                    (gameId) => {
                        if (gameId) {
                            dispatch(updateGameId(gameId))
                            LudoSubscriptionManager.getInstance().setupLegacyGameStateSub(gameId as unknown as string)
                            dispatch(resetMatchmakingId())
                            unsubscribeData(path, localSub)
                        }
                    }
                )
            }
        }
    }, [matchMakingId])


    useEffect(() => {
        gameStateRef.current = gameState
        if (gameId && gameState === Game_State.READY) {
            if(contest?.isTournament){
                TournamentLudoSubscriptionManager.getInstance().setUpInitialUsersData(gameId)
            }else{
                LudoSubscriptionManager.getInstance().setUpInitialUsersData(gameId)
            }
        } else if (gameState === Game_State.WINNINGS_DISTRIBUTED) {
            const fetch = async () => {
                const userData = await LudoSubscriptionManager.getInstance().getUsersData()
                setGameResultUserData(userData)
            }
            fetch()
        }
    }, [gameState, gameId])

    useEffect(()=>{
        if(gameState === Game_State.READY){
            setIsClassic(isClassicLudo)
        }
    },[isClassicLudo, gameState])

    useEffect(() => {
        const backSub = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
        const SoundsManager = LudoSoundManager.getInstance()
        LudoSounds.forEach(([soundFile, onLoop]) => {
            SoundsManager.setupSoundFile(soundFile, onLoop)
        })
        return () => {
            backSub?.remove()
            LudoSounds.forEach(([soundFile, onLoop]) => {
                SoundsManager.releaseSoundFile(soundFile)
            })
        };
    }, [])

    const handleBackPress = useCallback(() => {
        const showExitPopup = index !== CLGameScreenStates.RESULT && gameStateRef.current !== Game_State.WINNINGS_DISTRIBUTED
        if (showExitPopup) {
            setShowExitPopup(showExitPopup)
        }
        else {
            navigation.dispatch(StackActions.pop(1))
        }
        return showExitPopup
    },[index])

    const [routes]: any = React.useState([
        { key: CLGameScreenStates.GAMEPLAY, title: 'CL_GAMEPLAY' },
        { key: CLGameScreenStates.RESULT, title: 'CL_WINNINGS' },
    ]);

    const onToggleShowGamesRulesCarousel = () => {
        setShowGamesCarousel(!setShowGamesCarousel);
    }

    const onExit = () => {
        LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.game_state]?.off()
        LudoSubscriptionManager.getInstance()?.reset()
        navigation.dispatch(StackActions.pop(1))
    }

    const onPlayAgain = () => {
        if (isProcessingRejoin.current) return;
        isProcessingRejoin.current = true;

        const resetProcessingFlag = () => {
            setTimeout(() => {
                isProcessingRejoin.current = false;
            }, 500);
        };
        const propsData = { agentData, agentId, conversationId }
        LudoSubscriptionManager.getInstance().handleJoinChatLudo(
            isClassic == true ? GAME_TYPES.CLASSIC_LUDO : GAME_TYPES.CRIC_LUDO,
            comingGamesTab ? true : false,
            propsData,
            null,
            `${userId}`,
            { agentId: agentId, version: isClassic == true ? "LUDO_V2" : "LUDO_V1" },
            true,
            () => {
                resetProcessingFlag();
            }
        );
    }

    const handleReturnToChat = () => {
        LudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.game_state]?.off()
        LudoSubscriptionManager.getInstance()?.reset()
        if (comingGamesTab) {
            navigation?.replace(ROUTE_NAMES.CHAT_SCREEN, {
                conversation_id: conversationId,
                agent_id: agentId,
                agentData: agentData
            })
        } else {
            navigation.goBack();
        }
    };

    return (
        <CLTabsNavigationContext.Provider value={{ setIndex, activeTab: index }}>
            <CLRulesPopupContext.Provider value={{ setShowGamesCarousel, rulesVisible: showGamesRulesCarousel }}>
                {index == CLGameScreenStates.GAMEPLAY ? <CricLudoGameplayScreen agentData={agentData} isChatWithLudo={isChatWithLudo}/> : index == CLGameScreenStates.RESULT && <GamesResultsScreen gameType={isClassic == true ? GAME_TYPES.CLASSIC_LUDO : GAME_TYPES.CRIC_LUDO} agentData={agentData} onReturn={handleReturnToChat} onPlayAgain={onPlayAgain} players={gameResultUserData}/> }
                {/* <TabView
                    lazy
                    navigationState={{ index, routes }}
                    renderScene={SceneMap({
                        [CLGameScreenStates.GAMEPLAY]: CricLudoGameplayScreen,
                        [CLGameScreenStates.RESULT]: CricLudoGameWinnerScreen
                    })}
                    swipeEnabled={false}
                    renderTabBar={() => null}
                    onIndexChange={setIndex}
                    initialLayout={{ width: layout.width }}
                /> */}
                {showExitPopup ? (
                    <GamesExitPopup
                        showExitPopup={showExitPopup}
                        updateShowExit={setShowExitPopup}
                        onExit={onExit}
                    />
                ) : null}
                {
                    !isEmpty(contestImages) && showGamesRulesCarousel ? (
                        <View style={styles.videoContainer}>
                            <GameRulesCarousel onPlayPress={onToggleShowGamesRulesCarousel} useLudoStore />
                        </View>
                    ) : null
                }
            </CLRulesPopupContext.Provider>
        </CLTabsNavigationContext.Provider>
    );
};

export default CricLudoGameplayLobby;

const styles = StyleSheet.create({
    videoContainer: {
        position: 'absolute', top: 0, left: 0, flex: 1, height: '100%', width: '100%'
    },
})