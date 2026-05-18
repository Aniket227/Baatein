import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BottomModalWithoutHeight } from '../../components/common/bottom-modal-without-height';
import { palette } from '../../theme/palette';
import { AppColors } from '../../theme/colors';
import { useTranslation } from 'react-i18next';
import { FONT_WEIGHT, Typography } from '../../theme/typography';
import { fonts } from '../../utils/fonts';
import { RootState, useAppSelector } from '../../store';

type Props = {
    showExitPopup: boolean;
    updateShowExit: (val: boolean) => void;
    onExit: () => void;
};

const GamesExitPopup: React.FC<Props> = ({ showExitPopup, updateShowExit, onExit }) => {
    const [contentHeight, setContentHeight] = useState<number | null>(null);
    const { t } = useTranslation();
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);
    const gradient = useMemo(
        () => [palette.whiteColor, palette.comingSoonGradient[2], palette.baateinThemeColor1],
        []
    );

    return (
        <BottomModalWithoutHeight
            gradientColor={gradient}
            isVisible={showExitPopup}
            onCloseBottomModal={() => updateShowExit(false)}
            bottomModalStyle={{ height: contentHeight ? contentHeight : '35%' }}
        >
            <View style={styles.container} onLayout={(e) => setContentHeight(e.nativeEvent.layout.height)}>
                <Text style={styles.titleText}>{t('ludo-exit.title')}</Text>
                <Text style={styles.detailText}>
                    {t('ludo-exit.description')}
                </Text>
                <View style={styles.buttonContainer}>
                    <TouchableOpacity style={styles.secondaryBtn} onPress={onExit}>
                        <Text style={styles.exitText}>{t('ludo-exit.exit_button')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.primaryBtn} onPress={() => updateShowExit(false)}>
                        <Text style={styles.primaryBtnText}>{t('ludo-exit.cancel_button')}</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </BottomModalWithoutHeight>
    );
};

export default GamesExitPopup;

const createStyles = () => StyleSheet.create({
    container: {
        width: '100%',
        paddingHorizontal: 20,
        paddingVertical: 16,
        alignItems: 'center'
    },
    titleText: {
        fontSize: 20,
        color: AppColors.palette.blackColor,
        fontFamily: Typography.interSemiBold,
        fontWeight: FONT_WEIGHT.BOLD,
        marginBottom: 8,
        textAlign: 'center'
    },
    detailText: {
        textAlign: 'center',
        fontSize: 15,
        color: AppColors.palette.blackColor,
        fontFamily: Typography.interMedium,
        fontWeight: FONT_WEIGHT.SEMI_BOLD,
        marginBottom: 16
    },
    buttonContainer: {
        width: "100%",
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingBottom: 16
    },
    primaryBtn: {
        width: '45%',
        borderRadius: 50,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: AppColors.palette.purpleColor,
        paddingVertical: 12,
        marginBottom: 8
    },
    secondaryBtn: {
        width: '45%',
        borderRadius: 50,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: AppColors.palette.whiteColor,
        paddingVertical: 12,
        marginBottom: 8,
        borderWidth: 1,
    },
    primaryBtnText: {
        color: AppColors.palette.whiteColor,
        fontSize: 16,
        fontFamily: fonts.semibold()
    },
    exitText: {
        fontSize: 16,
        fontFamily: fonts.semibold()
    }
});


