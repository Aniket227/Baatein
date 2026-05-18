export interface VoiceConfigResponse {
    data: {
        config_id: number;
        heading: string;
        description: string;
        pricing: {
            first_time_offer_applicable: boolean,
            first_time_duration_minutes: number,
            current_rate_per_minute: number,
            standard_rate_per_minute: number
        },
        available_balance: number;
        currency: string;
        can_start_voice_mode: string
    }
    status: number
}

export interface UpdateVoiceModeReq {
    conversation_id: string;
    voice_mode: boolean;
    voice_mode_config_id: number
}

export interface UpdateVoiceModeRes {
    data: {
        voice_mode: boolean;
        available_balance: number;
        voice_timer_start_time_with_buffer: number;
        current_ts: number;
        rate_per_minute: number
    };
    status: number
}
