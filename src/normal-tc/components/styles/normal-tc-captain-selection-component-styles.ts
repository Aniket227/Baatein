import { StyleSheet } from 'react-native';
import { AppColors } from '../../../theme/colors';
import { palette } from '../../../theme/palette';
import { FONT_WEIGHT } from '../../../theme/typography';
import { SCREEN_HEIGHT, SCREEN_WIDTH, WINDOW_WIDTH } from '../../../components/constants/Constants';

export const styles = StyleSheet.create({
  confirmArrow: {
    height: 11,
    width: 7,
    marginLeft: 5
  },
  mainContainer: {
  },
  flatlistContainer: {
    marginBottom: SCREEN_HEIGHT * 0.01
  },
  headerTextContainer: {
    marginBottom: SCREEN_HEIGHT * 0.016,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10
  },
  headerText: {
    color: AppColors.palette.whiteColor,
    fontSize: 15,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
  },
  progressBar: {
    marginHorizontal: 16
  },
  waitingProgressBar: {
    marginTop: "25%",
    marginHorizontal: 16
  },
  opponentWaitingText: {
    color: AppColors.palette.whiteColor,
    fontSize: 14,
    fontWeight: FONT_WEIGHT.SEMI_BOLD
  },
  iconContainer: {
    width: SCREEN_WIDTH * 0.8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 14,
    marginHorizontal: 30
  },
  captVCContainer: {
    paddingTop: SCREEN_HEIGHT * 0.014,
    justifyContent: 'space-around',
    alignItems: 'center',
    flexDirection: 'row'
  },
  captVCIndividualContainer: {
    width: WINDOW_WIDTH / 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconStyle: {
    height: 24,
    width: 24,
  },
  selectedPlayer: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.LIGHT,
    color: palette.whiteColor,
    textAlign: 'center',
    paddingTop: SCREEN_HEIGHT * 0.01
  },
  captainText: {
    fontSize: 10,
    fontWeight: FONT_WEIGHT.BOLD,
    color: '#FDD359',
    letterSpacing: 1,
    paddingTop: 3
  },
  multiplerText: {
    fontSize: 9,
    fontWeight: FONT_WEIGHT.NORMAL,
    color: '#FFFFDC',
  },
  scrollText: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.MEDIUM,
    textAlign: 'center'
  },
  buttonContainer: {
    borderRadius: 8,
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 50
  },
  buttonText: {
    fontSize: 16,
    fontWeight: FONT_WEIGHT.BOLD,
    textAlign: 'center',
    marginVertical: 7,
    letterSpacing: 2,
    color: '#2C1C0C'
  },
  footerContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12
  },
  userCardContainer: {
    alignSelf: 'center',
    justifyContent: 'space-between',
  },
  timerStyle: {
    fontSize: 14,
    fontWeight: FONT_WEIGHT.BOLD,
    color: '#2AAE51',
  },
  roundStartsText: {
    fontSize: 11,
    fontWeight: FONT_WEIGHT.SEMI_BOLD,
    color: palette.whiteColor,
    marginTop: 10
  }
});
