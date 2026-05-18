import {
    StyleSheet,
    Text,
    TextStyle,
    TouchableOpacity,
    ViewStyle,
  } from 'react-native';
  import {FONT_WEIGHT} from '../../theme/typography';
import { HIT_SLOP } from '../constants/Constants';
  
  interface ICheckBox {
    value: boolean;
    onValueChange: (value: boolean) => void;
    backgroundColors: {true: string; false: string};
    textColor: string;
    customContainerStyle?: ViewStyle;
    customTextStyle?: TextStyle;
    disabled?: boolean;
  }
  
  const CheckBox = (props: ICheckBox) => {
    const {
      value,
      onValueChange,
      backgroundColors,
      textColor,
      customContainerStyle,
      customTextStyle,
      disabled = false,
    } = props;
  
    return (
      <TouchableOpacity
        hitSlop={HIT_SLOP.hitSlopFive}
        style={[
          styles.container,
          customContainerStyle,
          {
            backgroundColor: value
              ? backgroundColors.true
              : backgroundColors.false,
            borderColor: value ? backgroundColors.false : backgroundColors.true,
            borderWidth: value ? 0 : 1,
          },
        ]}
        onPress={() => {
          onValueChange(!props.value);
        }}
        disabled={disabled}>
        <Text
          style={[
            styles.tick,
            customTextStyle,
            {
              color: textColor,
            },
          ]}>
          {value ? '✓' : ''}
        </Text>
      </TouchableOpacity>
    );
  };
  
  export default CheckBox;
  
  const styles = StyleSheet.create({
    container: {
      justifyContent: 'center',
      alignItems: 'center',
      height: 20,
      width: 20,
      borderRadius: 4,
      margin: 2,
    },
    tick: {
      fontSize: 10,
      fontWeight: FONT_WEIGHT.SEMI_BOLD,
    },
  });
  