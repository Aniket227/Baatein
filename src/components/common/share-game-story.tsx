import { Image, Modal, StyleSheet, TextInput, ToastAndroid, TouchableOpacity, View } from "react-native"
import { palette } from "../../theme/palette"
import { GameStory } from "../../screens/agentUpdates/components/GameStory"
import { ImageConstants } from "../../constants/image-constants";
import React, { useCallback } from "react";
import { useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { RootState } from "../../store";
import { Api } from "../../services/api/Api";

export const ShareGameStory = (props: any) => {
    const { gameStoryData, onClose, visible } = props;
    const [caption, setCaptionText] = React.useState<string>("")
    const userId = useSelector((state: RootState) => state?.userRegister?.userData?.userId)
    const navigation = useNavigation();
    const uploadGameStory = useCallback(async () => {
        const payload = {
            user_id: userId || '',
            content_type: "game",
            content: {
                text: caption,
                gameStoryData: gameStoryData
            },
            visibility: 'public'
        }
        try {
            const response = await Api.uploadStories(payload)
            if (response.data?.ok) {
                ToastAndroid.showWithGravity(
                    'Story Uploaded Sucessfully',
                    ToastAndroid.LONG,
                    ToastAndroid.CENTER,
                );
            }
            onClose()
            navigation.goBack()
        } catch (err) {
            console.log("upload GameStory", err)
            onClose()
            navigation.goBack()
        }

    }, [caption, gameStoryData, userId])
    return (
        <Modal visible={visible} onRequestClose={onClose} animationType="fade">
            <View style={styles?.container}>
                <GameStory gameStoryData={gameStoryData} />
            </View>
            <View style={styles.btnContainer}>
                <TextInput placeholder='Enter caption...' value={caption} onChangeText={(text) => setCaptionText(text)} placeholderTextColor={palette?.blackColor} style={styles?.textInputStyle} />
                <TouchableOpacity style={styles.sendButton} onPress={uploadGameStory}>
                    <Image source={ImageConstants.MESSAGE_SEND_ICON} style={styles.sendImage} />
                </TouchableOpacity>
            </View>
        </Modal>
    )

}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: palette.blackColor,
    },
    btnContainer: {
        position: "absolute",
        bottom: 20,
        width: "95%",
        flexDirection: "row",
        gap: 10,
        alignSelf: "center"
    },
    textInputStyle: {
        flex: 1,
        backgroundColor: palette?.whiteColor,
        borderRadius: 50,
        borderWidth: 1,
        borderColor: palette?.whiteColor,
        paddingHorizontal: 15,
    },
    sendButton: {
        zIndex: 1,
        width: 50,
        height: 50,
        backgroundColor: palette.purpleColor,
        borderRadius: 50,
        alignItems: "center",
        justifyContent: "center"
    },
    sendImage: {
        width: 20,
        height: 20,
        resizeMode: "contain"
    },
})