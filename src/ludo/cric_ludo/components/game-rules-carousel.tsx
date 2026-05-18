import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Image, StyleSheet, View } from "react-native";
import FastImage from "@d11/react-native-fast-image";
import Carousel from "react-native-snap-carousel";
import { useDispatch, useSelector } from "react-redux";
import { ButtonWithImage } from "../../../components/common/button-with-image";
import { ImageConstants } from "../../../constants/image-constants";
import { AppColors } from "../../../theme/colors";
import { FONT_WEIGHT, Typography } from "../../../theme/typography";
import LinearGradient from "react-native-linear-gradient";
// import { getImagesForContest } from "../../../redux/actions";
import { RootState } from "../../../store";
import { palette } from "../../../theme/palette";

interface GameRulesCarouselProps {
  useLudoStore?: boolean;
  onPlayPress: Function;
}

export const GameRulesCarousel: React.FC<GameRulesCarouselProps> = (props: GameRulesCarouselProps) => {
  const { t } = useTranslation();
  const disptacher = useDispatch()
  const carouselRef = useRef<Carousel<string>>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const contestImagesData = useSelector((state: RootState)=> state.ludo.gameRulesImages)
  const contestFormatId = useSelector((state: RootState)=> state.clAllContests.contestFormatId)
  const clVersion = useSelector((state: RootState)=> state.clAllContests?.clVersion)


  const contestImages = useMemo(() => {
    const filteredImages = Object.entries(contestImagesData)
      .filter(([key]) => key.includes(`format_${contestFormatId}`))
      .flatMap(([, value]) => value);
  
    return filteredImages.length > 0 ? filteredImages : contestImagesData.clv1Images || [];
  }, [contestImagesData, contestFormatId]);

  useEffect(() => {
    if (!contestImages || !contestImages?.length) {
        // disptacher(getImagesForContest(-1))
      }
  }, [contestImages])

  const renderCaraouselItem = ({ item }: { item: string; index: number; }) => {
    return <FastImage source={{ uri: item }} style={styles.contestImageStyle} resizeMode="contain" />;
  };

  const onNextPress = () => {
    if (currentIndex + 1 < contestImages?.length) {
      carouselRef.current?.snapToNext();
      setCurrentIndex(currentIndex + 1);
    } else {
      //close this
      if (props.onPlayPress) {
        props.onPlayPress();
      }
    }
  }

  const renderDots = () => {
    const dots = [];
    for (let i = 0; i < contestImages?.length || 0; i++) {
      dots.push(<View style={currentIndex === i ? styles.dotSelectedStyle : styles.dotStyle} />);
    }
    return (
      <View style={styles.dotsContainer}>
        {dots}
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <LinearGradient style={styles.gradientContainer} locations={[-110, 1]} colors={[palette.lightBlue, palette.offWhite]} useAngle={true} angle={180} >
        <View style={styles.innerView}>
          <Image source={ImageConstants.GAME_RULES} style={styles.gameRulesStyle} />
          <Carousel
            activeSlideAlignment={'center'}
            data={contestImages || []}
            decelerationRate={0.5}
            itemWidth={288}
            keyExtractor={(_, index) => `${index}`}
            layout={'default'}
            lockScrollWhileSnapping
            loop={false}
            loopClonesPerSide={undefined}
            ref={carouselRef}
            scrollEnabled={false}
            sliderWidth={288}
            renderItem={renderCaraouselItem}
            enableSnap={false}
            inactiveSlideScale={1}
            autoplay={false}
            style={styles.carouselStyle}
          />
          <ButtonWithImage
            onButtonPress={onNextPress}
            buttonTitle={currentIndex + 1 < contestImages?.length ? t('next') : t('done')}
            containerStyle={styles.buttonContainerStyle}
            buttonTitleStyle={styles.buttonTitleStyle} />
          {renderDots()}
        </View>
      </LinearGradient>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.palette.blackGradient,
    justifyContent: "center",
    alignItems: "center",
    padding: 25
  },
  gradientContainer: {
    width: "100%",
    borderRadius: 16,
  },
  innerView: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    width: "100%"
  },
  buttonContainerStyle: {
    backgroundColor: AppColors.palette.azureRadianceColor,
    borderRadius: 4,
    borderWidth: 0,
    paddingHorizontal: 20,
    paddingVertical: 6,
    marginTop: 8
  },
  buttonTitleStyle: {
    color: AppColors.palette.whiteColor,
    fontSize: 14,
    fontFamily: Typography.interBlack,
    fontWeight: FONT_WEIGHT.BOLD,
    textTransform: "uppercase"
  },
  dotStyle: {
    width: 12,
    height: 6,
    borderRadius: 8,
    backgroundColor: AppColors.palette.blackGradient,
    marginRight: 6
  },
  dotSelectedStyle: {
    width: 12,
    height: 6,
    borderRadius: 8,
    backgroundColor: AppColors.palette.dotColorSelected,
    marginRight: 6
  },
  dotsContainer: {
    justifyContent: "space-evenly",
    alignItems: "center",
    marginTop: 8,
    flexDirection: "row"
  },
  gameRulesStyle: {
    width: 117,
    height: 15,
    resizeMode: 'contain'
  },
  titleCLStyle: {
    width: 194,
    height: 36,
    resizeMode: 'contain',
    marginTop: 6,
    marginBottom: 20,
  },
  titleClassicStyle: {
    width: 244,
    height: 50,
    resizeMode: 'contain',
    marginBottom: 8,
  },
  contestImageStyle: {
    width: 288,
    height: 394
  },
  carouselStyle: {
    alignItems: "center",
    justifyContent: "center"
  }
});