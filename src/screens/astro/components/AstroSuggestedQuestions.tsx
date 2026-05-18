import React, { memo, useCallback, useMemo, useRef, useState } from 'react';
import {
    View,
    StyleSheet,
    Text,
    Pressable,
    Animated,
    Easing,
    FlatList,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { fonts } from '../../../utils/fonts';
import { palette } from '../../../theme/palette';
import { RootState, useAppDispatch, useAppSelector } from '../../../store';
import FastImage from '@d11/react-native-fast-image';
import { ImageConstants } from '../../../constants/image-constants';
import { removeLastMessage } from '../../../store/slices';

interface Props {
    conversationId: string;
    suggestedQuestions: any;
    onQuestionPress?: (question: string) => void;
}

const AstroSuggestedQuestionsComponent: React.FC<Props> = ({
    conversationId,
    suggestedQuestions,
    onQuestionPress,
}) => {
    const { t } = useTranslation();
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);
    const [show, setShow] = useState(true);
    const [contentHeight, setContentHeight] = useState<number | null>(null);
    const dispatch = useAppDispatch()
    const animation = useRef(new Animated.Value(1)).current;

    const toggleQuestions = useCallback(() => {
        const next = !show;
        setShow(next);

        Animated.timing(animation, {
            toValue: next ? 1 : 0,
            duration: 350,
            easing: Easing.out(Easing.ease),
            useNativeDriver: false,
        }).start();
    }, [show, animation]);

    const containerHeight = animation.interpolate({
        inputRange: [0, 1],
        outputRange: [0, contentHeight || 0],
    });

    const onPressItem = useCallback(
        (title: string) => {
            dispatch(removeLastMessage({conversationId}))
            onQuestionPress?.(title);
        },
        [onQuestionPress,conversationId],
    );

    const renderItem = useCallback(
        ({ item }: any) => (
            <Pressable
                style={styles.questionCard}
                onPress={() => onPressItem(item)}>
                <Text style={styles.questionText}>{item}</Text>
                <Text style={styles.arrow}>{'>'}</Text>
            </Pressable>
        ),
        [styles, onPressItem],
    );

    const keyExtractor = useCallback((item: any) => item, []);
    const showHideImg = useMemo(() => {
        return show ? ImageConstants.SHOW_ICON : ImageConstants.HIDE_ICON
    }, [show])

    const showHideTxt = useMemo(() => {
        return show ? t('astro.show') : t('astro.hide')
    }, [show])

    return (
        <View style={styles.mainContainer}>
            {/* Header */}
            <View style={styles.headerRow}>
                <Text style={styles.title}>{t('astro.suggested_questions')}</Text>

                <Pressable style={styles.hideButton} onPress={toggleQuestions}>
                    <Text style={styles.hideText}>{showHideTxt}</Text>
                    <FastImage source={showHideImg} resizeMode='contain' style={styles?.hideImage} />
                </Pressable>
            </View>

            {/* Hidden Measurer */}
            <View
                pointerEvents="none"
                style={styles.hiddenMeasureContainer}
                onLayout={(event) => {
                    if (contentHeight !== null) return;

                    const height = event.nativeEvent.layout.height;

                    if (height > 0) {
                        setContentHeight(height);
                    }
                }}>
                <FlatList
                    data={suggestedQuestions}
                    keyExtractor={keyExtractor}
                    renderItem={renderItem}
                    scrollEnabled={false}
                />
            </View>

            {/* Animated List */}
            {contentHeight !== null && (
                <Animated.View
                    style={{
                        height: containerHeight,
                        opacity: animation,
                        overflow: 'hidden',
                    }}>
                    <FlatList
                        data={suggestedQuestions}
                        keyExtractor={keyExtractor}
                        renderItem={renderItem}
                        scrollEnabled={false}
                        showsVerticalScrollIndicator={false}
                    />
                </Animated.View>
            )}
        </View>
    );
};

export const AstroSuggestedQuestions = memo(AstroSuggestedQuestionsComponent);

const createStyles = () =>
    StyleSheet.create({
        mainContainer: {
            borderRadius: 15,
            borderWidth: 1,
            backgroundColor: palette.softLinen,
            borderColor: palette.linenBeige,
            paddingHorizontal: 10,
            paddingTop: 10,
            marginHorizontal: 16,
            marginBottom: 10,
        },
        headerRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
        },
        title: {
            fontSize: 14,
            fontFamily: fonts.semibold(),
            color: palette.cedarBrown,
        },
        hideButton: {
            borderWidth: 1,
            borderColor: '#AFAFAE',
            borderRadius: 8,
            paddingHorizontal: 10,
            paddingVertical: 3,
            flexDirection: "row",
            gap: 5,
            alignItems: "center"
        },
        hideImage: {
            width: 20,
            height: 12
        },
        hideText: {
            fontSize: 12,
            fontFamily: fonts.semibold(),
            color: palette.blackColor,
        },
        hiddenMeasureContainer: {
            position: 'absolute',
            opacity: 0,
            zIndex: -1,
            left: 10,
            right: 10,
        },
        questionCard: {
            backgroundColor: palette.peachBlush,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: palette.warmSand,
            paddingHorizontal: 10,
            paddingVertical: 7,
            marginBottom: 10,
            flexDirection: 'row',
            alignItems: 'center',
        },
        questionText: {
            flex: 1,
            fontSize: 12,
            fontFamily: fonts.semibold(),
            color: palette.blackColor,
            paddingRight: 10,
        },
        arrow: {
            fontSize: 20,
            fontFamily: fonts.bold(),
            color: palette.blackColor,
        },
    });