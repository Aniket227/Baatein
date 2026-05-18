import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { ImageConstants } from '../../../constants/image-constants';
import { palette } from '../../../theme/palette';
import { WINDOW_WIDTH } from '../../../components/constants/Constants';
import { useTranslation } from 'react-i18next';
import { isSmallWidthScreen } from '../../../utils/common';
import { fonts } from '../../../utils/fonts';
import { RootState, useAppSelector } from '../../../store';

interface GameSelectionModalProps {
  onClose: () => void;
  onSelectGame: (gameType: string) => void;
  isBottom?: boolean
}

const games = [
  {
    id: 'CLASSIC_LUDO',
    title: 'LUDO',
    image: ImageConstants.CLASSIC_LUDO_SM,
  },
  {
    id: 'CRIC_LUDO',
    title: 'CRIC LUDO',
    image: ImageConstants.CRIC_LUDO_SM,
  },
  {
    id: 'HAND_CRICKET',
    title: 'HAND CRICKET',
    image: ImageConstants.HAND_CRICKET_SM,
  },
  {
    id: 'TRUMP_CARD',
    title: 'TRUMP CARDS',
    image: ImageConstants.TRUMP_CARD_SM,
  },
];

export const GameSelectionModal: React.FC<GameSelectionModalProps> = ({
  onClose,
  onSelectGame,
  isBottom
}) => {
  const {t} = useTranslation()
  const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
  const styles = useMemo(() => createStyles(), [isHindiEnabled]);
  return (
    <View style={isBottom ? styles.bottomContainer : styles.container}>
      <Text style={styles.title}>{t("select_game")}</Text>
      <View style={styles.gamesContainer}>
        {games.map((game) => (
          <TouchableOpacity
            key={game.id}
            onPress={() => {
              onSelectGame(game.id);
              onClose();
            }}
            activeOpacity={0.8}
            style={styles.gameCardWrapper}
          >
            <View style={styles.gameIconContainer}>
              <FastImage
                source={game.image}
                style={styles.gameIcon}
                resizeMode={FastImage.resizeMode.contain}
              />
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const createStyles = () => StyleSheet.create({
  container: {
    backgroundColor: palette.whiteColor,
    padding: isSmallWidthScreen ? 15 : 20,
    paddingBottom: 0,
    elevation: 10,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20
  },
  bottomContainer: {
    backgroundColor: palette.whiteColor,
    padding: isSmallWidthScreen ? 15 : 20,
    paddingBottom: 0,
    elevation: 10,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20
  },
  title: {
    fontSize: 14,
    fontFamily: fonts.semibold(),
    color: palette.blackColor,
    textAlign: 'center',
    marginBottom: isSmallWidthScreen ? 10 : 15,
  },
  gamesContainer: {
    width: "100%",
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: isSmallWidthScreen ? 10 : 15,
  },
  gameCardWrapper: {
    flex: 1,
    marginBottom: isSmallWidthScreen ? 10 : 15
  },
  gameCard: {
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 140,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 5,
  },
  gameIconContainer: {
    width: "100%",
    aspectRatio: 1,
    marginBottom: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gameIcon: {
    width: '100%',
    height: '100%',
  },
  gameTitle: {
    fontSize: 12,
    fontFamily: fonts.semibold(),
    color: palette.blackColor,
    textAlign: 'center',
  },
});

