import { CameraRoll } from "@react-native-camera-roll/camera-roll";
import { useEffect, useState } from "react";
import { Dimensions, FlatList, Image, Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { palette } from "../../../theme/palette";
import { ImageConstants } from "../../../constants/image-constants";
import { fonts } from "../../../utils/fonts";
const { width } = Dimensions.get('window');
export default function GalleryModal({
    visible,
    onClose,
    onSelect,
    getImageUriWithExtension
}: {
    visible: boolean;
    onClose: () => void;
    onSelect: (uri: string, type: string) => void;
    getImageUriWithExtension: (item:any) => {uri: string, type?: string}
}) {
    const [photos, setPhotos] = useState<any[]>([]);
    const [cursor, setCursor] = useState<string | null>(null);

    useEffect(() => {
        if (visible) loadPhotos();
    }, [visible]);

    const loadPhotos = async () => {
        const res = await CameraRoll.getPhotos({
            first: 50,
            after: cursor || undefined,
            assetType: 'Photos',
        });

        setPhotos(prev => [...prev, ...res.edges]);
        setCursor(res.page_info.end_cursor);
    };

    return (
        <Modal visible={visible} animationType="slide">
            <View style={styles.galleryScreen}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose}>
                        <Image source={ImageConstants.CLOSE_ICON} resizeMode='contain' style={styles.imageStyle} />
                    </TouchableOpacity>
                    <Text style={styles.textStyle}>Gallery</Text>
                </View>
                <FlatList
                    data={photos}
                    numColumns={3}
                    keyExtractor={(_, i) => i.toString()}
                    onEndReached={loadPhotos}
                    renderItem={({ item }) => {
                        const { uri , type} = getImageUriWithExtension(item);
                        return (
                            <TouchableOpacity onPress={() => onSelect(uri, type)}>
                                <Image source={{ uri }} style={styles.gridImage} />
                            </TouchableOpacity>
                        );
                    }}
                />
            </View>
        </Modal>
    );
}
const styles = StyleSheet.create({
    galleryScreen: {
        flex: 1,
        backgroundColor: 'black',
    },
    header: {
        backgroundColor: palette.blackColor,
        paddingVertical: 10,
        paddingHorizontal: 10,
        flexDirection: "row",
        alignItems: "center"
    },
    gridImage: {
        width: width / 3,
        height: width / 3,
    },
    imageStyle: {
        width: 20,
        height: 20
    },
    textStyle: {
        color: palette.whiteColor,
        fontSize: 16,
        fontFamily : fonts.regular(),
        marginLeft: "35%",
        lineHeight: 16
    }
})