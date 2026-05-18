
import { isEmpty } from "lodash";
import { StyleSheet, View } from "react-native";
import { SceneMap } from "react-native-tab-view";
import { useSelector } from "react-redux";
import { PSBanner } from "../../components/common/banner-ps";
import { TabsV2 } from "../../components/common/Tabs/tabsv2";
import { isPlaystoreApp, SCREEN_HEIGHT, SCREEN_WIDTH } from "../../components/constants";
import { RootState } from "../../redux/reducers";
import { CLAllContestsScreen } from "./screens/cl-all-contest-screen";
import { CLMyContestsScreen } from "./screens/cl-my-contest-screen";

const GameScreenStates = {
    'ALL_CONTESTS': 0,
    'MY_CONTESTS': 1
}

export enum CLTabNames {
    ALL_CONTESTS = 'ALL_CONTESTS',
    MY_CONTESTS = 'My_CONTESTS',
}
export const CL_ROUTE: any = [
    { key: GameScreenStates.ALL_CONTESTS, title: 'ALL CONTESTS' },
    { key: GameScreenStates.MY_CONTESTS, title: 'MY CONTESTS' },
];

export const CricLudoLobby = () => {
    const psLudoBanners = useSelector((state: RootState) => state.homeBanner?.psLudoBanners);


    return (
        !isPlaystoreApp ?
            <TabsV2
                routes={CL_ROUTE}
                sceneMap={SceneMap({
                    [GameScreenStates.ALL_CONTESTS]: CLAllContestsScreen,
                    [GameScreenStates.MY_CONTESTS]: CLMyContestsScreen,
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

