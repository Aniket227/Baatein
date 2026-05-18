import React, { useMemo } from "react";
import LinearGradient from "react-native-linear-gradient";
import { palette } from "../../../theme/palette";
import { StyleSheet, Text, View } from "react-native";
import { ImageConstants } from "../../../constants/image-constants";
import { GradientBubble } from "../../home/components/GradientBubble";
import FastImage from "@d11/react-native-fast-image";
import { Agent, AgentV2 } from "../../../types/aiTypes";
import { Astro } from "../../../types/astroTypes";
import { RootState, useAppSelector } from "../../../store";
import { selectAgents, selectExpertAgents } from "../../../store/slices";
import { fonts } from "../../../utils/fonts";


export function NewUserChat({ name, image_url, personality, age, location, _id }: Partial<AgentV2>) {
    const agents = useAppSelector(selectAgents);
    const astroAgents = useAppSelector((state: RootState)=>state?.astro?.astrologers);
    const expertAgents = useAppSelector(selectExpertAgents);
    const mergedAgentData = useMemo<(AgentV2 | Agent | Astro)[]>(() => [
        ...(Array.isArray(agents) ? agents : []),
        ...(Array.isArray(expertAgents) ? expertAgents : []),
        ...(Array.isArray(astroAgents) ? astroAgents : []),
    ], [agents, expertAgents, astroAgents]);
    const styles = useMemo(() => createStyles(), []);
    const resolvedAgent = React.useMemo(() => {
        if (personality) {
            return { name, image_url, personality, age, location, _id };
        }
        return (
            mergedAgentData.find(agent => agent?._id === _id) || {
                name,
                image_url,
                personality,
                age,
                location,
                _id,
            }
        );
    }, [personality, mergedAgentData, _id, name, image_url, age, location]);

    const personalityData = typeof resolvedAgent?.personality === 'object' && resolvedAgent.personality !== null
        ? resolvedAgent.personality
        : undefined;
    const keyTraits =
        personalityData && 'key_traits' in personalityData
            ? (resolvedAgent.personality as any).key_traits
            : undefined;
    const coreInterests =
        personalityData && 'core_interests' in personalityData
            ? (resolvedAgent.personality as any).core_interests
            : undefined;

    return <LinearGradient colors={[palette.baateinThemeColor2, palette.whiteColor]} locations={[0, 0.3]} style={styles.containerStyle}>
        <View style={styles.nameContainer}>
            <Text style={styles.headerText}>{resolvedAgent?.name} {resolvedAgent?.age || ''}</Text>
            {resolvedAgent?.location && <Text style={styles.locationText}>📍 {resolvedAgent?.location}</Text>}
            {!!keyTraits && <GradientBubble gradientColor={[palette.purpleColorOpacity10, palette.purpleColorOpacity10]} imagePath={ImageConstants.USER_ICON} text={keyTraits} />}
            {!!coreInterests && <GradientBubble gradientColor={[palette.pinkOpacity10, palette.pinkOpacity10]} imagePath={ImageConstants.HEART_ICON} text={coreInterests} />}
        </View>
        <View style={styles.imageWrapper}>
            <FastImage
                source={{ uri: image_url }}
                style={styles.profileImage}
            />
        </View>
    </LinearGradient>
}
const createStyles = () => StyleSheet.create({
    containerStyle: {
        width: "100%",
        alignItems: "center",
        borderBottomLeftRadius: 15,
        borderBottomRightRadius: 15,
        boxShadow: '0px 4px 10px rgba(0,0,0,0.25)',
        padding: 10,
        paddingBottom: 50,
        backgroundColor: palette.whiteColor
    },
    nameContainer: {
        width: "65%",
    },
    headerText: {
        color: palette.blackColor,
        fontFamily: fonts.semibold(),
        fontSize: 24,
        lineHeight: 28
    },
    locationText: {
        fontSize: 14,
        color: palette.blackColor,
        fontFamily: fonts.regular(),
        marginBottom: 10
    },
    imageWrapper: {
        width: 100,
        height: 100,
        alignItems: "center",
        position: 'absolute',
        bottom: -50,
        zIndex: 1
    },
    profileImage: {
        width: "100%",
        height: "100%",
        borderRadius: 50,
        borderWidth: 4,
        borderColor: palette.whiteColor,
        backgroundColor: palette.whiteColor,
    }
})