import React from 'react';
import {
    View,
    StyleSheet,
    Image,
    TouchableOpacity,
    TextInput,
} from 'react-native';
import { ImageConstants } from '../../../constants/image-constants';
import { palette } from '../../../theme/palette';
import { ROUTE_NAMES } from '../../../navigation/constants';

export default function PreviewScreen({
    uri,
    type,
    onSend,
    onCancel,
    from,
    setCaptionText,
    caption
}: {
    uri: string;
    type?: string;
    onSend: (uri: string, type?: string, caption?: string) => void;
    onCancel: () => void;
    from?: string;
    setCaptionText: (a: string)=>void;
    caption: string
}) {
    return (
        <View style={styles.container}>
            <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
                <Image source={ImageConstants.CLOSE_ICON} style={styles.closeImage} />
            </TouchableOpacity>
            <Image source={{ uri }} style={styles.image} resizeMode="contain" />
            <View style={styles.btnContainer}>
                {from == ROUTE_NAMES?.HOME_SCREEN ? <TextInput placeholder='Enter caption...' value={caption} onChangeText={(text) => setCaptionText(text)} placeholderTextColor={palette?.blackColor} style={styles?.textInputStyle} /> : <View style={styles?.flex}/>}
                <TouchableOpacity style={styles.sendButton} onPress={() => onSend(uri, type, caption)}>
                    <Image source={ImageConstants.MESSAGE_SEND_ICON} style={styles.sendImage} />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    flex: {
        flex: 1
    },
    container: {
        flex: 1,
        backgroundColor: 'black',
        justifyContent: 'center',
        alignItems: 'center',
    },
    image: {
        width: "100%",
        height: "80%",
        backgroundColor: palette.blackColor
    },
    sendButton: {
        // position: "absolute",
        zIndex: 1,
        // right: 20,
        // bottom: 20,
        width: 50,
        height: 50,
        backgroundColor: palette.purpleColor,
        borderRadius: 50,
        alignItems: "center",
        justifyContent: "center"
    },
    cancelButton: {
        position: 'absolute',
        zIndex: 10,
        top: 10,
        left: 10,
        borderRadius: 8,
    },
    sendImage: {
        width: 20,
        height: 20,
        resizeMode: "contain"
    },
    closeImage: {
        width: 30,
        height: 30,
        resizeMode: "contain"
    },
    btnContainer: {
        position: "absolute",
        bottom: 20,
        width: "95%",
        flexDirection: "row",
        gap: 10
    },
    textInputStyle: {
        flex: 1,
        backgroundColor: palette?.whiteColor,
        borderRadius: 50,
        borderWidth: 1,
        borderColor: palette?.whiteColor,
        paddingHorizontal:15,
    }
});
