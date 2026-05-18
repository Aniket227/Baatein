import React, { useMemo, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Modal,
    FlatList,
} from "react-native";
import { palette } from "../../theme/palette";
import { fonts } from "../../utils/fonts";
import { RootState, useAppSelector } from "../../store";

interface LabelOptions {
    label: string,
    value: string
}

interface PickerProps {
    label: string;
    options: Array<LabelOptions>;
    selectedValue: string;
    onValueChange: (val: any) => void;
    showPicker?: boolean;
}

export const CustomPicker = ({ label, options, selectedValue, onValueChange, showPicker }: PickerProps) => {
    const [visible, setVisible] = useState(false);
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);

    const handleSelect = (value: any) => {
        onValueChange(value);
        setVisible(false);
    };

    return (
        <View style={styles.container}>
            {label ? <Text style={styles.label}>{label}</Text> : null}
            {/* Selected value button */}
            {showPicker && <TouchableOpacity
                style={styles.pickerWrapper}
                onPress={() => setVisible(true)}
                activeOpacity={0.7}
            >
                <Text style={selectedValue ? styles.valueText : styles.placeholderText}>
                    {selectedValue
                        ? options.find((opt: any) => opt.value === selectedValue)?.label
                        : "Select"}
                </Text>
            </TouchableOpacity>}

            {/* Modal with options */}
            <Modal
                visible={visible}
                transparent
                animationType="slide"
                onRequestClose={() => setVisible(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPressOut={() => setVisible(false)}
                >
                    <View style={styles.modalContent}>
                        <FlatList
                            data={options}
                            keyExtractor={(item) => item.value}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={styles.option}
                                    onPress={() => handleSelect(item.value)}
                                >
                                    <Text style={styles.optionText}>{item.label}</Text>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
};

const createStyles = () => StyleSheet.create({
    container: {
        paddingHorizontal: 8,
        marginBottom: 12,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    label: {
        color: palette.blackColor,
        fontSize: 12,
        fontFamily: fonts.medium(),
    },
    pickerWrapper: {
        backgroundColor: palette.whiteColor,
        borderRadius: 30,
        borderWidth: 1,
        borderColor: palette.peachOrange,
        paddingHorizontal: 12,
        paddingVertical: 5,
        minWidth: 100,
        justifyContent: "center",
    },
    valueText: {
        fontSize: 14,
        color: palette.blackColor,
        fontFamily: fonts.medium(),
        textAlign: "center"
    },
    placeholderText: {
        fontSize: 14,
        color: "#999",
        fontFamily: fonts.medium(),
        textAlign: "center"
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.3)",
        justifyContent: "flex-end",
    },
    modalContent: {
        backgroundColor: palette.whiteColor,
        padding: 20,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        maxHeight: "50%",
    },
    option: {
        paddingVertical: 12,
    },
    optionText: {
        fontSize: 16,
        color: palette.blackColor,
        fontFamily: fonts.medium(),
        textAlign: "center"
    },
});
