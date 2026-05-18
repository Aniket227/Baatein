import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    TextInput,
    Dimensions,
    Pressable,
    ToastAndroid,
    Keyboard,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
} from "react-native";
import Video, { OnLoadData } from "react-native-video";
import {
    useSharedValue,
    withTiming,
    Easing,
    runOnJS,
    cancelAnimation,
} from "react-native-reanimated";
import { ImageConstants } from "../../../constants/image-constants";
import { palette } from "../../../theme/palette";
import { StoryProgressBar } from "./StoryProgressBar";
import { AgentItem, StoryItem } from "../../../types/stories";
import { RootState, useAppDispatch, useAppSelector } from "../../../store";
import { getStoryFormattedTime } from "../../../utils/common";
import { ROUTE_NAMES } from "../../../navigation/constants";
import { Api } from "../../../services/api/Api";
import ChatEmojiPicker from "../../chat/components/ChatEmojiPicker";
import { useKeyboard } from "../../../hooks/useKeyboard";
import { useFocusEffect, useIsFocused } from "@react-navigation/native";
import { commentOnStory } from "../../../store/slices";
import { GameStory } from "./GameStory";
import { fonts } from "../../../utils/fonts";

interface AgentsMap {
  [agentId: string]: AgentItem;
}

interface StoryViewerScreenProps {
    route: {
        params: {
            stories: Record<string, StoryItem>;
            agents: AgentItem[];
            initialIndex: number;
            selectedAgentIndex: number;
            comingFrom: string;
        };
    };
    navigation: any;
}

const { width } = Dimensions.get("window");
const { height } = Dimensions.get("window");
export const StoryViewerScreen = ({ route, navigation }: StoryViewerScreenProps) => {
    const { stories, initialIndex = 0, agents, selectedAgentIndex, comingFrom } = route.params;
    const [currentIndex, setCurrentIndex] = useState(initialIndex);
    const [videoDuration, setVideoDuration] = useState<number | null>(null);
    const [selectedAgentIdx, setSelectedAgentIdx] = useState<number>(0)
    const [replyText, setReplyText] = useState<string>("")
    const [agentStories, setAgentStories] = useState<StoryItem[]>([])
    const [story, setStory] = useState<StoryItem>()
    const [agent, setAgent] = useState<AgentItem>()
    const [isSending , setIsSending] = useState(false)
    const [showEmojiPicker, setShowEmojiPicker] = useState(false)
    const [test, setTest] = useState(1)
    const isFocused = useIsFocused();
    const keyboardHeight = useKeyboard()
    const isKeyboardVisible = keyboardHeight > 0
    const storiesList = useAppSelector((state:RootState)=>state?.stories?.storiesList)
    const userId = useAppSelector((state: RootState)=>state?.userRegister?.userData?.userId)
    const stories_timeout = useAppSelector((state: RootState) => state?.remoteConfig?.stories_timeout)
    const progress = useSharedValue(0);
    const dispatch = useAppDispatch();
    const progressRafId = useRef<number | null>(null);
    const isHindiEnabled = useAppSelector((state: RootState) => state.developerOptions.isHindiEnabled);
    const styles = useMemo(() => createStyles(), [isHindiEnabled]);

    const getAgentStories = (agentIndex: number) => {
        const agentStory = agents?.[agentIndex]?.stories?.map((id: string) => stories?.[id]);
        setAgent(agents?.[selectedAgentIdx || 0])
        setAgentStories(agentStory)
    }

    useFocusEffect(
        useCallback(() => {
            // Screen focused → resume
            if (isFocused) {
                resumeStory();
            }
            return () => {
                // Screen unfocused → STOP EVERYTHING
                cancelAnimation(progress);
            };
        }, [isFocused])
    );

    const startProgress = () => {
        const totalDuration =
            (story?.content_type === "image" || story?.content_type === "game" || story?.content_type === "text")
                ? stories_timeout
                : videoDuration ? (videoDuration * 1000): 0;

        const remainingDuration =
            (1 - progress.value) * totalDuration;

        if (remainingDuration <= 0) return;

        progress.value = withTiming(
            1,
            { duration: remainingDuration, easing: Easing.linear },
            (finished) => {
                if (finished) {
                    runOnJS(nextStory)();
                }
            }
        );
    };



    const getAgentStoriesForUpdateScreen = (storyIndex: number) => {
        const currentStoryId = storiesList?.[storyIndex]
        const agentStory = stories?.[currentStoryId];
        setAgent(agents?.[agentStory?.agent_id])
        setAgentStories([agentStory])
    }

    useEffect(() => {
        setSelectedAgentIdx(selectedAgentIndex)
    }, [selectedAgentIndex])

    useEffect(() => {
        if (agents && stories && selectedAgentIdx != undefined) {
            if (comingFrom == ROUTE_NAMES?.STORY_VIEWER_SCREEN) {
                getAgentStoriesForUpdateScreen(selectedAgentIdx)
            } else {
                getAgentStories(selectedAgentIdx)
            }
        }
    }, [selectedAgentIdx, agents, stories])

    useEffect(() => {
        setStory(agentStories?.[currentIndex])
    }, [agentStories, currentIndex])

    useEffect(() => {
    if (!story?.story_id) return;

    cancelAnimation(progress);
    progress.value = 0;

    if (story?.content_type === "image" || story?.content_type === "text" || story?.content_type === "game") {
        startProgress();
    }

    return () => {
        cancelAnimation(progress);
    };
}, [story?.story_id, stories_timeout, isFocused]);


    useEffect(() => {
        if (story?.content_type === "video") {
            setVideoDuration(null);
        }
    }, [story?.story_id]);

    const nextStory = () => {
        if (!isFocused) return;
        progress.value = 0;
        if (currentIndex < agentStories?.length - 1) {
            setCurrentIndex(currentIndex + 1);
        } else if ((selectedAgentIdx < agents?.length - 1) && comingFrom != ROUTE_NAMES?.STORY_VIEWER_SCREEN){
            setSelectedAgentIdx(prev => prev + 1)
            setCurrentIndex(0)
        } else if((selectedAgentIdx < storiesList?.length -1) && comingFrom == ROUTE_NAMES?.STORY_VIEWER_SCREEN){
            setSelectedAgentIdx(prev => prev + 1)
            setCurrentIndex(0)
        } else {
            navigation.goBack();
        }
    };

    const prevStory = () => {
        if (currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
        }
    };

    const handleTap = (evt: any) => {
        if (Keyboard?.isVisible()) {
            Keyboard.dismiss()
        } else if (showEmojiPicker == true){
            setShowEmojiPicker(false)
            resumeStory()
        } else {
            const x = evt.nativeEvent.locationX;
            if (x < width / 2) {
                prevStory();
            } else {
                nextStory();
            }
        }
    };

    useEffect(() => {
        const show = Keyboard.addListener("keyboardDidShow", pauseStory);
        const hide = Keyboard.addListener("keyboardDidHide", resumeStory);

        return () => {
            show.remove();
            hide.remove();
        };
    }, [currentIndex, agentStories, selectedAgentIdx, stories_timeout, isFocused, videoDuration]);

    const pauseStory = () => {
        if(showEmojiPicker){
            setShowEmojiPicker(false)
        }
        cancelAnimation(progress);
    };

    const resumeStory = () => {
        if (isFocused) {
            startProgress();
        }
    };

    const onVideoLoad = (data: OnLoadData) => {
        const duration = data?.duration;
        if (!duration) return;

        if (!isFocused) return;

        cancelAnimation(progress);
        progress.value = 0;

        progress.value = withTiming(
            1,
            {
                duration: duration * 1000,
                easing: Easing.linear,
            },
            (finished) => {
                if (finished) {
                    runOnJS(nextStory)();
                }
            }
        );
    };


    const onLikeStory = () => {
        if(Keyboard.isVisible()){
            Keyboard.dismiss()
        }
        setShowEmojiPicker(true)
        pauseStory()
    }

    const getConversationId = async () => {
        const payload = {
            user_id: userId || '',
            agent_id: agent?.id || '',
            profile_id: agent?.id || ''
        }
        const conversationIdResponse = await Api.createConversationId(payload)
        return conversationIdResponse
    }

    const navigateToChat = useCallback(async (conversationIdResponse: any) => {
        if(!agent?.id){
            ToastAndroid.showWithGravity(
                'You cannot reply to this story',
                ToastAndroid.LONG,
                ToastAndroid.CENTER,
            );
        }
        cancelAnimation(progress);
        const agentData = {
            name: agent?.name,
            image_url: agent?.image_url,
            tagging: undefined,
            isExpert: false
        }
        navigation.navigate(ROUTE_NAMES.CHAT_SCREEN, { conversation_id: conversationIdResponse.data.conversation_id, agent_id: agent?.id, agentData: agentData })

    }, [userId, agent])

    const onSendReply = async() => {
        setShowEmojiPicker(false)
        const payload = {
            user_id : (userId || ""),
            text: replyText,
        }
        try{
            setIsSending(true)
            const conversationIdResponse = await getConversationId()
            // const response = await Api.commentStory((story?.story_id || ""),payload)
            dispatch(commentOnStory({conversation_id: conversationIdResponse.data.conversation_id, story_id: (story?.story_id || ""), ...payload}))
                setReplyText('')
                Keyboard.dismiss()
            setTimeout(() => {
                setIsSending(false)
                navigateToChat(conversationIdResponse)
            }, 300)
        }catch(err){
            resumeStory()
            setIsSending(false)
            console.log("err",err)
        }
    }

    const handleEmojiSelect = (emoji: string) => {
        setReplyText(prev => (prev || "") + emoji);
    };

    return (
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={Platform.OS === "ios" ? 80 :  isKeyboardVisible ? StatusBar.currentHeight : 0} style={styles.container}>
            {/* TOP OVERLAY */}
            <View style={styles.topOverlay}>
                {/* Progress Bars */}
                <View style={styles.progressRow}>
                    {agentStories?.map((storyItem, index) => (
                        <StoryProgressBar
                            key={storyItem?.story_id ?? `progress-${index}`}
                            index={index}
                            currentIndex={currentIndex}
                            progress={progress}
                        />
                    ))}
                </View>


                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Image source={ImageConstants.BACK_ARROW} style={styles.back} />
                    </TouchableOpacity>
                    <Image source={{ uri: agent?.image_url }} style={styles.avatar} />
                    <View>
                        <Text style={styles.name}>{agent?.name}</Text>
                        <Text style={styles.time}>{getStoryFormattedTime(story?.metadata?.published_time || 0)}</Text>
                    </View>
                </View>
            </View>

            {/* MEDIA */}
            <View style={styles.container}>
                {story?.content_type === "image" ? (
                    <Image source={{ uri: story?.content?.media_url }} resizeMode='contain' style={styles.media} />
                ) : (story?.content_type == "text") ? <View style={[styles.textContainer, {backgroundColor: story?.content?.background_color || palette.blackColor}]}>
                    <Text style={[styles.textStyle, { color: story?.content?.text_color || palette.whiteColor }]}>{story?.content.text}</Text>
                </View> : (story?.content_type == "game") ? <GameStory gameStoryData={story?.game_data}/> : (
                    <Video
                        source={{ uri: story?.content?.media_url }}
                        style={styles.media}
                        resizeMode="cover"
                        repeat
                        paused={!isFocused}
                        onLoad={onVideoLoad} // get video duration
                    />
                )}
                {(story?.content?.text && story?.content_type !== "game" && story?.content_type !== "text") && <View style={styles?.captionContainer}>
                    <Text style={styles?.captionText}>{story?.content?.text}</Text>
                </View>}
                <Pressable
                    onPress={handleTap}
                    style={StyleSheet.absoluteFill}
                />
            </View>

            {/* BOTTOM OVERLAY */}
            {(agent?.id != userId) && <View style={styles.bottomOverlay}>
                <TextInput
                    value={replyText} 
                    style={styles.replyBox}
                    placeholderTextColor={palette.whiteColor}
                    placeholder="Reply..."
                    onChangeText={(text)=>setReplyText(text)}
                    onFocus={()=> setShowEmojiPicker(false)}
                />
                <TouchableOpacity disabled={isSending} onPress={replyText?.length > 0 ? onSendReply : onLikeStory} style={[styles?.btnStyle, replyText?.length ? { backgroundColor: palette.purpleColor } : null]}>
                    {isSending ? <ActivityIndicator size="small" color={palette.whiteColor} /> : <Image source={replyText?.length > 0 ? ImageConstants.MESSAGE_SEND_ICON : ImageConstants.STICKER_WHITE_ICON} style={styles.icon} />}
                </TouchableOpacity>
            </View>}
            <ChatEmojiPicker height={height * .3} visible={showEmojiPicker} onSelect={handleEmojiSelect} />
        </KeyboardAvoidingView>
    );
};

const createStyles = () => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: palette.blackColor,
    },
    media: {
        width: "100%",
        height: "100%",
    },
    topOverlay: {
        width: "100%",
        paddingVertical: 15,
        paddingHorizontal: 14,
    },
    progressRow: {
        flexDirection: "row",
        marginBottom: 14,
        gap: 6,
    },

    progressTrack: {
        flex: 1,
        height: 3,
        backgroundColor: "#FFFFFF4D",
        borderRadius: 2,
        overflow: "hidden",
    },

    progressFill: {
        height: "100%",
        backgroundColor: palette.whiteColor,
        borderRadius: 2,
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    back: {
        width: 25,
        height: 20,
        resizeMode: "contain",
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: "white",
    },
    name: {
        color: "white",
        fontSize: 16,
        fontWeight: "600",
    },
    time: {
        color: "#ccc",
        fontSize: 12,
    },
    bottomOverlay: {
        width: "100%",
        padding: 15,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        backgroundColor: palette.blackColor
    },
    replyBox: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#9A9A9A",
        borderRadius: 22,
        color: palette.whiteColor,
        paddingVertical: 10,
        paddingHorizontal: 16,
    },
    icon: {
        width: 25,
        height: 25,
        resizeMode: "contain",
    },
    textContainer: {
    backgroundColor: palette.blackColor,
    flex: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  textStyle: {
    fontSize: 20,
    color: palette.whiteColor,
    fontFamily: fonts.bold(),
    textAlign: "center"
  },
  btnStyle: {
    width: 45,
    height: 45,
    borderRadius: 39,
    alignItems: "center",
    justifyContent: "center"
  },
    captionContainer: {
        position: "absolute",
        backgroundColor: "#585858",
        bottom: 10,
        width: "auto",
        maxWidth: '95%',
        alignSelf: "center",
        paddingVertical: 5,
        paddingHorizontal: 10
    },
    captionText: {
        fontSize: 14,
        color: palette?.whiteColor,
        fontWeight: "600",
        fontFamily: "Inter-SemiBold",
        width: "100%"
    }
});
