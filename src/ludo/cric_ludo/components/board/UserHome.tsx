import React from 'react';
import { View, StyleSheet } from 'react-native';
import CricLudoUserHome from '../../components/cric-ludo-user-home';
import ClassicLudoUserHome from '../../components/classic-ludo/classic-ludo-user-home';
import TourneyClassicLudoUserHome from '../../ludo-tourney/classic-ludo/tourney-classic-ludo-user-home';
import TourneyCricLudoUserHome from '../../ludo-tourney/cric-ludo/tourney-cric-ludo-user-home';
import { PlayersPosition } from '../../constants/constants';

interface UserHomeProps {
    UserId?: string;
    isTournament: boolean;
    isClassicLudo: boolean;
    position: PlayersPosition

}

const UserHome: React.FC<UserHomeProps> = (props) => {

    return (
        <View style={styles.playerContainer}>
            {props.UserId ? (
                props.isTournament ? (
                    props.isClassicLudo ? (
                        <TourneyClassicLudoUserHome userId={props.UserId} position={props.position} />
                    ) : (
                        <TourneyCricLudoUserHome userId={props.UserId} position={props.position} />
                    )
                ) : (
                    props.isClassicLudo ? (
                        <ClassicLudoUserHome userId={props.UserId} position={props.position} />
                    ) : (
                        <CricLudoUserHome userId={props.UserId} position={props.position} />
                    )
                )
            ) : null}
        </View>
    );
};

const styles = StyleSheet.create({
    playerContainer: {
        width: '34.78%',
        marginHorizontal: 0.5,
    },
});

export default React.memo(UserHome);
