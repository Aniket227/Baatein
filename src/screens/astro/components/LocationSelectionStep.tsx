import React, { useCallback, useMemo, useState } from 'react';
import { View, StyleSheet, Text, TextInput, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { ButtonWithImage } from '../../../components/common/button-with-image';
import { fonts } from '../../../utils/fonts';
import { palette } from '../../../theme/palette';
import { useTranslation } from 'react-i18next';
import FastImage from '@d11/react-native-fast-image';
import { ImageConstants } from '../../../constants/image-constants';
import { RootState, useAppDispatch, useAppSelector } from '../../../store';
import { debounce } from 'lodash';
import { fetchLocationSuggestions } from '../../../store/slices/astroSlice';
import { LocationSuggestion } from '../../../types/astroTypes';
import LinearGradient from 'react-native-linear-gradient';

interface Props {
    selectedCity: LocationSuggestion | null;
    setSelectedCity: (value: LocationSuggestion | null) => void;
    onNext: () => void;
    onBack: () => void
}

export const LocationSelectionStep: React.FC<Props> = ({ selectedCity, setSelectedCity, onNext, onBack }) => {
    const { t } = useTranslation();
    const [inputText, setInputText] = useState('')
    const locationSuggestions = useAppSelector((state) => state?.astro?.locationSuggestions);
    const isFetchingLocation = useAppSelector((state) => state?.astro?.isFetchingLocationSuggestions);
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const dispatch = useAppDispatch()
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);

    const debouncedFetch = useCallback(
        debounce((value: string) => {
            dispatch(fetchLocationSuggestions(value));
        }, 500),
        [dispatch]
    );

    const onLocationChange = (value: any) => {
        setInputText(value)
        setSelectedCity(null)
        debouncedFetch(value)
    }

    const selectCity = useCallback((selectedLocation: LocationSuggestion) => {
        setSelectedCity(selectedLocation)
    }, [])

    const renderItem = ({ item }: any) => {
        return <TouchableOpacity style={styles.listContainer} onPress={() => selectCity(item)}>
            <FastImage source={ImageConstants.GRAY_LOCATION} style={styles.locationIcon} resizeMode='contain' />
            <View style={styles.suggestionContainer}>
                <Text style={styles.cityText}>{item.city}</Text>
                <Text style={styles.locationSubText}>{`${item.state}, ${item.country}`}</Text>
            </View>
        </TouchableOpacity>
    }

    return (
        <View style={styles.mainContainer}>
            <Text style={styles.headerText}>{t('astro.dob_place_header')}</Text>
            <Text style={styles.subHeaderText}>{t('astro.dob_place_subheader')}</Text>
            <View style={styles.flex}>
                <LinearGradient colors={[palette.whiteColor, "#FFFAEC"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.inputContainer}>
                    <FastImage
                        source={ImageConstants.LOCATION_PIN}
                        style={styles.locationIcon}
                        resizeMode={"contain"}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder={t('astro.dob_place_input_placeholder')}
                        value={selectedCity?.city ? `${selectedCity?.city}, ${selectedCity?.state}` : inputText}
                        onChangeText={onLocationChange}
                    />
                </LinearGradient>
                {(isFetchingLocation && locationSuggestions.length == 0) ?
                    <ActivityIndicator color={palette.greenBadgeColor} size="large" style={styles.loaderStyle} />
                    : <FlatList
                        data={locationSuggestions || []}
                        renderItem={renderItem}
                    />}
            </View>
            <View style={styles.buttonContainer}>
                <ButtonWithImage
                    touchEnabled={true}
                    buttonTitle={t('astro.back')}
                    containerStyle={styles.backBtnContainer}
                    onButtonPress={onBack}
                    buttonTitleStyle={styles.backBtnText} />
                <ButtonWithImage
                    touchEnabled={(selectedCity != undefined && selectedCity != null) ? true : false}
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
    flex: {
        flex: 1
    },
    headerText: {
        fontFamily: fonts.medium(),
        fontSize: 20,
        color: palette.blackColor
    },
    subHeaderText: {
        fontFamily: fonts.regular(),
        fontSize: 14,
        color: palette.blackColor,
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
    image: {
        width: "5%",
        height: 20,
    },
    inputContainer: {
        borderWidth: 1,
        borderColor: "#F1E7CC",
        borderRadius: 50,
        padding: 10,
        marginTop: 20,
        width: "100%",
        backgroundColor: "#F3F3F3",
        flexDirection: "row",
        alignItems: "center",
        gap: 9
    },
    input: {
        fontSize: 16,
        width: "90%",
        color: palette.blackColor,
        padding: 0,
    },
    listContainer: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 6,
        paddingHorizontal: 10,
        marginTop: 10,
        gap: 10
    },
    locationIcon: {
        width: 13,
        height: 18
    },
    cityText: {
        fontFamily: fonts.regular(),
        fontSize: 16,
        lineHeight: 20,
        color: palette.blackColor,
        width: "100%"
    },
    locationSubText: {
        fontFamily: fonts.light(),
        fontSize: 14,
        lineHeight: 16,
        color: palette.grayColor
    },
    loaderStyle: {
        paddingVertical: 20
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
    suggestionContainer: {
        width: "96%",
    }
});