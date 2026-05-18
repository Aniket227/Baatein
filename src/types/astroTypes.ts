export interface Astro {
  _id: string;
  id: string;
  name: string;
  age: number;
  audioUrl: string;
  current_charge: number;
  expert_category: string;
  first_line: string;
  location: string;
  tagging: string;
  languages: string[];
  image_url: string;
  avatar: Avatar;
  description: string;
  personality: Personality;
  sRank: number;
  isExpert: boolean;
  tag_line: string;
}

export interface Avatar {
  image_url: string;
}

export interface Personality {
  summary: string;
}

export interface Kundli {
  kundli_id: string;
  label: string;
  relation: string;
  gender?: Gender
  is_default: boolean;
  birth?: BirthDetails;
  notes?: string;
  created_at: string;
  updated_at: string;
  kundli_image: string
}

export interface BirthDetails {
  date: string;
  time: string;
  place: string;
  coordinates: Coordinates;
  timezone: string;
}

export interface Coordinates {
  lat: number;
  lon: number;
}

// ✅ Enums
export type Gender = 'M' | 'F' | 'O';

export interface LocationSuggestion {
  city: string;
  state: number;
  country: number;
}

export interface CreateKundliReq {
  user_id: string,
  label: string,
  relation: string,
  gender: Gender | null,
  birth: {
    date: string, // 25/12/1990
    time: string, // 14:30
    place: string
  },
  notes: string,
  is_default: boolean
}

export interface CreateKundliResponse {
  data: {
    kundli_id: string,
    label: string,
    ok: boolean
  },
  status: number
}

export interface UpdateKundliReq {
  label: string;
  gender: Gender | null;
  notes: string;
  birth: {
    date: string; // 25/12/1990
    time: string; // 14:30
    place: string;
  };
}

export interface UpdateKundliResponse {
  data: {
    ok: true;
    recalculated: true;
  };
  status: number;
}

export interface AstrologersResponse {
  data: { agents: Astro[]; }
}

export interface KundliResponse {
  data: { kundlis: Kundli[] };
}

export interface LocationSuggestionsResponse {
  data: {
    suggestions: LocationSuggestion[]
  }
}