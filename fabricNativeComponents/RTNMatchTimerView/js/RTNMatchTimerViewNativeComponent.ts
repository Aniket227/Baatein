import type { HostComponent } from "react-native";
import type { ViewProps } from 'react-native/Libraries/Components/View/ViewPropTypes';
import type { BubblingEventHandler } from 'react-native/Libraries/Types/CodegenTypes';
import codegenNativeComponent from "react-native/Libraries/Utilities/codegenNativeComponent";

export interface MatchTimerViewProps extends ViewProps {
    /** Date and time of the match in a format accepted by the native view */
    readonly matchDateTime: string;
    /** Text color for the timer */
    readonly textColor?: string;
    /** Whether to display the timer in PNW format */
    readonly isPnw?: boolean;
    /** Whether to get updates every second */
    readonly enableEverySecondUpdate?: boolean;
    /** Event emitted when the countdown finishes */
    readonly onCountdownDone?: BubblingEventHandler<{}>;
    /** Event emitted when the view is clicked */
    readonly onClick?: BubblingEventHandler<{}>;
    /** Event emitted when every second is updated */
    readonly onTimeLeftCallback?: BubblingEventHandler<{}>;
}


export default codegenNativeComponent<MatchTimerViewProps>("NativeMatchTimerView") as HostComponent<MatchTimerViewProps>;



