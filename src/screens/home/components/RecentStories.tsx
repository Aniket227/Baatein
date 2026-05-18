import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { palette } from "../../../theme/palette";
import DashedAvatar from "./DashedAvatar";
import { useTranslation } from "react-i18next";
import { useNavigation } from "@react-navigation/native";
import { RootState, useAppSelector } from "../../../store";
import { ROUTE_NAMES } from "../../../navigation/constants";
import { useSelector } from "react-redux";
import { fonts } from "../../../utils/fonts";
import { useMemo } from "react";

interface RecentStoriesProps {
    onStoryPress: ()=>void
}

interface UserStoryProps {
    imageUrl: string;
    onStoryPress: ()=>void;
    addNewStory: ()=>void;
}

export function RecentStories({onStoryPress}: RecentStoriesProps) {
    const { t } = useTranslation()
    const navigation = useNavigation()
    const { agents, stories, myStories } = useAppSelector((state: RootState) => state?.stories)
    const isStoryEnabled = useSelector((state: RootState)=>state?.remoteConfig?.isStoryEnabled)
    const googleUserData = useAppSelector((state: RootState) => state.user.googleUserData);
    const userId = useAppSelector((state: RootState) => state?.userRegister?.userData?.userId);
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);
    if(isStoryEnabled != true) return

    const onPressStory = (selectedAgentIndex: number) => {
        navigation?.navigate(ROUTE_NAMES.STORY_VIEWER_SCREEN, { agents, stories, initialIndex: 0,  selectedAgentIndex });
    }

    const onPressMyStory = () => {
        const myUser = {
            id: userId,
            name: googleUserData?.userProfileName,
            image_url: googleUserData?.userAvatar,
            stories: myStories,
        }
        navigation?.navigate(ROUTE_NAMES.STORY_VIEWER_SCREEN, { agents: [myUser, ...agents], stories, initialIndex: 0, selectedAgentIndex: 0 });
    }

    return <View style={styles.containerStyle}>
        {/* <Text allowFontScaling={false} style={styles.headerText}>{t("home.Recent_Stories")}</Text> */}
        <FlatList
            data={agents}
            key="recent-stories"
            removeClippedSubviews={false}
            ListHeaderComponent={<DashedAvatar index={-1} onMyStoryPress={onStoryPress} onPressStory={myStories?.length > 0 ? onPressMyStory : onStoryPress} name={t('your_story')} image={googleUserData?.userAvatar} dashCount={myStories?.length || 0} />}
            contentContainerStyle={styles.listContainer}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item, index }) => <DashedAvatar index={index} onPressStory={onPressStory} name={item?.name} image={item?.image_url} dashCount={item?.stories?.length} />}
            horizontal />
    </View>
}

const createStyles = () => StyleSheet.create({
    containerStyle: {
        gap: 10,
        width: "100%",
        alignSelf: "center"
    },
    headerText: {
        color: palette.blackColor,
        fontSize: 14,
        fontFamily: fonts.semibold()
    },
    listContainer: {
        columnGap: 10
    }
})