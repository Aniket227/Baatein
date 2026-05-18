import { useMemo } from "react";
import { Text, StyleSheet, View, Image } from "react-native";
import { useSelector } from "react-redux";
import { isEmpty } from "lodash";

import { ImageConstants } from "../../constants/image-constants";
import { IUserWinningsScore } from "../screens/game-winner-screen";
import { RootState } from "../../store";
import { useTranslation } from "react-i18next";
import { EntryGameCount } from "./current-tournament-standing";
import { isMenaApp, SYMBOLS } from "../../components/constants/Constants";
import FastImage from "@d11/react-native-fast-image";
import { scale360Width } from "../../utils/normalize-styles";

const WinnersList = ({ isTournament = false, gamesUsed, totalGames }: { isTournament: boolean, gamesUsed: number, totalGames: number }) => {
  const { t } = useTranslation();

  const { users, winnings } = useSelector((state: RootState) => state.nTCLiveGameReducer);

  const scoreSorter = (a: IUserWinningsScore, b: IUserWinningsScore) => {
    if (a.winnings !== undefined && b.winnings !== undefined) {
      if (a.winnings === b.winnings) {
        if (a.username === 'YOU') return -1;
        else if (b.username === 'YOU') return 1;
        else return 0;
      } else {
        return b.winnings - a.winnings;
      }
    }
    return 0;
  };

  const getUsersFinalScoreList = useMemo(() => {
    if (!isEmpty(users)) {
      let usersFinalScoreList = [];
      for (let [key, value] of Object.entries(users)) {
        usersFinalScoreList.push({
          rank: -1,
          username: key === "right" ? t('you') : value?.displayName,
          score: value?.score,
          winnings: winnings && value?.userId ? winnings[value?.userId] : 0,
          name: value?.userId,
        });
      }
      usersFinalScoreList = usersFinalScoreList.sort((a, b) => scoreSorter(a, b));
      const finalList = [];
      for (var i = 0; i < usersFinalScoreList.length; i++) {
        let rank = 1;
        if (i === 0) {
          finalList.push({
            ...usersFinalScoreList[i],
            rank: rank,
          });
          continue;
        }
        if (finalList[i - 1].winnings === usersFinalScoreList[i].winnings) {
          rank = finalList[i - 1].rank;
        } else {
          rank = finalList[i - 1].rank + 1;
        }
        finalList.push({
          ...usersFinalScoreList[i],
          rank: rank,
        });
      }
      return finalList;
    }
    return [];
  }, [users])

  const header = <View style={styles.listheader}>
    <View style={styles.playerParent}>
      <Text style={styles.player}>{t('player')}</Text>
    </View>
    <View style={styles.scoreParent}>
      <View style={styles.centerFlexParent}>
        <Text style={styles.score}>{t('score')}</Text>
      </View>
      {
        !isTournament
          ? <View style={styles.centerFlexParent2}>
            <Text style={styles.winnings}>{t('winnings')}</Text>
          </View>
          : null
      }
    </View>
  </View>

  const highlightStyle = isMenaApp ? {
    backgroundColor: "#694B8C",
    borderColor: "#876D93",
  } : {
    backgroundColor: "#242424",
    borderColor: "#4e4e4e",
  }

  const winner = Array.isArray(getUsersFinalScoreList) && getUsersFinalScoreList.length > 0
    ? <View style={styles.row2}>
      {getUsersFinalScoreList[0]?.username === 'YOU' ? <View style={[styles.row1highlight, highlightStyle]} /> : null}
      <View style={styles.playerParent}>
        <Text style={styles.you}>{getUsersFinalScoreList[0]?.username}</Text>
        <Image
          style={styles.vectorIcon}
          resizeMode="cover"
          source={ImageConstants.TC_RANK_1}
        />
      </View>
      <View style={styles.scoreParent}>
        <View style={styles.centerFlexParent}>
          <Text style={styles.text}>{getUsersFinalScoreList[0]?.score}</Text>
        </View>
        {
          !isTournament
            ? <View style={styles.centerFlexParent2}>
              {isMenaApp ? <FastImage source={ImageConstants.TC_MENA_COIN} style={styles.coinWiningStyle} resizeMode="contain" /> : null}
              <Text style={styles.text1}>{`${getUsersFinalScoreList[0]?.winnings ? SYMBOLS.RUPEES.concat(getUsersFinalScoreList[0]?.winnings.toString()) : '-'}`}</Text>
            </View>
            : null
        }
      </View>
    </View>
    : null

  const runner = Array.isArray(getUsersFinalScoreList) && getUsersFinalScoreList.length > 0
    ? <View style={styles.row2}>
      {getUsersFinalScoreList[1]?.username === 'YOU' ? <View style={[styles.row1highlight, highlightStyle]} /> : null}
      <View style={styles.playerParent}>
        <Text style={styles.xxxxx905}>{getUsersFinalScoreList[1]?.username}</Text>
      </View>
      <View style={styles.scoreParent}>
        <View style={styles.centerFlexParent}>
          <Text style={styles.text3}>{getUsersFinalScoreList[1]?.score}</Text>
        </View>
        {
          !isTournament
            ? <View style={styles.centerFlexParent2}>
              <Text style={styles.text2}>{getUsersFinalScoreList[1]?.winnings || '-'}</Text>
            </View>
            : null
        }
      </View>
    </View>
    : null

  const winnerBg = isMenaApp ? {
    backgroundColor:
      '#2A1944',
    borderWidth: 1,
    borderColor: '#876D93'
  } : {
    backgroundColor:
      "#493E39"
  }

  return (
    <View style={[styles.winnerslist, winnerBg]}>
      {
        isTournament
          ? <EntryGameCount totalGames={totalGames} gamesLeft={gamesUsed} />
          : null
      }
      {header}
      {winner}
      {runner}
    </View>
  );
};

const styles = StyleSheet.create({
  player: {
    fontSize: 9,
    fontFamily: "Inter-Regular",
    color: "#9d9d9d",
  },
  score: {
    fontSize: 9,
    fontFamily: "Inter-Regular",
    color: "#9d9d9d",
    textAlign: "center",
  },
  playerParent: {
    flex: 1,
    paddingLeft: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  centerFlexParent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  centerFlexParent2: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center"
  },
  scoreParent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  winnings: {
    fontSize: 9,
    fontFamily: "Inter-Regular",
    color: "#9d9d9d",
    textAlign: "center",
  },
  listheader: {
    width: '100%',
    paddingHorizontal: 12,
    marginVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  you: {
    fontSize: 12,
    fontWeight: "700",
    fontFamily: "Inter-Bold",
    color: "#f1b928",
    marginLeft: 6,
  },
  vectorIcon: {
    height: 19,
    width: 21,
    overflow: "hidden",
    marginLeft: 4
  },
  text: {
    fontSize: 12,
    fontWeight: "700",
    fontFamily: "Inter-Bold",
    color: "#f1b928",
    textAlign: "center",
  },
  text1: {
    fontSize: 12,
    fontWeight: "700",
    fontFamily: "Inter-Bold",
    color: "#f1b928",
    textAlign: "center",
  },
  row1highlight: {
    position: 'absolute',
    borderRadius: 4,
    borderStyle: "solid",
    borderWidth: 1,
    width: '96%',
    left: '2%',
    height: 32,
    flexDirection: "row",
  },
  xxxxx905: {
    fontSize: 12,
    fontWeight: "700",
    fontFamily: "Inter-Bold",
    color: "#fff",
  },
  text2: {
    fontSize: 12,
    fontWeight: "700",
    fontFamily: "Inter-Bold",
    color: "#fff",
    textAlign: "center",
  },
  text3: {
    fontSize: 12,
    fontWeight: "700",
    fontFamily: "Inter-Bold",
    color: "#fff",
    textAlign: "center",
  },
  row2: {
    width: '100%',
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 32,
  },
  winnerslist: {
    borderRadius: 8,
    shadowColor: "rgba(0, 0, 0, 0.25)",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowRadius: 4,
    elevation: 4,
    shadowOpacity: 1,
    width: '90%',
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    paddingBottom: 10
  },
  coinWiningStyle: {
    height: scale360Width(13),
    width: scale360Width(13),
    marginRight: scale360Width(5)
  }

});

export default WinnersList;
