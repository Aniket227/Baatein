import { palette } from "../../../theme/palette"
import { StyleSheet, Text, View } from "react-native"
import { useMemo } from "react"
import { fonts } from "../../../utils/fonts"
import { RootState, useAppSelector } from "../../../store"

export const EditItem = ({ text }: { text: string }) => {
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);

    return <View style={styles.mainContainer}>
        <View style={styles.flex}>
            <Text style={styles.textStyle}>{text}</Text>
        </View>
    </View>
}

const createStyles = () => StyleSheet.create({
    mainContainer: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 5,
        paddingHorizontal: 8,
        zIndex: 10,
        width: "100%",
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#C2BFBF",
        backgroundColor: "#F3F3F3",
        gap: 5
    },
    textStyle: {
        fontSize: 20,
        fontFamily: fonts.light(),
        color: palette.blackColor,
    },
    flex: {
        flex: 1
    },

})