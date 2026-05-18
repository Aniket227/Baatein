import React, { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { View, StyleSheet, BackHandler, ImageBackground, TouchableOpacity, Text } from 'react-native'
import { RootState, useAppDispatch, useAppSelector } from '../../store'
import { useTranslation } from 'react-i18next'
import { fonts } from '../../utils/fonts'
import { palette } from '../../theme/palette'
import { StackActions, useNavigation, useRoute } from '@react-navigation/native'
import { useSelector } from 'react-redux'
import { DateOfBirthStep } from './components/DateOfBirthStep'
import { DOBTimeStep, TimeValue } from './components/DOBTimeStep'
import { LocationSelectionStep } from './components/LocationSelectionStep'
import { GenderSelectionStep } from './components/GenderSelectionStep'
import { Gender, Kundli, LocationSuggestion } from '../../types/astroTypes'
import { clearLocationSuggestions, createKundli, fetchKundlis, updateKundli } from '../../store/slices/astroSlice'
import { ActivityIndicator } from '../../components/common/activity-indicator'
import { ImageConstants } from '../../constants/image-constants'
import { BaateinHeader } from '../../components/common/baatein-header'
import { convertTo12Hour, convertTo24Hour } from '../../utils/common'

export const AstroOnboardingJourney = memo(() => {
    const [step, setStep] = useState(1);
    const [dateOfBirth, setDateOfBirth] = useState<Date>(new Date(2000, 5, 1, 12, 0, 0));
    const [dobTime, setDobTime] = useState<TimeValue>({ hour: 6, minute: 30, period: "AM" });
    const [location, setLocation] = useState<LocationSuggestion | null>(null);
    const [gender, setGender] = useState<Gender | null>(null);
    const [name, setName] = useState("");
    const params = useRoute()?.params
    const selectedKundli: Kundli = params?.selectedItem
    const dispatch = useAppDispatch();
    const { t } = useTranslation();
    const navigation = useNavigation()
    const isHindiEnabled = useAppSelector((s) => s.developerOptions.isHindiEnabled);
    const userId = useAppSelector((s) => s.userRegister.userData?.userId)
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);
    const availableBalance = useSelector((state: RootState) => state.addCash.availableBalance)
    const isCreatingKundli = useAppSelector((s: RootState) => s.astro.isCreatingKundli)
    const kundlis = useAppSelector((s: RootState) => s.astro.kundlis)

    useEffect(() => {
        const backAction = () => {
            onGoBack();
            return true;
        };

        const subscription = BackHandler.addEventListener(
            'hardwareBackPress',
            backAction
        );

        return () => subscription.remove();
    }, [step]);


    // "23/04/2026" to new Date() format
    const parseDate = (str: string) => {
        try {
            const [day, month, year] = str.split('/').map(Number);
            return new Date(year, month - 1, day);
        } catch (err) {
            console.log("parsing error", err)
            return undefined
        }
    };

    useEffect(() => {
        if (!selectedKundli?.birth?.date) return;

        const convertedDate = parseDate(selectedKundli?.birth?.date)

        if (convertedDate == undefined) return;
        setDateOfBirth(convertedDate);
        const { hour, minute, period } = convertTo12Hour(selectedKundli?.birth?.time || "")
        setDobTime({ hour, minute, period })
        setLocation({
            label: selectedKundli?.birth?.place || "",
            lat: selectedKundli?.birth?.coordinates?.lat || 0,
            lon: selectedKundli?.birth?.coordinates?.lon || 0
        });

        setGender(selectedKundli?.gender || null);
        setName(selectedKundli?.label || "");

    }, [selectedKundli]);

    const onGoBack = () => {
        switch (step) {
            case 1:
                navigation.goBack();
                break;

            case 2:
                setDobTime({ hour: 6, minute: 30, period: "AM" })
                setStep(prev => prev - 1);
                break;

            case 3:
                dispatch(clearLocationSuggestions())
                setLocation(null)
                setStep(prev => prev - 1);
                break;

            case 4:
                setGender(null)
                setName("")
                setStep(prev => prev - 1);
                break;
            default:
                navigation.goBack();
                break;
        }
    };
    const onNext = () => {
        setStep(prev => prev + 1)
    }
    const onDateChange = useCallback((value: Date) => {
        setDateOfBirth(value)
    },[])

    const onDobTimeChange = useCallback((value: any) => {
        setDobTime(value)
    },[])

    const onLocationChange = useCallback((value: LocationSuggestion | null) => {
        setLocation(value)
        dispatch(clearLocationSuggestions())
    },[])

    const onSubmit = useCallback(async () => {
        try{
        if (selectedKundli != undefined) {
            const reqBody = {
                label: name,
                gender: gender,
                birth: {
                    date: dateOfBirth?.toLocaleDateString('en-GB'), // dd/mm/yyyy
                    time: convertTo24Hour(`${dobTime?.hour}:${dobTime?.minute} ${dobTime?.period}`), // 14:30
                    place: `${location?.city}, ${location?.state}` || ""
                },
                notes: "",
            }
            try {
                const res = await dispatch(updateKundli({ userId: (userId || ""), kundliId: selectedKundli?.kundli_id, data: reqBody })).unwrap();
                if (res?.data?.ok == true) {
                    dispatch(fetchKundlis((userId || "")))
                    navigation.dispatch(StackActions.pop(2));
                }
            } catch (err) {
                console.log("Something went wrong")
            }
        } else {
            const reqBody = {
                user_id: userId || "",
                label: name,
                relation: "",
                gender: gender,
                birth: {
                    date: dateOfBirth?.toLocaleDateString('en-GB') || "" , // 25/12/1990
                    time: convertTo24Hour(`${dobTime?.hour}:${dobTime?.minute} ${dobTime?.period}`), // 14:30
                    place: `${location?.city}, ${location?.state}` || ""
                },
                notes: "",
                is_default: (kundlis?.length == 0) ? true : false
            }
            try {
                const res = await dispatch(createKundli(reqBody)).unwrap();
                if (res?.data?.ok == true) {
                    dispatch(fetchKundlis((userId || "")))
                    navigation?.goBack()
                }
            } catch (err) {
                console.log("Something went wrong")
            }
        }
        }catch(err){
            console.log("Error submitting kundli", err)
        }
    }, [dateOfBirth, dobTime, gender, name, location, userId, selectedKundli, navigation])

    const onExit = () => {
        navigation.goBack()
    }

    return (
        <View style={styles.mainContainer}>
            <BaateinHeader showAddCoin={true} availableBalance={availableBalance} />
            {/* <Header availableBalance={availableBalance} title={t("astro.astrology")} showAddCoin={true} backButtonStyle={styles.backButtonStyle} showBackButton={true} containerStyle={styles.headerContainer} titleTextStyle={styles.titleTextStyle} onGoBack={onGoBack} /> */}
            <ImageBackground source={ImageConstants.ASTRO_BG} style={styles.subContainer}>
                <View style={styles.container}>
                    {/* Left: Step Indicators */}
                    <View style={styles.stepsContainer}>
                        {Array.from({ length: 4 }).map((_, index) => {
                            const isActive = index === step - 1;

                            return (
                                <View
                                    key={index}
                                    style={[
                                        styles.step,
                                        isActive && styles.activeStep,
                                    ]}
                                />
                            );
                        })}
                    </View>

                    {/* Right: Exit */}
                    <TouchableOpacity onPress={onExit}>
                        <Text style={styles.exitText}>Exit</Text>
                    </TouchableOpacity>
                </View>
                {step === 1 ?
                    <DateOfBirthStep
                        value={dateOfBirth}
                        onChange={onDateChange}
                        onNext={onNext}
                        onBack={onGoBack}
                    /> : step === 2 ?
                        <DOBTimeStep
                            value={dobTime}
                            onChange={onDobTimeChange}
                            onNext={onNext}
                            onBack={onGoBack}
                        /> : step === 3 ?
                            <LocationSelectionStep
                                selectedCity={location}
                                setSelectedCity={onLocationChange}
                                onNext={onNext}
                                onBack={onGoBack}
                            /> : step === 4 ?
                                <GenderSelectionStep
                                    name={name}
                                    setName={setName}
                                    selectedGender={gender}
                                    selectGender={setGender}
                                    onSubmit={onSubmit}
                                    onBack={onGoBack}
                                    isEdit={(selectedKundli != undefined) ? true : false}
                                /> : null}
                {isCreatingKundli && <ActivityIndicator isLoaderActive={isCreatingKundli} />}
            </ImageBackground>
        </View>
    )
})

const createStyles = () => StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: palette.whiteColor,
    },
    subContainer: {
        padding: 10,
        flex: 1
    },
    headerContainer: {
        backgroundColor: palette.whiteColor,
        width: "100%",
        overflow: "visible",
        paddingVertical: 15,
        paddingHorizontal: 20,
        elevation: 5,
    },
    titleTextStyle: {
        fontSize: 16,
        fontFamily: fonts.semibold(),
        color: palette.blackColor
    },
    backButtonStyle: {
        width: 18,
        height: 18,
        marginRight: 10
    },
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 25,
    },

    stepsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    step: {
        width: 20,
        height: 8,
        borderRadius: 10,
        backgroundColor: palette.gainsboroColor,
        marginRight: 6,
    },

    activeStep: {
        backgroundColor: '#FABE19',
    },
    exitText: {
        color: "#828080",
        fontSize: 16,
        fontFamily: fonts.medium(),
        textDecorationLine: "underline"
    }
});