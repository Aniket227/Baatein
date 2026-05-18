import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { palette } from '../../theme/palette';
import { fonts } from '../../utils/fonts';

interface Props {
    emoji?: string,
    label: string;
    selected: boolean;
    onPress: () => void;
}

const RadioOption: React.FC<Props> = ({ label, selected, onPress, emoji }) => {
    return (
        <TouchableOpacity
            style={styles.container}
            onPress={onPress}
            activeOpacity={0.8}
        >
            {/* Radio */}
            <View style={[styles.radio, selected && styles.radioActive]}>
                {selected && <View style={styles.inner} />}
            </View>

            {/* Label */}
            <Text style={[styles.label, selected && styles.activeLabel]}>
                {label}
            </Text>
            <Text style={[styles.label,styles.activeLabel]}>
                {emoji}
            </Text>
        </TouchableOpacity>
    );
};

export default RadioOption;

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    radio: {
        width: 18,
        height: 18,
        borderRadius: 10,
        backgroundColor: palette.gainsboroColor,
        alignItems: 'center',
        justifyContent: 'center',
    },
    radioActive: {
        borderWidth: 2,
        borderColor: palette.purpleColor,
        backgroundColor: '#fff',
    },
    inner: {
        width: 10,
        height: 10,
        borderRadius: 20,
        backgroundColor: palette.purpleColor,
    },
    label: {
        marginLeft: 12,
        fontSize: 16,
        lineHeight: 18,
        fontFamily: fonts.light(),
        color: "#00000080",
    },
    activeLabel: {
        color: '#000',
        fontWeight: '600',
    },
});