const { ViewPropTypes, requireNativeComponent } = require('react-native');

var timerProps = {
  name: 'NativeTimerView',
  propTypes: {
    duration: Number,
    startTimer: Boolean,
    onTimerEnd: Function,
    onTimerRed: Function,
    ...ViewPropTypes
  },
};

module.exports = requireNativeComponent('NativeTimerView', timerProps);
