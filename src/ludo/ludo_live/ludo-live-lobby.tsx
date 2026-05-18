import { SceneMap } from "react-native-tab-view";
import { TabsV2 } from "../../components/common/Tabs/tabsv2";
import { LudoLiveAllContestsScreen } from "./screens/ludo-live-all-contest-screen";
import { isPlaystoreApp, SCREEN_HEIGHT, SCREEN_WIDTH } from "../../components/constants/Constants";
import { isEmpty } from "lodash";
import { useSelector } from "react-redux";
import { RootState } from "../../store";
import { StyleSheet, View } from "react-native";
import { PSBanner } from "../../components/common/banner-ps";

const GameScreenStates = {
    'ALL_CONTESTS': 0,
    'MY_CONTESTS': 1
}

export enum LudoLiveTabNames {
    ALL_CONTESTS = 'ALL_CONTESTS',
    MY_CONTESTS = 'MY_CONTESTS',
}

export const LUDO_LIVE_ROUTE: any = [
    { key: GameScreenStates.ALL_CONTESTS, title: 'ALL CONTESTS' },
    { key: GameScreenStates.MY_CONTESTS, title: 'MY CONTESTS' },
];

export const LudoLiveLobby = () => {
    const psLudoBanners = useSelector((state: RootState) => state.homeBanner?.psLudoBanners);

    return (
        !isPlaystoreApp ?
            <TabsV2
                routes={LUDO_LIVE_ROUTE}
                sceneMap={SceneMap({
                    [GameScreenStates.ALL_CONTESTS]: LudoLiveAllContestsScreen,
                    [GameScreenStates.MY_CONTESTS]: () => <View />,
                })}
            />
            : !isEmpty(psLudoBanners) ?
                <View style={styles.psBannerContainer}>
                    <PSBanner banners={psLudoBanners} />
                </View>
                : null
    );
};

const styles = StyleSheet.create({
    psBannerContainer: { width: SCREEN_WIDTH, height: SCREEN_HEIGHT * 0.70 }
}) 