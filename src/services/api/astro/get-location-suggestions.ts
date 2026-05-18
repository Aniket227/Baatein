import { LocationSuggestionsResponse } from '../../../types/astroTypes';
import { API_PATH, BAATEIN_AI_MOHAN } from '../../api-constants';
import APIService from '../../api-service';

export class GetLocationSuggestions {
  async invoke(query: string): Promise<LocationSuggestionsResponse> {
    const path = `${BAATEIN_AI_MOHAN}${API_PATH.KUNDLIS}${API_PATH.LOCATION_AUTOCOMPLETE}?q=${query}`;

    const apiInstance = await APIService.getInstance();
    const result: LocationSuggestionsResponse = await apiInstance.get(path);
    return result;
  }
}
