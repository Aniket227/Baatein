export interface AgentItem {
    id: string;
    name: string;
    image_url: string;
    stories: string[];
}

export interface StoryContent {
  text: string | null;
  media_url?: string | null;
  quote_author: string | null;
  background_color: string | null;
  text_color: string | null;
  /** Present when uploading user game stories; echoed in Mongo `content`. */
  gameStoryData?: any;
}

export interface StoryMetadata {
  status: "published" | "draft" | string;
  published_time: number;
  expires_at: number;
  scheduled_time: number;
  prompt_used: string;
  visibility: "public" | "private" | string;
  moderation_status: "approved" | "pending" | "rejected" | string;
  created_by: string | null;
  created_at: number;
}

export interface StoryStats {
  views: number;
  reactions: number;
  comments: number;
  shares: number;
}

export interface StoryUserInteraction {
  has_viewed: boolean;
  reaction: string | null;
  has_commented: boolean;
}

export interface StoryItem {
  story_id: string;
  /** Agent posts have agent_id; user-only stories (incl. user game stories) may be null. */
  agent_id: string | null;
  agent_name: string | null;
  user_id: string | null;

  story_type: "generic" | string;
  content_type: "image" | "video" | "text" | "game" | string;

  content: StoryContent;
  /** CamelCase payload from API (gameType, caption, result, …). */
  game_data: any | null;

  metadata: StoryMetadata;
  stats: StoryStats;
  user_interaction: StoryUserInteraction;
}

export interface StoriesApiResponse {
    data: {
        ok: boolean;
        myStories: string[];
        agents: AgentItem[];
        storiesList: string[];
        stories: Record<string, StoryItem>;
    }
}

export interface CommentPayload {
  user_id: string;
  text: string;
  conversationId?: string
}

export interface CommmentResponse {
  data: {
    status: number
  }
}

export interface UploadStoriesRequest {
  user_id: string,
  content_type: string,
  content: {
    text?: string,
    media_url?: string,
    gameStoryData?: any,
    quote_author?: string,
    background_color?: string,
    text_color?: string
  },
  visibility: string
}

export interface StoriesResponse {
  data: {
    ok: boolean;
    story_id: string;
    status: string;
    message: string
  }
}

export interface CommentOnStoryPayload {
  conversation_id: string;
  story_id?: string;
  user_id: string;
  text: string;
}


