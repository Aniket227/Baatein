import React, { useMemo } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { ButtonWithImage } from '../../../components/common/button-with-image';
import { fonts } from '../../../utils/fonts';
import { palette } from '../../../theme/palette';
import { useTranslation } from 'react-i18next';
import { RootState, useAppSelector } from '../../../store';
import { Picker } from 'react-native-wheel-pick';

export interface TimeValue {
    hour: number;   // 1–12
    minute: number; // 0–59
    period: string;
}

interface Props {
    value: TimeValue;
    onChange: (value: TimeValue) => void;
    onNext: () => void;
    onBack: () => void;
}

type Item = { value: any; label: string };

export const DOBTimeStep: React.FC<Props> = ({ value, onChange, onNext, onBack }) => {
    const { t } = useTranslation();
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);

    // Hours (01–12)
    const hours: Item[] = useMemo(
        () =>
            Array.from({ length: 12 }, (_, i) => ({
                value: i + 1,
                label: String(i + 1).padStart(2, '0'),
            })),
        []
    );

    // Minutes (00–59)
    const minutes: Item[] = useMemo(
        () =>
            Array.from({ length: 60 }, (_, i) => ({
                value: i,
                label: String(i).padStart(2, '0'),
            })),
        []
    );

    // AM / PM
    const periods: Item[] = useMemo(
        () => [
            { value: 'AM', label: 'AM' },
            { value: 'PM', label: 'PM' },
        ],
        []
    );

    return (
        <View style={styles.mainContainer}>
            <Text style={styles.headerText}>{t('astro.dob_time_header')}</Text>
            <Text style={styles.subHeaderText}>{t('astro.dob_time_subheader')}</Text>
            <View style={styles.flex} >
                <View style={styles.container}>
                    <Picker
                        pickerData={hours}
                        selectedValue={value.hour}
                        onValueChange={(item: number) => {
                            onChange({ ...value, hour: item });
                        }}
                        style={styles.wheel}
                    />
                    <Picker
                        pickerData={minutes}
                        selectedValue={value.minute}
                        onValueChange={( item: number) => {
                            onChange({ ...value, minute: item });
                        }}
                        style={styles.wheel}
                    />
                    <Picker
                        pickerData={periods}
                        selectedValue={value.period}
                        onValueChange={( item: string ) => {
                            onChange({ ...value, period: item });
                        }}
                        style={styles.wheel}
                    />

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
                    touchEnabled={true}
                    buttonTitle={t('astro.next')}
                    containerStyle={styles.nextBtnContainer}
                    onButtonPress={onNext}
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
    container: {
        flexDirection: 'row',
        height: 180,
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
    wheel: {
        marginTop: 20,
        flex: 1,
        backgroundColor: palette.transparent
    },
    buttonContainer: {
        flexDirection: "row",
        width: "95%",
        justifyContent: "space-between",
        alignSelf: "center"
    },
    datePickerStyle:{
        backgroundColor: palette.transparent,
        width:"100%"
    }
});