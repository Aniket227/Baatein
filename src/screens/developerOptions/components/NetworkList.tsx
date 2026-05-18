import React, {useState} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import JSONTree from 'react-native-json-tree';

import {useSelector} from 'react-redux';
import {isEmpty} from 'lodash';
import { RootState } from '../../../store';
import { selectNetworkCallsMap } from '../../../store/slices/developerOptionsSlice';
import { palette } from '../../../theme/palette';
import { NETWORK_LOG_LABELS, NETWORK_METHOD_COLORS } from '../constants/DevToolConstant';
import { scaleHeight, scaleWidth } from '../../../utils/normalize-styles';

export const NetworkList = () => {
  const networkCalls = useSelector(selectNetworkCallsMap);
  const [showDetail, setShowDetail] = useState(0);
  const handleShowDetail = (startTime: number) => {
    setShowDetail(startTime);
  };

  const size = networkCalls instanceof Map ? networkCalls.size : 0;

  return (
    <>
      {size > 0
        ? Array.from(networkCalls).map(networkCall => {
            const startTime = networkCall[0];
            const entry = networkCall[1];
            const {
              url,
              method,
              status,
              duration,
              configData,
              data,
              type,
              errorStatus,
              errorMessage,
            } = entry;
            const isError = type === 'Error';
            console.log("url",url)
            return (
              <View key={startTime} style={styles.networkCard}>
                <TouchableOpacity onPress={() => handleShowDetail(startTime)}>
                  <Text
                    style={
                      isError
                        ? {...styles.boldText, ...styles.errorText}
                        : {...styles.boldText}
                    }>
                    <Text
                      style={{
                        ...styles.boldText,
                        color: method
                          ? NETWORK_METHOD_COLORS[method as keyof typeof NETWORK_METHOD_COLORS]
                          : undefined,
                      }}>
                      {method?.toUpperCase()}{' '}
                    </Text>
                    {url}
                  </Text>
                </TouchableOpacity>
                {showDetail === startTime && (
                  <View style={styles.networkChildrenBox}>
                    {status != null && (
                      <Text>
                        <Text style={styles.boldText}>
                          {NETWORK_LOG_LABELS.STATUS}
                        </Text>
                        {status}
                      </Text>
                    )}
                    {duration != null && (
                      <Text>
                        <Text style={styles.boldText}>
                          {NETWORK_LOG_LABELS.TIME_TAKEN}
                        </Text>
                        {duration}ms
                      </Text>
                    )}
                    {configData != null && (
                      <>
                        <Text style={styles.boldText}>
                          {NETWORK_LOG_LABELS.PAYLOAD}
                        </Text>
                        <JSONTree
                          data={
                            (() => {
                              try {
                                return typeof configData === 'string'
                                  ? JSON.parse(configData)
                                  : configData;
                              } catch {
                                return { raw: configData };
                              }
                            })()
                          }
                        />
                      </>
                    )}
                    {data != null && (
                      <>
                        <Text style={styles.boldText}>
                          {NETWORK_LOG_LABELS.RESPONSE}
                        </Text>
                        <JSONTree
                          data={
                            (typeof data === 'object' && data !== null
                              ? data
                              : { value: data }) as Record<string, unknown>
                          }
                        />
                      </>
                    )}
                    {isError && (errorStatus != null || errorMessage != null) && (
                      <Text>
                        <Text style={styles.boldText}>
                          {NETWORK_LOG_LABELS.STATUS}
                        </Text>
                        <Text>
                          {errorStatus != null ? `${errorStatus} - ` : ''}
                          {errorMessage ?? ''}
                        </Text>
                      </Text>
                    )}
                  </View>
                )}
              </View>
            );
          })
        : null}
    </>
  );
};

const styles = StyleSheet.create({
  networkCard: {
    backgroundColor: palette.whitishPartitionColor,
    marginBottom: scaleHeight(10),
    paddingVertical: scaleHeight(10),
    paddingHorizontal: scaleWidth(10),
  },
  boldText: {
    fontWeight: '600',
  },
  networkChildrenBox: { paddingLeft: scaleWidth(10) },
  errorText: {
    color: palette.redColor,
  },
});
