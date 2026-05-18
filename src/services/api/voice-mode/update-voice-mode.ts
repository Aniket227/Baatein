import { UpdateVoiceModeReq, UpdateVoiceModeRes } from '../../../types/voiceModeTypes';
import { API_PATH, BAATEIN_AI_MOHAN } from '../../api-constants';
import APIService from '../../api-service';

export class UpdateVoiceMode {
  async invoke(payload: UpdateVoiceModeReq): Promise<UpdateVoiceModeRes> {
    const path = `${BAATEIN_AI_MOHAN}${API_PATH.CONVERSATION}${API_PATH.UPDATE_VOICE_PREFERENCE}`;
    const apiInstance = await APIService.getInstance();
    const result: UpdateVoiceModeRes = await apiInstance.post(path, payload);
    return result;
  }
}
