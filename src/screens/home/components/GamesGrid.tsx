import React, { memo, useMemo } from 'react'
import { View, Text, StyleSheet, Image, TouchableOpacity, FlatList } from 'react-native'
import { ImageConstants } from '../../../constants/image-constants'
import { palette } from '../../../theme/palette'
import { useTranslation } from 'react-i18next'

export type GameTile = {
    id: string
    title: string
    image: any
}

interface GamesGridProps {
    onPressGame?: (id: string) => void
}

export const GamesGrid = memo(({ onPressGame }: GamesGridProps) => {
    const { t } = useTranslation();

    const games: GameTile[] = useMemo(() => ([
        { id: 'CLASSIC_LUDO', title: 'Ludo', image: ImageConstants.CLASSIC_LUDO_TAB },
        { id: 'CRIC_LUDO', title: 'Cric Ludo', image: ImageConstants.CRIC_LUDO_TAB },
        { id: 'TRUMP_CARD', title: 'Trump Cards', image: ImageConstants.TRUMP_CARD_TAB },
        { id: 'HAND_CRICKET', title: 'Hand Cricket', image: ImageConstants.HAND_CRICKET_TAB },
    ]), [t]);

    const renderItem = ({ item }: { item: GameTile }) => (
        <TouchableOpacity style={styles.tileContainer} onPress={() => onPressGame?.(item.id)}>
            <Image source={item.image} style={styles.tileImage} />
        </TouchableOpacity>
    )

    return (
        <FlatList
            data={games}
            keyExtractor={(g) => g.id}
            renderItem={renderItem}
            numColumns={2}
            columnWrapperStyle={styles.row}
            showsVerticalScrollIndicator={false}
        />
    )
})

const styles = StyleSheet.create({
    row: {
        justifyContent: 'space-between'
    },
    tileContainer: {
        width: '50%',
        aspectRatio: 1,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'flex-end',
    },
    tileImage: {
        width: "100%",
        height: "100%",
        resizeMode: 'stretch',
    },
})


