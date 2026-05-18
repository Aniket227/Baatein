import React, { memo, useCallback, useEffect, useMemo } from 'react'
import { View, StyleSheet, Text, FlatList, ImageBackground } from 'react-native'
import { useAppDispatch, useAppSelector } from '../../store'
import { useTranslation } from 'react-i18next'
import { fonts } from '../../utils/fonts'
import { palette } from '../../theme/palette'
import FastImage from '@d11/react-native-fast-image'
import { ImageConstants } from '../../constants/image-constants'
import { ButtonWithImage } from '../../components/common/button-with-image'
import { useNavigation } from '@react-navigation/native'
import { ROUTE_NAMES } from '../../navigation/constants'
import { fetchAstrologer } from '../../store/slices/astroSlice'
import ExpertCardSkeleton from '../home/components/ExpertCardSkeleton'
import { buyStarsLogService, CLICK_EVENT, EVENT_KEY } from '../../services/analyticsService'
import { Api } from '../../services/api/Api'
import { Astro } from '../../types/astroTypes'
import ExpertAstro from './components/ExpertAstro'
import { AstroCard } from './components/AstroCard'
const dummyAstro = {
    _id: "-1",
    id: -1,
    name: "",
    age: 0,
    location: "",
    tagging: "",
    languages: [],
    image_url: "",
    avatar: "",
    description: "",
    personality: "",
    sRank: 0,
    isExpert: true
}
const skeletonData = new Array(4).fill(0).map((_, i) => ({ index: i }));
export const AstroOnboarding = memo(() => {
    const astrologers = useAppSelector((state) => state.astro.astrologers);
    const isLoadingAstrologers = useAppSelector((state) => state.astro.isLoadingAstro)
    const kundlis = useAppSelector((state) => state.astro.kundlis);
    const userId = useAppSelector((state) => state.userRegister.userData?.userId);
    const dispatch = useAppDispatch();
    const { t } = useTranslation();
    const navigation = useNavigation()
    const isHindiEnabled = useAppSelector((s) => s.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);
    const data = useMemo(() => {
        return astrologers?.length % 2 === 1 ? [...astrologers, dummyAstro] : astrologers;
    }, [astrologers])

    useEffect(() => {
        dispatch(fetchAstrologer("astrologer"))
    }, [])

    const onStartOnboardingJourney = useCallback(() => {
        navigation?.navigate(ROUTE_NAMES.ASTRO_ONBOARDING_JOURNEY);
    }, [])

    const onExpertAiPress = useCallback(async (expertAgent: Astro) => {
        buyStarsLogService(CLICK_EVENT, {
            [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.HOME_SCREEN,
            [EVENT_KEY.WIDGET_NAME_KEY]: "Astro_Item",
        })
        const payload = {
            user_id: userId || "",
            agent_id: expertAgent?._id,
            profile_id: expertAgent?._id
        }

        const conversationIdResponse = await Api.createConversationId(payload)
        navigation.navigate(ROUTE_NAMES.CHAT_SCREEN, { conversation_id: conversationIdResponse?.data?.conversation_id, agent_id: expertAgent?._id, agentData: expertAgent, isExpertAstro: true })
    }, [userId])

    const onChatNow = useCallback(() => {
        navigation.navigate(ROUTE_NAMES.ASTRO_ONBOARDING_JOURNEY)
    }, [])

    const renderExpertAstroSkelton = useCallback(()=>{
        return (<View style={styles.flex}><ExpertCardSkeleton /></View>)
    },[])

    const renderExpertAstro = useCallback(({item, index}: any)=>{
        return (item._id === '-1' ? (<View style={[styles.flex1, { backgroundColor: palette.transparent }]} />) :
        <View style={styles.flex1}>
            <ExpertAstro expert={item} onPress={onExpertAiPress} />
        </View>)
    },[])

    return (
        <View style={styles.container}>
            {kundlis?.length == 0 ? <View style={styles.flex1} >
                {astrologers?.length > 0 && <AstroCard chatNow={onChatNow} agent={astrologers?.[0]} />}
                <View style={styles.flex} >
                    <FastImage source={ImageConstants.ASTRO_ONBOARDING} style={styles.onBoardingImage} resizeMode='contain' />
                </View>
                <View style={styles?.footerContainer}>
                    <View style={styles.firstSession}>
                        <FastImage source={ImageConstants.LEFT_STARS} style={styles?.starsImg} resizeMode='contain' />
                        <Text style={styles.firstSessionText}>{t('astro.your_first_session_is', { firstSession: 'FREE' })}</Text>
                        <FastImage source={ImageConstants.RIGHT_STARS} style={styles?.starsImg} resizeMode='contain' />
                    </View>
                    <ButtonWithImage
                        touchEnabled={true}
                        buttonTitle={t('astro.enter_details')}
                        containerStyle={styles.nextBtnContainer}
                        onButtonPress={onStartOnboardingJourney}
                        buttonTitleStyle={styles.nextBtnText} />
                </View>
            </View> : <View style={styles.flex1}>
                {(isLoadingAstrologers && astrologers?.length === 0) ? <FlatList
                    data={skeletonData}
                    numColumns={2}
                    keyExtractor={(item) => String(item.index)}
                    renderItem={renderExpertAstroSkelton}
                    showsVerticalScrollIndicator={false}
                /> :
                    <FlatList
                        data={data}
                        numColumns={2}
                        keyExtractor={(item) => item?._id?.toString()}
                        renderItem={renderExpertAstro}
                        showsVerticalScrollIndicator={false}
                    />}
            </View>}
        </View>
    )
})

const createStyles = () => StyleSheet.create({
    container: {
        flex: 1,
        marginVertical: 10,
    },
    flex1: {
        flex: 1
    },
    flex: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center"
    },
    headerText: {
        fontFamily: fonts.medium(),
        fontSize: 20,
        lineHeight: 26,
        color: palette.blackColor
    },
    subHeaderText: {
        fontFamily: fonts.regular(),
        fontSize: 14,
        lineHeight: 20,
        color: palette.blackColor
    },
    onBoardingImage: {
        width: '100%',
        height: "100%",
        marginTop: 10,
    },
    nextBtnContainer: {
        backgroundColor: palette.purpleColor,
        paddingHorizontal: 15,
        paddingVertical: 12,
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 10,
        marginVertical: 20,
    },
    nextBtnText: {
        fontSize: 18,
        fontFamily: fonts.semibold(),
        color: palette.whiteColor,
    },
    firstSession: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center"
    },
    firstSessionText: {
        color: "#FF9151",
        fontSize: 12,
        fontFamily: fonts.semibold()
    },
    starsImg: {
        width: 40,
        height: 10
    },
    footerContainer: {
        alignSelf: "center"
    }
});