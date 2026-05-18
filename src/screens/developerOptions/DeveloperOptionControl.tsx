import { useState } from 'react';
import { View } from 'react-native';
import { FloatingAction } from 'react-native-floating-action';
import { useSelector } from 'react-redux';
import { ImageConstants } from '../../constants/image-constants';
import { RootState } from '../../store';
import DevOpsModal from './DeveloperOptionModal';

const actions = [
  {
    text: 'Position',
    icon: ImageConstants.RIGHT_LEFT_ICON,
    name: 'position',
    position: 1,
  },
  {
    text: 'Network',
    icon: ImageConstants.NETWORK_ICON,
    name: 'network',
    position: 3,
  },
  {
    text: 'Analytics',
    icon: ImageConstants.ALERT_ICON,
    name: 'analytics',
    position: 2,
  }
];
export default function DevOpsControls() {
  const isActive = useSelector((state: RootState) => state.developerOptions.isActive);
  const [floatPositionRight, setFloatPositionRight] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalType, setModalType] = useState('');

  return (
    <>
      {isActive && (
        <View>
          <FloatingAction
            position={floatPositionRight ? 'right' : 'left'}
            actions={actions}
            onPressItem={(name) => {
              if (name === 'position') setFloatPositionRight((prev) => !prev);
              else {
                setModalType(name);
                setIsModalVisible((prev) => !prev);
              }
            }}
          />
          <DevOpsModal isVisible={isModalVisible} setModalVisible={setIsModalVisible} type={modalType} />
        </View>
      )}
    </>
  );
}
