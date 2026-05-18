import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import JSONTree from 'react-native-json-tree';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { ANALYTICS_LOG_LABELS } from '../constants/DevToolConstant';
import { palette } from '../../../theme/palette';
import { scaleHeight, scaleWidth } from '../../../utils/normalize-styles';
import { AnalyticsInfo } from '../../../store/slices/developerOptionsSlice';

export default function AnalyticsList() {
    const devOps = useSelector((state: RootState) => state.developerOptions);
    const { analyticsEvents } = devOps;
    return (
        <View>
            {analyticsEvents.map((event: AnalyticsInfo, index: number) => {
                return (
                    <View key={Date.now() + index} style={styles.eventCard}>
                        <Text>
                            <Text style={styles.boldText}>{ANALYTICS_LOG_LABELS.EVENT}</Text>
                            {event.eventName}
                        </Text>
                        <JSONTree data={event.customProperties} />
                    </View>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    eventCard: {
        backgroundColor: palette.whitishPartitionColor,
        marginBottom: scaleHeight(10),
        paddingVertical: scaleHeight(10),
        paddingHorizontal: scaleWidth(10),
    },
    boldText: {
        fontWeight: '600',
    },
    eventChildrenBox: { paddingLeft: scaleWidth(10) },
});
