import React, { useMemo, useRef, useState } from 'react';
import { View, ActivityIndicator, BackHandler, Alert, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { Header } from '../components/common/header';
import { palette } from '../theme/palette';
import { fonts } from '../utils/fonts';
import { RootState, useAppSelector } from '../store';

const WebViewScreen = () => {
    const route = useRoute<any>();
    const webViewRef = useRef<WebView>(null);
    const [canGoBack, setCanGoBack] = useState(false);
    const navigation = useNavigation()
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);
    const webUrl = route.params?.url;
    const headerText = route?.params?.headerText;

    // Handle Android back button
    useFocusEffect(
        React.useCallback(() => {
            const onBackPress = () => {
                if (canGoBack && webViewRef.current) {
                    webViewRef.current.goBack();
                    return true;
                }
                return false;
            };

            const listner = BackHandler.addEventListener('hardwareBackPress', onBackPress);
            return () =>
                listner.remove()
        }, [canGoBack])
    );

    if (!webUrl) {
        Alert.alert('Error', 'No URL provided');
        return null;
    }

    const onGoBack = () => {
        navigation.goBack()
    }

    return (
        <View style={{ flex: 1 }}>
            <Header title={headerText} backButtonStyle={styles.backButtonStyle} showBackButton={true} containerStyle={styles.headerContainer} titleTextStyle={styles.titleTextStyle} onGoBack={onGoBack} />
            <WebView
                ref={webViewRef}
                source={{ uri: webUrl }}
                onNavigationStateChange={(navState) =>
                    setCanGoBack(navState.canGoBack)
                }
                javaScriptEnabled
                domStorageEnabled
                startInLoadingState
                allowsBackForwardNavigationGestures
            />
        </View>
    );
};

const createStyles = () => StyleSheet.create({
    backButtonStyle: {
        width: 18,
        height: 18,
        marginRight: 10
    },
    headerContainer: {
        backgroundColor: palette.whiteColor,
        width: "100%",
        overflow: "visible",
        paddingVertical: 15,
        paddingHorizontal: 20,
        elevation: 5,
    },
    titleTextStyle: {
        fontSize: 16,
        fontFamily: fonts.semibold(),
        color: palette.blackColor
    }
})

export default WebViewScreen;
