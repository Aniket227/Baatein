import { useRef } from 'react';
import { Alert, Modal, Text, TouchableOpacity, View, ScrollView, Dimensions, StyleSheet } from 'react-native';
import { NetworkList } from './components/NetworkList';
import { clearAnalytics, clearNetwork } from '../../store/slices/developerOptionsSlice';
import { scaleHeight, scaleWidth } from '../../utils/normalize-styles';
import { palette } from '../../theme/palette';
import AnalyticsList from './components/AnalyticsList';
import { useAppDispatch } from '../../store';

interface IPropTypes {
  isVisible: boolean;
  setModalVisible: Function;
  type: string;
}

const DevOpsModal = (props: IPropTypes) => {
  const { isVisible, setModalVisible, type } = props;
  const scrollViewRef = useRef<ScrollView>();
  const dispatch = useAppDispatch()
  const handleClear = () => {
    if (type === 'analytics') {
      dispatch(clearAnalytics())
    } else {
      dispatch(clearNetwork())
    }
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={isVisible}
      onRequestClose={() => {
        Alert.alert('Modal has been closed.');
        setModalVisible(false);
      }}
    >
      <View style={styles.centeredView}>
        <View style={styles.modalView}>
          <ScrollView ref={scrollViewRef} onLayout={() => scrollViewRef?.current?.scrollToEnd({ animated: true })}>
                {type === 'analytics'
                  ? <AnalyticsList />
                  : type === "network"
                    ? <NetworkList />
                    : null
                }
              </ScrollView>
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={[styles.button, styles.buttonClose]} onPress={() => setModalVisible(false)}>
              <Text style={styles.textStyle}>Hide</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, styles.buttonClose]} onPress={() => handleClear()}>
              <Text style={styles.textStyle}>Clear</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
  },

  modalView: {
    margin: 20,
    backgroundColor: palette.darkCharcoalColor,
    borderRadius: 20,
    paddingTop: 35,
    paddingBottom: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    height: Dimensions.get('window').height * 0.75,
    width: Dimensions.get('window').width * 0.95,
  },
  button: {
    borderRadius: 20,
    padding: 10,
    elevation: 2,
    marginHorizontal: scaleWidth(10),
  },
  buttonClose: {
    backgroundColor: '#2196F3',
  },
  textStyle: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  modalText: {
    marginBottom: 15,
    textAlign: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    paddingVertical: scaleHeight(10),
    justifyContent: 'space-around',
  },
});


export default DevOpsModal;
