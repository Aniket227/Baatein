import isEmpty from 'lodash/isEmpty';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSelector } from 'react-redux';
import { SCREEN_WIDTH } from '../../components/constants/Constants';
import { RootState } from '../../store';
import NormalTCUserCard from '../common/normal-tc-user-card';
import { ROUND_STATE, UserPosition } from '../normal-tc-redux/actions/type-definitions/normal-tc-game-state';

interface NormalTCUsersCard {
  isStatSelectionAllowed?: boolean;
}

const NormalTCUsersCard: React.FC<NormalTCUsersCard> = (props: NormalTCUsersCard) => {

  const { users, currentRoundState } = useSelector((state: RootState) => state.nTCLiveGameReducer);
  const { isStatSelectionAllowed = true } = props;

  const showMyCardOnly = currentRoundState === ROUND_STATE.EMPTY || currentRoundState === ROUND_STATE.NEW_ROUND || currentRoundState === ROUND_STATE.PLAYERS_REVEALED

  const usersToShow = showMyCardOnly ? { [UserPosition.right]: users.right } : users
  return (
    <View style={[styles.container, showMyCardOnly ? { justifyContent: 'center' } : {}]}>
      {Object.keys(usersToShow).map((key, index) => {
        const user = usersToShow[key];
        if (isEmpty(user)) {
          return null;
        }
        return (
          <View key={user.userId}>
            <NormalTCUserCard
              position={key}
              userId={user.userId}
              isStatSelectionAllowed={isStatSelectionAllowed}
              isBig={showMyCardOnly}
            />
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH,
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
});

export default NormalTCUsersCard;
