import FastImage from "@d11/react-native-fast-image";
import React, { useMemo } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { ImageConstants } from "../../../constants/image-constants";
import { palette } from "../../../theme/palette";
import { fonts } from "../../../utils/fonts";
import { RootState, useAppSelector } from "../../../store";

export const LabeledInput = ({ label, value, onChangeText }: { label: string; value: string; onChangeText: (t: string) => void }) => {
const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
const styles = useMemo(() => createStyles(), [isHindiEnabled]);
return (
    <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>{label}</Text>
        <View style={styles.inputBox}>
            <TextInput value={value} onChangeText={onChangeText} placeholder={label} placeholderTextColor="#999" style={styles.input} />
            <FastImage source={ImageConstants.BLUE_EDIT_ICON} resizeMode='contain' style={styles.editIconStyle} />
        </View>
    </View>
);
};

const createStyles = () => StyleSheet.create({
    inputGroup: {
        marginBottom: 16
    },
    inputLabel: {
        color: palette.mineShaftColor,
        fontSize: 12,
        marginBottom: 6,
        fontFamily: fonts.regular()
    },
    inputBox: {
        backgroundColor: palette.whiteColor,
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 12,
        borderWidth: 1,
        borderColor: palette.peachBorderColor,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center"
    },
    input: {
        flex: 1,
        color: palette.mineShaftColor,
        fontSize: 14,
        fontFamily: fonts.medium()
    },
    editIconStyle: {
        width: 15,
        height: 15
    }
})