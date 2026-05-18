const { ViewPropTypes, requireNativeComponent } = require('react-native');

var timerProps = {
  name: 'NativeMatchTimerHeaderView',
  propTypes: {
    onCountdownDone: Function,
    matchDateTime: String,
    ...ViewPropTypes,
  },
};

module.exports = requireNativeComponent('NativeMatchTimerHeaderView', timerProps);