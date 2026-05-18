import { Image, StyleSheet, Text, View } from "react-native";
import { useSelector } from "react-redux";

import { ImageConstants } from "../../../constants/image-constants";
import { RootState } from "../../../store";
import { useTranslation } from "react-i18next";
import { EntryGameCount } from "../../../components/common/normal-tc/current-tournament-standing";


const TCWinnersList = ({ isTournament = false, gamesUsed, totalGames }: { isTournament: boolean, gamesUsed: number, totalGames: number }) => {
  const { t } = useTranslation();

  const { authUid } = useSelector((state: RootState) => state.user);
  const { users: usersObject, score } = useSelector((state: RootState) => state.hcGameReducer);

  const users = Object.keys(usersObject || {})
    .map((userId, index) => {
      const isWinner = score[userId].runs >= score[Object.keys(score).filter(_userId => _userId !== userId)[0]].runs
      return {
        displayName: userId === authUid ? 'You' : usersObject?.[userId].displayName,
        winnings: usersObject?.[userId].winnings,
        score: score?.[userId].runs,
        isWinner: isWinner
      }
    })
    .sort((a, b) => b.score - a.score)


  const header = <View style={styles.listheader}>
    <View style={styles.playerParent}>
      <Text style={styles.player}>{t('player')}</Text>
    </View>
    <View style={styles.scoreParent}>
      <View style={styles.centerFlexParent}>
        <Text style={styles.score}>{t('runs')}</Text>
      </View>
      {
        !isTournament
          ? <View style={styles.centerFlexParent2}>
            <Text style={styles.winnings}>{t('Winnings')}</Text>
          </View>
          : null
      }
    </View>
  </View>

  const winner = (item: any) => {
    return item
      ? <View key={item.displayName} style={styles.row2}>
        <View style={styles.playerParent}>
          <Text style={styles.you}>{item?.displayName}</Text>
          {
            item.isWinner
              ? <Image
                style={styles.vectorIcon}
                resizeMode="cover"
                source={ImageConstants.TC_RANK_1}
              />
              : null
          }
        </View>
        <View style={styles.scoreParent}>
          <View style={styles.centerFlexParent}>
            <Text style={styles.text}>{item?.score}</Text>
          </View>
          {
            !isTournament
              ? <View style={styles.centerFlexParent2}>
                <Text style={styles.text1}>{item?.winnings}</Text>
              </View>
              : null
          }
        </View>
      </View>
      : null
  }

  return (
    <View style={styles.winnerslist}>
      {
        isTournament
          ? <EntryGameCount totalGames={totalGames} gamesLeft={gamesUsed} />
          : null
      }
      {header}
      {
        users.map(user => {
          return winner(user)
        })
      }
    </View>
  );
};

const styles = StyleSheet.create({
  player: {
    fontSize: 9,
    fontFamily: "Inter-Regular",
    color: "#1a51ac",
  },
  score: {
    fontSize: 9,
    fontFamily: "Inter-Regular",
    color: "#1a51ac",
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
    color: "#1a51ac",
    textAlign: "center",
  },
  listheader: {
    width: '100%',
    marginVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  you: {
    fontSize: 12,
    fontWeight: "700",
    fontFamily: "Inter-Bold",
    color: "#051e39",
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
    color: "#051e39",
    textAlign: "center",
  },
  text1: {
    fontSize: 12,
    fontWeight: "700",
    fontFamily: "Inter-Bold",
    color: "#051e39",
    textAlign: "center",
  },
  row1highlight: {
    position: 'absolute',
    borderRadius: 4,
    borderStyle: "solid",
    width: '96%',
    left: '2%',
    height: 32,
  },
  xxxxx905: {
    fontSize: 12,
    fontWeight: "700",
    fontFamily: "Inter-Bold",
    color: "#051e39",
  },
  text2: {
    fontSize: 12,
    fontWeight: "700",
    fontFamily: "Inter-Bold",
    color: "#051e39",
    textAlign: "center",
  },
  text3: {
    fontSize: 12,
    fontWeight: "700",
    fontFamily: "Inter-Bold",
    color: "#051e39",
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
    backgroundColor: "#fff",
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
    paddingBottom: 4
  },
});

export default TCWinnersList;
