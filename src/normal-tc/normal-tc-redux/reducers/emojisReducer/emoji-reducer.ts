import { createSlice } from "@reduxjs/toolkit";
import { Emoji } from "../../../../ludo/redux/actions/ludo-game/ludo-actions-types";
import { getUserInteractionsAction } from "../../../../ludo/redux/actions/ludo-game/ludo-actions";
import { isEmpty } from "lodash";
import FastImage from "@d11/react-native-fast-image";


export interface EmojiState {
    reactions: Emoji[],
    showSelector: boolean
}
const initialState: EmojiState = {
    reactions: [],
    showSelector: false
}


export const emojiSlice = createSlice({
    name: 'emojis',
    initialState,
    reducers: {
        showEmojiSelector: (state: EmojiState) => {
            state.showSelector = true;
        },
        hideEmojiSelector: (state: EmojiState) => {
            state.showSelector = false;
        }
    },
    extraReducers: (builder) => {
        builder.addCase(getUserInteractionsAction.fulfilled, (state: EmojiState, { payload }: { payload: Emoji[] }) => {
            if (!isEmpty(payload)) {
                CacheUserInteractionImages(payload)
            }
            state.reactions = payload
        })
    }
});

const CacheUserInteractionImages = async (emojiData: Emoji[]) => {
    if (emojiData?.length) {
        FastImage.preload(emojiData.map(emoji => ({
            uri: emoji.uri
        })))
    }
}

export const {
    showEmojiSelector,
    hideEmojiSelector
} = emojiSlice.actions;