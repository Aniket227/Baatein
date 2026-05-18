import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";
import TrumpRoundTimer from "../../nativeComponents/common/trump-round-timer";
import { RootState } from "../../store";
import { AppColors } from "../../theme/colors";
import { FONT_WEIGHT } from "../../theme/typography";
import { HandCricketSounds } from "../utility/sound-utility";
// import Sound from "react-native-sound";
import LudoSoundManager from '../../ludo/cric_ludo/ludo-sound-manager';

export interface PowerplayBallProps {
	onPowerPlayBallsSubmit: Function;
}

const Balls = (props: PowerplayBallProps) => {
	const rules = useSelector((state: RootState) => state.hcGameReducer.rules);
	const [ballSelected, setBallSelected] = React.useState<Map<number, number>>(new Map());
	const submitPressed = useRef<boolean>(false);
	const enableSubmit = useRef<boolean>(false);
	const ballsCount = rules?.balls || 6;
	const overs = ballsCount / 6;
	const [showTimer, setShowTimer] = useState(true);
	const redTimerSoundRef = useRef< undefined>(undefined);

	const onTimerEnd = () => {
		setShowTimer(false);
		submitPressed.current = true;
		redTimerSoundRef?.current?.release();
	}

	useEffect(() => {
		const initBallSelected = new Map();
		for (var i = 1; i <= overs; i++) {
			initBallSelected.set(i, 0);
		}
		setBallSelected(initBallSelected);
	}, [ballsCount]);

	const handlePress = () => {
		submitPressed.current = true;
		if (props.onPowerPlayBallsSubmit) {
			props.onPowerPlayBallsSubmit(ballSelected);
			setShowTimer(false);
			redTimerSoundRef?.current?.release();
		}
	}

	const onPress = (selectedNumber: number, over: number) => {
		const newBallSeletedArray = new Map(ballSelected);
		if (!submitPressed.current) {
			newBallSeletedArray.set(over, selectedNumber);
			setBallSelected(newBallSeletedArray);
		} else {
			return;
		}
		let allBallsSelected = true;
		for (var i = 1; i <= overs; i++) {
			if (newBallSeletedArray.get(i) === 0) {
				allBallsSelected = false;
				break;
			}
		}
		enableSubmit.current = allBallsSelected;
		if (overs === 1) {
			submitPressed.current = true;
			if (props.onPowerPlayBallsSubmit) {
				props.onPowerPlayBallsSubmit(newBallSeletedArray);
			}
		}
	}

	const renderBall = (count: number, over: number) => {
		let ballContainerStyle = styles.ballContainer;
		if ((ballSelected.get(over) || 0) > 0 || submitPressed.current) {
			ballContainerStyle = count === ballSelected.get(over) ? styles.ballContainerSelected : styles.ballContainerNotSelected;
		}

		return (
			<TouchableOpacity key={'Ball' + over + count} style={ballContainerStyle} onPress={() => onPress(count, over)}>
				<Text style={styles.ballText}>{count === ballSelected.get(over) ? "2X" : count.toString()}</Text>
			</TouchableOpacity>
		);
	}

	const renderBalls = (over: number = 0) => {
		const balls = [];
		for (var i = 0; i < 6; i++) {
			balls.push(renderBall(i + 1, over));
		}
		return (
			<View style={styles.ballsContainer}>
				{balls}
			</View>
		)
	}

	const renderOver = (over: number) => {
		return (
			<View>
				<Text style={[styles.overStyle, styles.theRunsYou]}>Over {over}</Text>
				{renderBalls(over)}
			</View>
		)
	}
	const renderOvers = () => {
		let oversArray = [];
		for (var j = 1; j <= overs; j++) {
			oversArray.push(j);
		}
		return (
			<View style={styles.container}>
				{oversArray.length > 1 ? oversArray.map((value) => {
					return renderOver(value);
				}) : renderBalls(1)}
			</View>
		)
	}

	return (
		<View style={styles.balls}>
			{renderOvers()}
			{!submitPressed.current ? (
				<Text style={styles.theRunsYouContainer}>
					<Text style={styles.theRunsYou}>The runs you score on this ball will be</Text>
					<Text style={styles.text6}>{` `}</Text>
					<Text style={styles.doubled}>doubled!</Text>
				</Text>
			) : (
				showTimer ? <Text style={styles.theRunsYouContainer}>
					<Text style={styles.theRunsYou}>Game Starts</Text>
					<Text style={styles.text6}>{`\nIn`}</Text>
				</Text> : null
			)}
			{showTimer ? (
				<TrumpRoundTimer
					duration={10}
					startTimer={showTimer}
					nativeStyle={styles.timerStyle}
					onTimerEnd={onTimerEnd}
					onTimerRed={() => {
						if (!submitPressed.current) {
							LudoSoundManager.getInstance()?.playSound(HandCricketSounds.timer_red, 3);
						}
					}}
				/>
			) : null}

			{overs > 1 ? <TouchableOpacity
				disabled={submitPressed.current || !enableSubmit.current}
				style={[styles.buttonContainer, submitPressed.current || !enableSubmit.current ? { backgroundColor: AppColors.palette.pastelGreenColor } : null]}
				onPress={handlePress}
			>
				<Text style={styles.buttonText}>Confirm Poweplay Balls</Text>
			</TouchableOpacity> : null}
		</View>);
};

const styles = StyleSheet.create({
	timerStyle: {
		alignItems: 'center',
		justifyContent: 'center',
		height: 60,
		width: 60,
		marginTop: 10
	},
	overStyle: {
		paddingHorizontal: 20,
		paddingVertical: 5
	},
	ballsContainer: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		width: "100%",
		paddingHorizontal: 20
	},
	ballContainer: {
		width: 44,
		height: 44,
		borderRadius: 22,
		borderWidth: 1,
		borderColor: "white",
		backgroundColor: "#426DA5",
		alignItems: "center",
		justifyContent: "center"
	},
	ballContainerNotSelected: {
		width: 44,
		height: 44,
		backgroundColor: "#CDDBF7",
		borderColor: "#9FB6E4",
		borderRadius: 22,
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center"
	},
	buttonText: {
		fontSize: 18,
		fontWeight: FONT_WEIGHT.BOLD,
		color: AppColors.palette.whiteColor,
		textAlign: 'center',
		marginHorizontal: 50,
		marginVertical: 10
	},
	ballContainerSelected: {
		width: 44,
		height: 44,
		backgroundColor: "#FA8E00",
		borderColor: "white",
		borderRadius: 22,
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center"
	},
	ballText: {
		color: "white",
		fontWeight: FONT_WEIGHT.BOLD,
		fontSize: 20,
	},
	ballTextNotSelected: {
		color: "#9FB6E4",
		fontWeight: FONT_WEIGHT.BOLD,
		fontSize: 20,
	},
	player1Over: {
		flexDirection: "row"
	},
	theRunsYou: {
		fontWeight: "500",
		fontFamily: "Inter-Medium"
	},
	text6: {
		fontFamily: "Inter-Bold",
		fontWeight: "700"
	},
	doubled: {
		fontWeight: "900",
		fontFamily: "Inter-Black"
	},
	theRunsYouContainer: {
		fontSize: 16,
		color: "rgba(30, 52, 94, 0.9)",
		width: 256,
		marginTop: 25,
		textAlign: "center"
	},
	balls: {
		width: "100%",
		alignItems: "center",
		paddingVertical: 10,
		marginTop: 20,
	},
	buttonContainer: {
		backgroundColor: AppColors.palette.greenBadgeColor,
		borderRadius: 15,
		marginTop: 30
	},
	container: {
		width: "100%",
		backgroundColor: "transparent"
	}
});

export default Balls;
