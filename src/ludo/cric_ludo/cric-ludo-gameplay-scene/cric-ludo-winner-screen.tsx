import React from 'react';

import { View, StyleSheet } from 'react-native';
import { TcWinnerScreen } from '../../../components/common/tcGames/winer-screen';

const CricLudoGameWinnerScreen: React.FC = ({
    // route,
    // jumpTo,
    // position
}) => {

    return (
        <View style={styles.container}>
            <TcWinnerScreen />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'pink'
    }
});

export default CricLudoGameWinnerScreen;


