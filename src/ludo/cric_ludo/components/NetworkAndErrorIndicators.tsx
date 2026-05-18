import { StyleSheet, View } from "react-native";
import NetworkStrengthIndicator from "../../../components/common/network-strength-indicator";
import React from "react";
import { useNetworkInfo } from "../../../hooks/useNetworkInfo";
import { ISSUE_TYPE, LudoGameplayIssuePopUp } from "./ludo-game-play-issue-popup";
import { palette } from "../../../theme/palette";

interface INetworkAndErrorIndicators {
    gameId: string | null,
    mountNetworkIndicator: boolean
}

export const NetworkAndErrorIndicators = React.memo(({ gameId, mountNetworkIndicator }: INetworkAndErrorIndicators) => {
    const { isConnected, isInternetReachable } = useNetworkInfo();

    return (
        <>
            {mountNetworkIndicator && <NetworkStrengthIndicator positionStyle={styles.positionStyle} gameId={gameId} warnUser />}
            {!isConnected || !isInternetReachable ? (
                <View style={styles.gamePlayIssuePopupContainer}>
                    <LudoGameplayIssuePopUp issueType={ISSUE_TYPE.DISCONNECTED} />
                </View>
            ) : null}
        </>
    );
});

const styles = StyleSheet.create({
    positionStyle: {
        position: 'absolute',
        right: "2%",
        top: "2%",
        zIndex: 2000
    },
    gamePlayIssuePopupContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
        backgroundColor: palette.ludoOverlay,
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        position: 'absolute',
    },
})
