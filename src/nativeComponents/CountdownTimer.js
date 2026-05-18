const { ViewPropTypes , requireNativeComponent } = require('react-native');

var timerProps = {
  name: 'NativeCountdownTimerView',
  propTypes: {
    duration: Number,
    startTimer: Boolean,
    onCountdownDone: Function,
    ...ViewPropTypes
  },
};

module.exports = requireNativeComponent('NativeCountdownTimerView', timerProps);