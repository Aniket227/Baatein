import { VoiceConfigResponse } from '../../../types/voiceModeTypes';
import { API_PATH } from '../../api-constants';
import APIService from '../../api-service';

export class GetVoiceModeConfig {
  async invoke(conversationId: string): Promise<VoiceConfigResponse> {
    const path = `${API_PATH.VOICE_MODE_CONFIG}${API_PATH.GET_VOICE_CONFIG}/${conversationId}`;

    const apiInstance = await APIService.getInstance();
    const result: VoiceConfigResponse = await apiInstance.get(path);
    return result;
  }
}
