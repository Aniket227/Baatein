export interface Experiment {
    enabled: boolean;
    experimentId: string;
    variant: 'CONTROL' | 'TREATMENT' | string;
    reason: string;
}

export interface ExperimentsMap {
    [key: string]: Experiment;
}

export interface ABExpConfigResponse {
    data: {
        configVersion: string;
        assignmentGeneration: number;
        evaluatedAtEpochMs: number;
        experiments: ExperimentsMap
    };
}

export interface Campaign {
    campaignId: number;
    splitId: number;
    isNegativeAudience: boolean;
  }
  
  export interface GamesTab {
    id: number;
    name: string;
    EntityName: string;
    displayName: string;
    newDisplayName: string;
    priority: number;
    level: number;
    campaigns: Campaign[];
    defaultCampaigns: Campaign[];
    status: 'ACTIVE' | 'INACTIVE';
    dateCreated: string; // ISO date string
    dateUpdated: string; // ISO date string
    dateDeleted: string | null;
  }

export interface TabsABExpConfigResponse {
    status: number;
    message: string;
    data: GamesTab[];
}