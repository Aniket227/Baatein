import { FlatList, ImageBackground, StyleSheet, Text, View } from "react-native"
import { useCallback, useEffect, useMemo, useState } from "react"
import { BaateinHeader } from "../../components/common/baatein-header"
import { ImageConstants } from "../../constants/image-constants"
import { palette } from "../../theme/palette"
import { useTranslation } from "react-i18next"
import { RecentStoryCard } from "./components/RecentStoryCard"
import { RootState, useAppDispatch, useAppSelector } from "../../store"
import { getRecentStories } from "../../store/slices/storiesSlice"
import { ROUTE_NAMES } from "../../navigation/constants"
import { fonts } from "../../utils/fonts"

const STORY_CARD_HEIGHT = 260
const STORY_CARD_MARGIN = 12
const ROW_HEIGHT = STORY_CARD_HEIGHT + STORY_CARD_MARGIN

export const UpdatesScreen = ({ navigation }: any) => {
    const { t } = useTranslation()
    const { agents, stories, storiesList } = useAppSelector((state: RootState) => state?.stories)
    const userId = useAppSelector((state: RootState)=>state?.userRegister?.userData?.userId)
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);
    const dispatch = useAppDispatch()
    const data = useMemo(
        () => (storiesList?.length % 2 === 1 ? [...(storiesList ?? []), "-1" as string] : (storiesList ?? [])),
        [storiesList]
    )
    const [agentsObj, setAgentsObj] = useState<any>()

    const onSelectStory = useCallback(
        (selectedAgentIndex: number) => {
            navigation?.navigate(ROUTE_NAMES?.STORY_VIEWER_SCREEN, {
                agents: agentsObj,
                stories,
                initialIndex: 0,
                selectedAgentIndex,
                comingFrom: "StoryViewerScreen",
            })
        },
        [navigation, agentsObj, stories]
    )

    useEffect(() => {
        const result = Object.fromEntries(
            Array.isArray(agents)
                ? agents.map(item => [item?.id, item])
                : []
        )
        setAgentsObj(result)
    }, [agents])

    useEffect(() => {
        if (agents?.length <= 0) {
            dispatch(getRecentStories(userId || ""))
        }
    }, [userId, agents?.length, dispatch])

    const keyExtractor = useCallback((item: string, index: number) => {
        if (item === "-1") return `placeholder-${index}`
        return `story-${item}-${index}`
    }, [])

    const renderItem = useCallback(
        ({ item, index }: { item: string; index: number }) => {
            if (item === "-1") return <View style={styles.flex} />
            return (
                <RecentStoryCard
                    index={index}
                    onPress={onSelectStory}
                    storiesData={stories}
                    storyId={item}
                    agent={agentsObj}
                />
            )
        },
        [onSelectStory, stories, agentsObj]
    )

    const getItemLayout = useCallback(
        (_: any, index: number) => ({
            length: ROW_HEIGHT,
            offset: Math.floor(index / 2) * ROW_HEIGHT,
            index,
        }),
        []
    )

    return (
        <View style={styles.mainContainer}>
            <BaateinHeader />
            <ImageBackground source={ImageConstants.GRADIENT_BG_IMAGE} style={styles.container}>
                <Text style={styles.headerText}>{t("home.Recent_Stories") + `(${storiesList?.length ?? 0})`}</Text>
                <FlatList
                    data={data}
                    numColumns={2}
                    keyExtractor={keyExtractor}
                    renderItem={renderItem}
                    getItemLayout={getItemLayout}
                    initialNumToRender={8}
                    maxToRenderPerBatch={6}
                    windowSize={5}
                    removeClippedSubviews={true}
                    showsVerticalScrollIndicator={false}
                />
            </ImageBackground>
        </View>
    )
}
const createStyles = () => StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: palette.whiteColor
    },
    container: {
        flex: 1,
        padding: 10
    },
    flex: {
        flex: 1,
        backgroundColor: palette.transparent
    },
    headerText: {
        fontSize: 20,
        fontFamily: fonts.semibold(),
        color: palette.brownDarkColor
    }
})