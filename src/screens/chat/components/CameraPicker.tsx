import React, { useEffect, useRef, useState } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    Image,
    TouchableOpacity,
    Dimensions,
    Text,
    Modal,
} from 'react-native';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import GalleryModal from './GalleryModal';
import { ImageConstants } from '../../../constants/image-constants';
import PreviewScreen from './PreviewScreen';
import { clearTempCameraFile } from '../../../utils/s3-file-uploader';

const { width } = Dimensions.get('window');
const THUMB_SIZE = 70;

export default function CameraPicker({
    onMediaSelected,
    onClose,
    from
}: {
    onMediaSelected?: (uri: string, type?: string, caption?: string) => void;
    onClose: (valve: boolean) => void;
    from?: string
}) {
    const cameraRef = useRef<Camera>(null);
    const [cameraPosition, setCameraPosition] = useState<'back' | 'front'>('back');
    const device = useCameraDevice(cameraPosition);
    const [photos, setPhotos] = useState<any[]>([]);
    const [selectedUri, setSelectedUri] = useState<string | null>(null);
    const [galleryVisible, setGalleryVisible] = useState(false);
    const [previewUri, setPreviewUri] = useState<string | null>(null);
    const [previewType, setPreviewType] = useState<string | undefined>(undefined);
    const [captionText, setCaptionText] = useState<string>('')
    const handleMediaSelected = (uri: string, type?: string) => {
        setPreviewUri(uri);
        setPreviewType(type);
    };

    useEffect(() => {
        (async () => {
            await Camera.requestCameraPermission();
            await Camera.requestMicrophonePermission();
        })();
    }, []);

    useEffect(() => {
        CameraRoll.getPhotos({
            first: 20,
            assetType: 'Photos',
        }).then(res => setPhotos(res.edges));
    }, []);

    const takePhoto = async () => {
        if (!cameraRef.current) return;
        const photo = await cameraRef.current.takePhoto();
        const uri = `file://${photo.path}`;
        handleMediaSelected(uri)
    };

    const getImageUriWithExtension = (item: any) => {
        let uri = item.node.image.uri;
        let ext = 'jpg';
        if (!/\.\w+$/?.test(uri)) {
            if (item?.node?.type) {
                const match = item?.node?.type?.match(/image\/(\w+)/);
                if (match) ext = match[1];
            }
        }

        return { uri, type: ext };
    };

    const onCancel = () => {
        if (!previewType) {
            clearTempCameraFile(previewUri || '')
        }
        setPreviewUri(null)
        setPreviewType(undefined)
    }

    if (!device) return null;

    return (
        <View style={styles.container}>
            {previewUri ? (
                <PreviewScreen
                    from={from}
                    uri={previewUri}
                    type={previewType}
                    onCancel={onCancel}
                    caption={captionText}
                    setCaptionText={setCaptionText}
                    onSend={(uri, type, caption) => {
                        onMediaSelected?.(uri, type, caption);
                        setPreviewUri(null);
                        onClose(true);
                    }}
                />
            ) : (
                <>
                    <Camera
                        ref={cameraRef}
                        style={styles.camera}
                        device={device}
                        isActive
                        photo
                    />

                    {/* CAMERA CONTROLS */}
                    <View style={styles.controls}>
                        <TouchableOpacity
                            style={styles.galleryIcon}
                            onPress={() => setGalleryVisible(true)}
                        >
                            <Image source={ImageConstants.GALLERY_ICON} resizeMode='contain' style={styles.galleryImage} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.captureButton} onPress={takePhoto} />
                        <TouchableOpacity style={styles.galleryIcon} onPress={() => setCameraPosition(p => (p === 'back' ? 'front' : 'back'))}>
                            <Text style={styles.controlText}>↺</Text>
                        </TouchableOpacity>
                    </View>

                    {/* GALLERY STRIP */}
                    <View style={styles.galleryContainer}>
                        <FlatList
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            data={photos}
                            keyExtractor={(_, i) => i.toString()}
                            contentContainerStyle={{ paddingHorizontal: 10 }}
                            renderItem={({ item }) => {
                                const { uri, type } = getImageUriWithExtension(item);
                                return (
                                    <TouchableOpacity
                                        onPress={() => {
                                            handleMediaSelected(uri, type)
                                        }}
                                    >
                                        <Image
                                            source={{ uri }}
                                            style={[
                                                styles.thumbnail,
                                                selectedUri === uri && styles.selectedThumbnail,
                                            ]}
                                        />
                                    </TouchableOpacity>
                                );
                            }}
                        />
                    </View>

                    {/* FULL GALLERY */}
                    <GalleryModal
                        visible={galleryVisible}
                        onClose={() => setGalleryVisible(false)}
                        getImageUriWithExtension={getImageUriWithExtension}
                        onSelect={(uri, type) => {
                            setGalleryVisible(false);
                            handleMediaSelected(uri, type)
                        }}
                    />
                </>)}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        height: "100%",
        backgroundColor: 'black',
    },
    galleryIcon: {
        width: 50,
        height: 50,
        borderRadius: 50,
        backgroundColor: '#1c1c1c',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    galleryImage: {
        width: "50%",
        height: "50%",
    },
    camera: {
        flex: 1,
    },
    controls: {
        position: 'absolute',
        bottom: 110,
        width,
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    captureButton: {
        width: 70,
        height: 70,
        borderRadius: 35,
        borderWidth: 5,
        borderColor: 'white',
    },
    controlText: {
        color: '#898B8A',
        fontSize: 30,
        lineHeight: 28,
        bottom: 4,
        textAlign: "center"
    },
    galleryContainer: {
        height: 100,
        backgroundColor: '#000',
        paddingVertical: 10,
    },
    thumbnail: {
        width: THUMB_SIZE,
        height: THUMB_SIZE,
        borderRadius: 8,
        marginRight: 10,
    },
    selectedThumbnail: {
        borderWidth: 2,
        borderColor: '#25D366', // WhatsApp green
    },
});
