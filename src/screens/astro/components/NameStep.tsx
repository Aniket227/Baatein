import React, { useMemo } from 'react';
import { View, StyleSheet, Text, TextInput } from 'react-native';
import { ButtonWithImage } from '../../../components/common/button-with-image';
import { fonts } from '../../../utils/fonts';
import { palette } from '../../../theme/palette';
import { useTranslation } from 'react-i18next';
import { RootState, useAppSelector } from '../../../store';

interface Props {
    name: string;
    setName: (value: string) => void;
    onSubmit: () => void;
}

export const NameStep: React.FC<Props> = ({ name, setName, onSubmit }) => {
    const { t } = useTranslation();
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);

    return (
        <View style={styles.mainContainer}>
            <Text style={styles.headerText}>{t('astro.kundli_name_header')}</Text>
            <View style={styles.flex}>
                <TextInput placeholder={t('astro.enter_name')} value={name} onChangeText={setName} style={styles.input} />
            </View>
            <ButtonWithImage
                touchEnabled={(name?.length > 0) ? true : false}
                buttonTitle={t('astro.submit')}
                containerStyle={styles.nextBtnContainer}
                onButtonPress={onSubmit}
                buttonTitleStyle={styles.nextBtnText} />
        </View>
    );
};

const createStyles = () => StyleSheet.create({
    mainContainer: {
        flex: 1,
        paddingBottom: 20
    },
    flex: {
        flex: 1
    },
    headerText: {
        fontFamily: fonts.medium(),
        fontSize: 20,
        lineHeight: 26,
        color: palette.blackColor
    },
    subHeaderText: {
        fontFamily: fonts.regular(),
        fontSize: 14,
        lineHeight: 20,
        color: palette.blackColor
    },
    nextBtnContainer: {
        backgroundColor: palette.purpleColor,
        width: "50%",
        paddingVertical: 8,
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 10,
        alignSelf: "center",
        marginTop: 20
    },
    nextBtnText: {
        fontSize: 18,
        fontFamily: fonts.semibold(),
        color: palette.whiteColor
    },
    input: {
        color: palette.blackColor,
        fontSize: 16,
        width: "100%",
        borderWidth: 1,
        backgroundColor: "#F3F3F3",
        borderColor: "#C2BFBF",
        borderRadius: 8,
        marginTop: 10,
        padding: 10
    }
});