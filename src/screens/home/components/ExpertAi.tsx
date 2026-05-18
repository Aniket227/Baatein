import React, { useEffect, useMemo } from 'react'
import { View, Text, StyleSheet, FlatList } from 'react-native'
import { ExpertCard } from '../components/ExpertCard';
import { ExpertCardSkeleton } from './ExpertCardSkeleton';
import { palette } from '../../../theme/palette';
import { fetchExpertAgents, selectAiState, selectExpertAgents } from '../../../store/slices';
import { useAppDispatch, useAppSelector } from '../../../store';
import { useTranslation } from 'react-i18next';
import { Agent } from '../../../types/aiTypes';
import { ComingSoon } from '../../../components/common/coming-soon';
import { fonts } from '../../../utils/fonts';

interface ExpertAiProps {
    onExpertAiPress: (id: string) => void
    isTabEnabled: boolean
}
export const ExpertAi = ({ onExpertAiPress, isTabEnabled }: ExpertAiProps) => {
    const dispatch = useAppDispatch();
    const { t } = useTranslation();
    const expertAgents = useAppSelector(selectExpertAgents);
    const { isLoadingExpertAgents } = useAppSelector(selectAiState);
    const isHindiEnabled = useAppSelector((s) => s.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);
    const skeletonData = new Array(4).fill(0).map((_, i) => ({ index: i }));
     const data = expertAgents.length % 2 === 1 ? [...expertAgents, { _id: "-1" } as Agent] : expertAgents;
    useEffect(() => {
        if (expertAgents.length === 0) {
            dispatch(fetchExpertAgents());
        }
    }, [])
    return (
        <View style={styles.container}>
        {(isTabEnabled == true) ? <>
            {isLoadingExpertAgents ? (
                <FlatList
                    data={skeletonData}
                    numColumns={2}
                    keyExtractor={(item) => String(item.index)}
                    renderItem={() => <View style={styles.flex}><ExpertCardSkeleton /></View>}
                    showsVerticalScrollIndicator={false}
                />
            ) : expertAgents?.length ? (
                <FlatList
                    data={data}
                    numColumns={2}
                    keyExtractor={(item) => item._id}
                    renderItem={({ item }) => (
                        item._id === '-1' ? (<View style={[styles.flex,{backgroundColor: palette.transparent}]} /> ) :
                        <View style={styles.flex}>
                        <ExpertCard expert={item} onPress={onExpertAiPress} />
                        </View>
                    )}
                    showsVerticalScrollIndicator={false}
                />
            ) : (
                <View style={styles.noExpertContainer}>
                    <Text style={styles.noExpertText}>{t('home.No_Experts_Found')}</Text>
                </View>
            )}
        </> : <ComingSoon/>}
        </View>
    )
}

const createStyles = () => StyleSheet.create({
    container: {
        height: "100%",
        gap: 8,
    },
    flex: {
        flex: 1,
    },
    noExpertContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1
    },
    noExpertText: {
        fontFamily: fonts.semibold(),
        fontSize: 14,
        color: palette.brownDarkColor
    },
});