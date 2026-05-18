import React, { memo, useCallback, useMemo } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { ButtonWithImage } from '../../../components/common/button-with-image';
import { useTranslation } from 'react-i18next';
import { fonts } from '../../../utils/fonts';
import { palette } from '../../../theme/palette';
import { RootState, useAppSelector } from '../../../store';
import { DatePicker } from 'react-native-wheel-pick'

interface Props {
    value: Date;
    onChange: (value: Date) => void;
    onNext: () => void;
    onBack: () => void
}

export const DateOfBirthStep: React.FC<Props> = memo(({ value, onChange, onNext, onBack }) => {
    const { t } = useTranslation();
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);

    const onDateChange = useCallback((date: Date)=>{
        const safeDate = new Date(
            date.getFullYear(),
            date.getMonth(),
            date.getDate(),
            12, // noon prevents timezone shift
            0,
            0,
            0)
            onChange(safeDate)
    },[])

    return (
        <View style={styles.mainContainer}>
            <Text style={styles.headerText}>{t('astro.dob_header')}</Text>
            <Text style={styles.subHeaderText}>{t('astro.dob_subheader')}</Text>
            <View style={styles.flex} >
                <DatePicker
                    style={styles.datePickerStyle}
                    minimumDate={new Date('1950-01-01')}
                    maximumDate={new Date()}
                    date={value}
                    onDateChange={onDateChange}
                />
            </View>
            <View style={styles.buttonContainer}>
                <ButtonWithImage
                    touchEnabled={true}
                    buttonTitle={t('astro.back')}
                    containerStyle={styles.backBtnContainer}
                    onButtonPress={onBack}
                    buttonTitleStyle={styles.backBtnText} />
                <ButtonWithImage
                    touchEnabled={true}
                    buttonTitle={t('astro.next')}
                    containerStyle={styles.nextBtnContainer}
                    onButtonPress={onNext}
                    buttonTitleStyle={styles.nextBtnText} />
            </View>
        </View>
    );
});

const createStyles = () => StyleSheet.create({
    mainContainer: {
        flex: 1,
        paddingBottom: 50
    },
    container: {
        flexDirection: 'row',
    },
    flex: {
        flex: 1,
        alignItems: "center"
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
        width: "45%",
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
    highlight: {
        position: 'absolute',
        top: 70,
        height: 40,
        width: '100%',
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#999',
    },
    buttonContainer: {
        flexDirection: "row",
        width: "95%",
        justifyContent: "space-between",
        alignSelf: "center"
    },
    datePickerStyle: {
        backgroundColor: palette.transparent,
        width: '100%',
        marginTop: 30
    }
});