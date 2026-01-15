
export interface LeadSummary {
  name: string;
  phone: string;
  email: string;
  location: string;
  age?: string;
  work?: string;
  complaints: string;
  goal: string;
  urgency: string;
  suggestedLocation?: 'Ommen' | 'Zwolle';
  miniSummary?: string;
  leadScore?: number;
  conversionProbability?: string;
  aiInsights?: string;
}

export interface CallScriptStructured {
  opening: string;
  exploration: string;
  empathy: string;
  cta: string;
}

export interface FollowUpMessages {
  day3: string;
  day7: string;
}

export interface LeadData {
  id: string;
  rawData: string;
  campaignType: 'no-more-pain' | 'get-leaner';
  summary: LeadSummary;
  callScriptStructured: CallScriptStructured;
  whatsAppMessage: string;
  noAnswerWhatsApp: string;
  unreachableEmail: string;
  doubtMessage: string;
  farAwayMessage: string;
  followUpMessages: FollowUpMessages;
  timestamp: number;
  status: 'new' | 'niet_opgenomen' | 'foutief_telefoonnummer' | 'later_terugbellen' | 'twijfel' | 'gepland' | 'klant' | 'geen_klant' | 'upsale';
  source?: 'manual' | 'meta';
  notes?: string;
  externalSyncStatus?: 'pending' | 'synced' | 'failed';
}

export interface MetaCredentials {
  accessToken: string;
  adAccountId: string;
  appId: string;
  pageId?: string;
}

export interface GeneratorState {
  isLoading: boolean;
  error: string | null;
  currentLead: LeadData | null;
  history: LeadData[];
  view: 'dashboard' | 'sales_pipeline' | 'crm' | 'settings';
}
