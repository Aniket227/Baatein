import { StyleSheet, View } from "react-native";
import FastImage from "@d11/react-native-fast-image";
import { useSelector } from "react-redux";

import { AppColors } from "../../../../theme/colors";
import { ImageConstants } from "../../../../constants/image-constants";
import { NumberStrings, PlayersPosition } from "../../constants/constants";
import { Ludo_Token, Token_Game_State } from '../../../redux/actions/ludo-game/ludo-actions-types';
import { useEffect, useState } from "react";
import TournamentLudoSubscriptionManager from "../../tournament-ludo-firebase-subscribers-manager";
import { FIREBASE_RTDB_CONSTANTS } from "../../../ludo-constants";
import { CellsManager } from "../../cric-ludo-gameplay-scene/ludo-cells-manager";
import { classicLudoTokenKilled, cricLudoTokenKilled } from "../../../../ludo/events/cric-ludo-events";
import SoundManager, { CricLudoSounds } from "../../ludo-sound-manager";
import { RootState } from "../../../../store";
import LudoSubscriber from "../../ludo-firebase-subscriber";

const tokenSubscipriptionNodes = [
    FIREBASE_RTDB_CONSTANTS.progress,
    FIREBASE_RTDB_CONSTANTS.state
]

export const TourneyTokenComponent: React.FC<{ token: Ludo_Token, userId: string, index: string, userPosition: PlayersPosition, startPosition: number, colour: string, totalNumberOfTokens: number, tokensMovementRef: any }>
    = ({ token, userId, index, userPosition, startPosition, colour, totalNumberOfTokens }) => {

        const state = token.state
        const cell = token.cell
        const tokenScore = token?.tokenScore
        const userTokens = useSelector((state: RootState) => (state.ludo[userPosition]?.tokens || []))
        const gameId = useSelector((state: RootState) => (state.ludo.gameId))
        const isClassicLudo = useSelector((state: RootState) => (state.ludo.isClassicLudo))
        const currentRound = useSelector((state: RootState) => (state.ludo.currentRound))

        useEffect(() => {
            if (cell && state == Token_Game_State.PLAYING) {
                TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.progress + index + userId]?.on()
                if (CellsManager.getInstance().animating) {
                    CellsManager.getInstance().addQueue.push([userId, index, cell, colour, userPosition])
                }
                else CellsManager.getInstance().moveToken(userId, index, cell, colour, userPosition, false, tokenScore)
            }
            else if (state == Token_Game_State.OUT) {
                if (isClassicLudo) {
                    classicLudoTokenKilled(gameId, userId, index, currentRound)
                } else {
                    TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.progress + index + userId]?.off()
                    TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.state + index + userId]?.off()
                    cricLudoTokenKilled(gameId, userId, index, currentRound)
                }
                if (CellsManager.getInstance().animating) {
                    CellsManager.getInstance().removeQueue.push([userId, index, cell, colour])
                }
                else CellsManager.getInstance().removeTokenFromBoard(userId, index, cell, colour)
            }
            else if (state == Token_Game_State.HOME) {   //in classic ludo
                TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.progress + index + userId]?.off()
                TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.state + index + userId]?.off()
                TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.tokensReachedHome + '/' + userId]?.getValue()
                CellsManager.getInstance().moveToken(userId, index, cell, colour, userPosition, isClassicLudo, tokenScore)
                CellsManager.getInstance().removeQueue.push([userId, index, cell, colour])
            }
        }, [cell, state])

        useEffect(() => {
            const pathPrefix = TournamentLudoSubscriptionManager.getInstance().getGamePath() + FIREBASE_RTDB_CONSTANTS.tournamentGameplay + '/' + userId + '/tokens' + '/' + NumberStrings[parseInt(index)]
            tokenSubscipriptionNodes.forEach(leafNode => {
                const path = pathPrefix + leafNode
                new LudoSubscriber(leafNode + index + userId, path, TournamentLudoSubscriptionManager.getInstance().subscribeTokenValue(userId, leafNode, userPosition, startPosition, index))
            })
            TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.state + index + userId]?.on()
            TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.progress + index + userId]?.on()
            return () => {
                const tokenName = userId + '_' + index
                if (CellsManager.getInstance().tokenCellRefs[tokenName]) {
                    delete CellsManager.getInstance().tokenCellRefs[tokenName]
                }
            }

        }, [])
        let widthPercentage
        switch (totalNumberOfTokens) {
            case 1:
                widthPercentage = 27
                break
            case 2:
                widthPercentage = 25
                break
            case 3:
                widthPercentage = 25
                break
            case 4:
                widthPercentage = 22
                break
            case 5:
                widthPercentage = 17
                break
            case 6:
                widthPercentage = 15
                break

        }
        const showRed = (userTokens?.filter(t => t.state === Token_Game_State.OUT).length - 1) >= index
        return userPosition === PlayersPosition.bottom && index < (totalNumberOfTokens - 1)
            ? showRed
                ? <RedToken widthPercentage={widthPercentage} />
                : <FastImage style={[styles.wicketIcon, { width: `${widthPercentage}%` }]} source={ImageConstants.CL_WICKET_ICON} resizeMode={'contain'} />
            : <View style={styles.noViewContainer} />
    }

const RedToken = ({ widthPercentage }: { widthPercentage: number }) => {

    const lowerUserId = useSelector((state: RootState) => (state.ludo[PlayersPosition.bottom]?.userId))

    useEffect(() => {
        SoundManager.getInstance().playSound(CricLudoSounds.token_kill)
        TournamentLudoSubscriptionManager.getInstance().subscriptions[FIREBASE_RTDB_CONSTANTS.turnsLeft + '/' + lowerUserId]?.getValue()
    }, [])
    return <View style={[styles.wicketIcon, { width: `${widthPercentage}%` }, styles.redCircle]} />
}

const styles = StyleSheet.create({
    wicketIcon: {
        aspectRatio: 1
    },
    redCircle: {
        backgroundColor: AppColors.palette.redColor,
        borderRadius: 50,
        borderWidth: 1,
        borderColor: AppColors.palette.whiteColor
    },
    noViewContainer: {
        width: 0,
        height: 0
    }
});

