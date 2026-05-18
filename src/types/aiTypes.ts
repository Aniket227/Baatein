export interface AgentPrompt {
    system_preamble: string;
    guidelines: string;
    few_shot: string[];
}

export interface Agent {
    _id: string;
    id: string;
    name: string;
    image_url: string;
    character: string;
    personality: { summary: string };
    goals: string[];
    tone: string;
    languages: string[];
    prompt?: AgentPrompt;
    location?: string;
    tagging?: string;
    hobbies?: string[];
    age?: string;
    description?: string;
    isExpert?: boolean;
    maximum_charge?: string;
    current_charge?: string
}

export interface AgentsResponse {
    data: { agents: Agent[]; }
}

export interface AgentAvatar {
  gender: string;
  location: string;
  religion: string;
  likes: string[];
  dislikes: string[];
  image_prompt: string;
  image_url: string;
}

export interface AgentPersonality {
  key_traits: string;
  core_interests: string;
}

export interface AgentV2 {
  _id: string;
  id: string;
  name: string;
  image_url: string;
  personality: AgentPersonality;
  age: number;
  location: string;
  tag_line: string;
  audioUrl?: string | null;
  isExpert?: boolean;
}

export interface AgentsResponseV2 {
    data: { agents: AgentV2[]; }
}


export interface MessageRequest {
    conversation_id: string;
    user_id?: string;
    text?: string;
    agent_id: string;
    contestInstanceId?: string;
    gameType?: string;
    message_type?: string;   //voice;
    url?:  string; //S3 audio file Url
    duration?: any;
    ts?: number;
}

export interface KVAgentUpdates {
    last_reply: string;
}

export interface KVGlobalUpdates {
    last_interaction: number;
}

export interface KVUpdates {
    agent: KVAgentUpdates;
    global: KVGlobalUpdates;
}

export interface ReplyItem {
    message: string;
    type: string;
    image_url: string | null;
    audio_url: string | null;
    duration: number | null;
    metadata: any;
  }

export interface ReplyResponse {
    data: {
        ok: boolean;
        reply: string;
        /** @deprecated Prefer reply_items for mixed-type agent replies */
        replies?: string[];
        reply_items?: ReplyItem[];
        suggested_questions?: string[];
        kv_updates: KVUpdates;
        voice_mode: boolean;
        has_voice_mode_config: boolean;
        current_ts: number;
        voice_timer_start_time_with_buffer: number;
        available_balance: string
    }
}

interface Conversation {
    agent_name: string;
    agent_image_url: string;
    isExpert: boolean;
    tagging: string;
    conversation_id: string;
    user_id: string;
    agent_id: string;
    profile_id: string;
    created_ts: number;
    ctx_turns_since: number;
    last_interaction_ts: number;
    unread_count: number;

    last_message: {
        sender: "agent" | "user";
        content: string;
        ts: number;
    }
}

export interface ConversationsResponse {
    data: { conversations: Conversation[]; total_unread: number }
}

export interface Message {
    sender: "user" | "agent" | "system";
    content?: string;
    ts: number;
    status?: 'pending' | 'sent' | 'delivered' | 'seen' | 'failed';
    message_type?: string;
    url?: string;
    duration?: string;
    caption?: string 
}

export interface MessagesResponse {
    data: { 
        messages: Message[];
        voice_mode: boolean;
        voice_timer_start_time_with_buffer: number;
        current_ts: number;
        voice_mode_config_id: number;
        has_voice_mode_config: boolean
     }
}

export interface CreateConversationRequest {
    user_id: string,
    agent_id: string,
    profile_id: string
}

export interface CreateConversationResponse {
    ok: boolean,
    conversation_id: string
}