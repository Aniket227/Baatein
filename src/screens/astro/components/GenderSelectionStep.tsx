import React, { useMemo } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, TextInput } from 'react-native';
import { ButtonWithImage } from '../../../components/common/button-with-image';
import { fonts } from '../../../utils/fonts';
import { palette } from '../../../theme/palette';
import { useTranslation } from 'react-i18next';
import FastImage from '@d11/react-native-fast-image';
import { ImageConstants } from '../../../constants/image-constants';
import { Gender } from '../../../types/astroTypes';
import RadioOption from '../../../components/common/radio-btn-option';
import LinearGradient from 'react-native-linear-gradient';
import { RootState, useAppSelector } from '../../../store';

interface Props {
    name: string;
    setName: (name: string) => void;
    selectedGender: Gender | null;
    selectGender: (value: Gender | null) => void;
    onSubmit: () => void;
    onBack: () => void;
    isEdit: boolean
}

enum GendersEnum {
    Male = "M",
    Female = "F"
}

export const GenderSelectionStep: React.FC<Props> = ({ name, setName, selectedGender, selectGender, onSubmit, onBack, isEdit }) => {
    const { t } = useTranslation();
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);

    return (
        <View style={styles.mainContainer}>
            <Text style={styles.headerText}>{t('astro.gender_header')}</Text>
            <Text style={styles.subHeaderText}>{t('astro.gender_subheader')}</Text>
            <View style={styles.flex}>
                <View style={styles.container}>
                    <RadioOption
                        label="Male"
                        emoji="👨🏻‍🦱️"
                        selected={selectedGender === GendersEnum.Male}
                        onPress={() => selectGender(GendersEnum.Male)}
                    />

                    <RadioOption
                        label="Female"
                        emoji='👩🏻‍🦱'
                        selected={selectedGender === GendersEnum.Female}
                        onPress={() => selectGender(GendersEnum.Female)}
                    />
                </View>
                <View style={styles.nameContainer}>
                    <Text style={styles.headerText}>{t('astro.kundli_name_header')}</Text>
                    <Text style={styles.subHeaderText}>{t('astro.kundli_name_subheader')}</Text>
                    <View style={styles.nameInputContainer}>
                        <FastImage
                            source={ImageConstants.KUNDLI}
                            style={styles?.image}
                            resizeMode="contain"
                        />
                        <LinearGradient colors={[palette.whiteColor, "#FFFAEC"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.inputContainer}>
                            <TextInput
                                style={styles.input}
                                placeholder={t('astro.enter_name')}
                                placeholderTextColor={"#00000033"}
                                value={name}
                                onChangeText={setName}
                            />
                        </LinearGradient>
                    </View>
                </View>
            </View>
            <View style={styles.buttonContainer}>
                <ButtonWithImage
                    touchEnabled={true}
                    buttonTitle={t('astro.back')}
                    containerStyle={styles.backBtnContainer}
                    onButtonPress={onBack}
                    buttonTitleStyle={styles.backBtnText} />
                <ButtonWithImage
                    touchEnabled={(selectedGender && name?.length > 0) ? true : false}
                    buttonTitle={isEdit ? t('astro.edit_Details') : t('astro.submit')}
                    containerStyle={styles.nextBtnContainer}
                    onButtonPress={onSubmit}
                    buttonTitleStyle={styles.nextBtnText} />
            </View>
        </View>
    );
};

const createStyles = () => StyleSheet.create({
    mainContainer: {
        flex: 1,
        paddingBottom: 50
    },
    flex: {
        flex: 1,
    },
    headerText: {
        fontFamily: fonts.medium(),
        fontSize: 20,
        color: palette.blackColor
    },
    subHeaderText: {
        fontFamily: fonts.regular(),
        fontSize: 14,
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
    container: {
        flexDirection: "row",
        width: "100%",
        gap: 40,
        marginTop: 30,
        alignItems: "center",
        paddingLeft: 15
    },
    backBtnContainer: {
        width: "45%",
        paddingVertical: 8,
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 10,
        alignSelf: "center",
        marginTop: 20,
        borderWidth: 1,
        borderColor: palette.purpleColor
    },
    backBtnText: {
        fontSize: 18,
        fontFamily: fonts.semibold(),
        color: palette.purpleColor
    },
    buttonContainer: {
        flexDirection: "row",
        width: "95%",
        justifyContent: "space-between",
        alignSelf: "center"
    },
    nameContainer: {
        flex: 1,
        marginTop: 50
    },
    inputContainer: {
        width: "70%",
        borderWidth: 1,
        borderColor: "#F1E7CC",
        borderRadius: 50,
        paddingHorizontal: 10,
        backgroundColor: "#F3F3F3",
        flexDirection: "row",
        alignItems: "center",
        gap: 5
    },
    image: {
        width: "20%",
        height: 50,
        right: -15,
        zIndex: 2
    },
    input: {
        fontSize: 16,
        width: "100%",
        color: palette.blackColor
    },
    nameInputContainer: {
        width: "100%",
        flexDirection: "row",
        marginTop: 30,
        left: -20
    }
});