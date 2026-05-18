import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, Text, Image } from 'react-native';
import { palette } from '../../../theme/palette';
import { ActiveChatItem } from './components/ActiveChatItem';
import { ActiveChatItemSkeleton } from './components/ActiveChatItemSkeleton';
import { BaateinHeader } from '../../../components/common/baatein-header';
import { useAppDispatch, useAppSelector } from '../../../store';
import { fetchActiveChats, refreshActiveChats, selectAiState, selectConversations } from '../../../store/slices/aiSlice';
import { RootState } from '../../../store';
import { useIsFocused } from '@react-navigation/native';
import { ImageConstants } from '../../../constants/image-constants';
import { formatTimestamp } from '../../../utils/common';
import { ROUTE_NAMES } from '../../../navigation/constants';
import { buyStarsLogService, EVENT_KEY, PAGE_VISITED_EVENT } from '../../../services/analyticsService';
import { useTranslation } from 'react-i18next';
import { fonts } from '../../../utils/fonts';

interface ChatItemModel {
    id: string;
    name: string;
    lastMessage: string;
    time: string;
    unread?: number;
    image_url: string;
    agent_id: string;
    isExpert?: boolean;
    tagging?: string;
}

export const ActiveChatsScreen = () => {
    const [refreshing, setRefreshing] = useState(false);
    const dispatch = useAppDispatch();
    const conversations = useAppSelector(selectConversations);
    const { isLoadingConversations } = useAppSelector(selectAiState);
    const { userData } = useAppSelector((state: RootState) => state.userRegister);
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);
    const isFocused = useIsFocused();
    const {t} = useTranslation()

    useEffect(() => {
        const userId = userData?.userId || '';
        if (isFocused) {
            buyStarsLogService(PAGE_VISITED_EVENT, {
                [EVENT_KEY.PAGE_NAME_KEY]: ROUTE_NAMES.ACTIVE_CHATS_SCREEN,
            });
        }
        if (isFocused && userId) {
            dispatch(fetchActiveChats({ userId }));
        }
    }, [isFocused, userData]);

    const handleRefresh = async () => {
        const userId = userData?.userId || '';
        if (!userId) return;
        try {
            setRefreshing(true);
            await dispatch(refreshActiveChats(userId));
        } finally {
            setRefreshing(false);
        }
    };

    const renderChatItem = useCallback(
        ({ item }: { item: (typeof conversations)[0] }) => (
            <ActiveChatItem
                name={item?.agent_name}
                lastMessage={item?.last_message?.content}
                time={formatTimestamp(item?.last_message?.ts)}
                image_url={item?.agent_image_url}
                unread={item?.unread_count}
                conversationId={item?.conversation_id}
                agent_id={item?.agent_id}
                isExpert={item?.isExpert}
                tagging={item?.tagging}
            />
        ),
        []
    );

    const ACTIVE_CHAT_ITEM_HEIGHT = 90;
    const getChatItemLayout = useCallback(
        (_: any, index: number) => ({
            length: ACTIVE_CHAT_ITEM_HEIGHT,
            offset: ACTIVE_CHAT_ITEM_HEIGHT * index,
            index,
        }),
        []
    );

    return (
        <View style={styles.container}>
            <BaateinHeader />
            <View style={styles.innerContainer}>
                <Text style={styles.headerText}>{t('active_chats') +" " +conversations?.length}</Text>
                {(isLoadingConversations && conversations?.length <= 0) ? (
                    <FlatList
                        data={new Array(6).fill(0).map((_, i) => ({ id: String(i) }))}
                        keyExtractor={(item) => item.id}
                        renderItem={() => (
                            <ActiveChatItemSkeleton />
                        )}
                        contentContainerStyle={styles.list}
                        showsVerticalScrollIndicator={false}
                    />
                ) : (conversations?.length > 0) && (
                    <FlatList
                        data={conversations}
                        keyExtractor={(item) => item.conversation_id}
                        renderItem={renderChatItem}
                        onRefresh={handleRefresh}
                        refreshing={refreshing}
                        contentContainerStyle={styles.list}
                        showsVerticalScrollIndicator={false}
                        initialNumToRender={12}
                        maxToRenderPerBatch={8}
                        windowSize={7}
                        removeClippedSubviews={true}
                        getItemLayout={getChatItemLayout}
                    />
                )}
                {(conversations?.length === 0 && !isLoadingConversations) && <View style={styles.noActiveChatsContainer}>
                    <Image source={ImageConstants.NO_ACTIVE_CHATS} style={styles.noActiveChatsImage} />
                    <Text style={styles.noActiveChatsText}>No active chats</Text>
                </View>}
            </View>
        </View>
    );
};

const createStyles = () => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: palette.whiteColor
    },
    innerContainer: {
        flex: 1,
        paddingVertical: 15,
        paddingHorizontal: 15
    },
    list: {
        paddingBottom: 24
    },
    headerText: {
        color: palette.purpleColor,
        fontFamily: fonts.semibold(),
        fontSize: 16
    },
    noActiveChatsContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50,
    },
    noActiveChatsText: {
        color: palette.purpleColor,
        fontFamily: fonts.semibold(),
        fontSize: 16,
        textAlign: 'center',
        marginTop: 12
    },
    noActiveChatsImage: {
        width: 50,
        height: 50,
        resizeMode: 'contain',
    },
});



