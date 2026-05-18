import isEmpty from "lodash/isEmpty";
import { useEffect, useMemo } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { useSelector } from "react-redux";
import { firebase } from "@react-native-firebase/auth";

import { AppColors } from "../../theme/colors";
import { FONT_WEIGHT } from "../../theme/typography";
import { ImageConstants } from "../../constants/image-constants";
import { RootState } from "../../store";
import LudoSoundManager from '../../ludo/cric_ludo/ludo-sound-manager';
import { HandCricketSounds } from "../utility/sound-utility";

interface OverProps {
	currentBall: number;
	ballsCount: number;
	currentOver: number;
	isRightSideView?: boolean;
	ballsDataArray: string[]; // over to ball data
	powerplayBalls: { [key: number]: number }; // over to ball number
	isBatting: boolean
}

export const Overs = (props: OverProps) => {
	const myAuthId = useSelector((state: RootState) => state.user.authUid);

	const currentRound = useSelector((state: RootState) => state.hcGameReducer.currentRound);
	const currentBatsman = useSelector((state: RootState) => state.hcGameReducer.currentBatsman);
	const myBatting = currentBatsman === myAuthId
	const ballsData = useMemo(() => {
		const map = new Map<number, string[]>();
		if (isEmpty(props.ballsDataArray)) {
			map.set(1, []);
			return map;
		}
		if (props.ballsDataArray.length <= 6) {
			map.set(1, props.ballsDataArray);
			return map;
		}
		const totalOvers = Math.ceil(props.ballsDataArray.length / 6);
		for (var i = 1; i <= totalOvers; i++) {
			map.set(i, props.ballsDataArray.slice(6 * (i - 1), 6 * i));
		}
		return map;
	}, [props.ballsDataArray]);

	const renderBall = (count: number, over: number) => {
		let isPowerplayBall = false;
		if (!isEmpty(props.powerplayBalls) && ((props.powerplayBalls[over] === count && over < props.currentOver) || (props.powerplayBalls[over] === count && props.currentOver === over))
		) {
			isPowerplayBall = true;
		}
		const ballData = !isEmpty(ballsData?.get(over)) && ballsData?.get(over)?.length >= count ? ballsData?.get(over)[count - 1] : -1
		return (
			<View key={'Ball' + over + count} style={styles.ballandPowerPlayContainer}>
				{
					ballData === -1
						? currentRound === count && ((myBatting && !props.isRightSideView) || (!myBatting && props.isRightSideView))
							? <OverBallCurrent />
							: <OverBallBlue />
						: <OverBallResult isBatting={props?.isBatting} ballData={ballData} />
				}
				{isPowerplayBall ? (
					<Image source={ImageConstants.HC_2X_SMALL} style={styles.iconStyle} />
				) : null}
			</View>
		);
	}

	const renderBalls = (over: number = 0) => {
		const balls = [];
		for (var i = 0; i < 6; i++) {
			balls.push(renderBall(i + 1, over));
		}
		return (
			<View key={'Balls-' + i} style={[{ flexDirection: "row" }, props.isRightSideView ? { justifyContent: 'flex-end' } : {}]} >
				{
					balls.map((value) => {
						return value;
					})
				}
			</View >
		);
	}

	const renderOvers = () => {
		const overLevelBallsView = [];
		for (var i = 1; i <= props.currentOver; i++) {
			overLevelBallsView.push(renderBalls(i));
			if (i < props.currentOver) {
				overLevelBallsView.push(<View key={'CurrentOver' + i} style={styles.dividerStyle} />)
			}
		}
		return overLevelBallsView;
	}

	return (
		<View style={styles.container}>
			{renderOvers()}
		</View>
	)
}

const OverBallBlue = () => {
	return (<View style={styles.ballContainerNotPlayed}>
		<Text style={styles.ballText}>{''}</Text>
	</View>)
}
const OverBallResult = ({ ballData, isBatting }) => {
	useEffect(() => {
	if (isBatting == true) {
		switch (true) {
			case ballData === 6:
				LudoSoundManager.getInstance()?.playSound(HandCricketSounds.clapping);
				break
			case ballData === 'W':
				LudoSoundManager.getInstance()?.playSound(HandCricketSounds.out);
				break
			default:
				LudoSoundManager.getInstance()?.playSound(HandCricketSounds.click);
		}
		}
	}, [ballData])
	return (
		<View style={[
			styles.ballContainerNotPlayed,
			ballData === 'W'
				? { backgroundColor: '#F15060' }
				: {}
		]}>
			<Text style={styles.ballText}>{ballData === -1 ? "" : ballData}</Text>
		</View>)
}
const OverBallCurrent = () => {
	return (<View style={[styles.ballContainerNotPlayed, { backgroundColor: '#5FA538' }]}>
		<Text style={styles.ballText}>{""}</Text>
	</View>)
}


const styles = StyleSheet.create({
	iconStyle: {
		width: 24,
		height: 20
	},
	overStyle: {
		paddingHorizontal: 20,
		paddingVertical: 5
	},
	ballandPowerPlayContainer: {
		flexDirection: "column",
		alignItems: "center",
		marginHorizontal: 2
	},
	ballContainer: {
		width: 20,
		height: 20,
		borderRadius: 10,
		borderWidth: 1,
		borderColor: "white",
		backgroundColor: "#26313F",
		alignItems: "center",
		justifyContent: "center"
	},
	ballContainerNotPlayed: {
		width: 20,
		height: 20,
		borderRadius: 10,
		borderWidth: 1,
		borderColor: "white",
		backgroundColor: "#6A94D8",
		alignItems: "center",
		justifyContent: "center"
	},
	ballText: {
		color: "white",
		fontWeight: FONT_WEIGHT.BOLD,
		fontSize: 12,
	},
	powerplayText: {
		fontSize: 16,
		color: AppColors.palette.orangeColor,
		textTransform: "uppercase",
		fontWeight: "900",
		fontFamily: "Inter-Black",
		textAlign: "center",
		textShadowColor: "rgba(0, 0, 0, 0.49)",
		textShadowOffset: {
			width: 0,
			height: -0.5373996496200562
		},
		textShadowRadius: 1.07
	},
	balls: {
		width: "100%",
		alignItems: "center",
		paddingVertical: 10
	},
	container: {
		width: "100%",
		backgroundColor: "transparent"
	},
	dividerStyle: {
		height: 2
	}
});