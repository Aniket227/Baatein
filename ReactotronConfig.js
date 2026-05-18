import Reactotron from "reactotron-react-native";
import { reactotronRedux } from 'reactotron-redux';
Reactotron.configure()
    .use(reactotronRedux())
    .useReactNative()
    .connect();


export default Reactotron