import React from 'react';
import { ImageBackground, Text, TouchableOpacity, View } from 'react-native';
import { ImageConstants } from '../../constants/image-constants';
import { PlayerType } from '../normal-tc-redux/actions/type-definitions/normal-tc-game-state';
import { NormalTCPlayerInfo } from './normal-tc-player-info';
import { NormalTCPlayerStat } from './normal-tc-player-stat';
import { styles } from './styles/normal-tc-player-stat-card-styles';
import { buyStarsLogService } from '../../services/analyticsService';
import { TC_V4_EVENT_KEY } from '../../services/analyticsService/trump-event-constants';
import LinearGradient from 'react-native-linear-gradient';
import { useTranslation } from 'react-i18next';
import { statSize } from './normal-tc-user-card';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
// import { RootState } from '../../redux/reducers';

interface INormalTCPlayerStatCard {
  playerInfo: any,
  playerId: string,
  captVCSelected: boolean,
  updateCaptSelection: any,
  updateCaptId: any,
  updateVCaptId: any,
  captId: string,
  vCaptId: string
}

export const NormalTCPlayerStatCard: React.FC<INormalTCPlayerStatCard> = (props) => {

  const isViceCaptAllowed = useSelector((state: RootState) => state.nTCStaticDataReducer.isViceCaptAllowed);
  const tableId = useSelector((state: RootState) => state.nTCStaticDataReducer?.tableId) || ''

  const { playerInfo, playerId, updateCaptId, updateVCaptId, captId, vCaptId, captVCSelected } = props
  const { t } = useTranslation();

  const playerCardType = playerInfo?.tier === PlayerType.gold ?
    ImageConstants.NORMAL_TC_GOLD_CARD
    : playerInfo?.tier === PlayerType.silver ?
      ImageConstants.NORMAL_TC_SILVER_CARD
      : ImageConstants.NORMAL_TC_BRONZE_CARD

  const handleCaptainSelection = () => {
    if (vCaptId === playerId) {
      updateCaptId(captId)
      updateVCaptId("")
    } else {
      updateCaptId(playerId)
    }
    buyStarsLogService(TC_V4_EVENT_KEY.CAP_SELECTED, {
      playerId: playerId,
      playerName: playerInfo?.playerName,
      tableId
    });
  }

  const handleVCSelection = () => {
    if (captId === playerId) {
      updateVCaptId(playerId)
      updateCaptId("")
    } else {
      updateVCaptId(playerId)
    }
    buyStarsLogService(TC_V4_EVENT_KEY.VCAP_SELECTED, {
      playerId: playerId,
      playerName: playerInfo?.playerName,
      tableId
    });
  }

  const capColors = captId === playerId ? ['#109C39', '#086824'] : ['#FFDD63', '#B79B50', '#926D4C']
  const vCapColors = vCaptId === playerId ? ['#109C39', '#086824'] : ['#FFDD63', '#B79B50', '#926D4C']
  const capLocations = captId === playerId ? [0, 1] : [0, 0.28, 1]
  const vCapLocations = vCaptId === playerId ? [0, 1] : [0, 0.28, 1]

  const capBorderColor = (captId === playerId) ? '#294243' : '#4f332e'
  const vCapBorderColor = (vCaptId === playerId) ? '#294243' : '#4f332e'

  return (
    <View style={styles.outerContainer}>
      <ImageBackground
        source={playerCardType}
        resizeMode="contain"
        style={styles.playerCardContainerStyle}
      >
        {playerInfo ? <NormalTCPlayerInfo name={t(playerInfo?.playerName)} image={playerInfo?.image} size={statSize.MEDIUM} /> : null}
        <View style={styles.boxContainer}>
          {playerInfo ? playerInfo.stats.map((stat, index) => (
            <NormalTCPlayerStat stat={stat} type={playerInfo?.tier} selectedStats={[]} key={stat.statId} />
          )) : null}
        </View>
      </ImageBackground>
      {!captVCSelected ? 
      <View style={styles.selectContainer}>
        <TouchableOpacity onPress={handleCaptainSelection} style={[styles.radioButtonStyle, { borderWidth: 2, borderColor: capBorderColor }]}>

          <LinearGradient locations={capLocations} colors={capColors} useAngle={true} angle={180} style={[styles.radioButtonInnerStyle]}>
            <Text style={styles.radioTextStyle}  >
              {t('captain_short')}
            </Text>
          </LinearGradient>
        </TouchableOpacity>


        {isViceCaptAllowed ? 
          <TouchableOpacity onPress={handleVCSelection} style={[styles.radioButtonStyle, { borderWidth: 2, borderColor: vCapBorderColor }]}>
            <LinearGradient locations={vCapLocations} colors={vCapColors} useAngle={true} angle={180} style={styles.radioButtonInnerStyle}>
              <Text style={styles.radioTextStyle}  >
                {t('vice_captain_short')}
              </Text>
            </LinearGradient>

          </TouchableOpacity>
        : null}

      </View> : null}
    </View>
  )
}