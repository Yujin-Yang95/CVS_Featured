export interface CalendarEvent {
  id: string;
  originalName: string;
  gameCode: string | null;
  tag: string | null;
  date: string; // YYYY-MM-DD
  isError: boolean;
}

export interface ProcessedCampaign {
  id: string;
  gameCode: string | null;
  tag: string | null;
  prodName: string;
  prodStart: string;
  previewTitle: string | null;
  previewStart: string | null;
  previewTemplate: string | null;
  status: 'MATCH' | 'MISMATCH_DATE' | 'MISSING_PREVIEW';
}

export const TAG_MAPPING: Record<string, string> = {
  'IAM': 'Spin deal',
  'SPIN DEAL': 'Spin deal',
  'SUPER BONUS': 'Super Bonus',
  'SUPER BONUS DEAL': 'Super Bonus',
  'SPB DEAL': 'Super Bonus',
  'SPB': 'Super Bonus',
  'INSTANT BONUS': 'Instant Bonus',
  'INSTANT BONUS DEAL': 'Instant Bonus',
  'INS DEAL': 'Instant Bonus',
  'INS': 'Instant Bonus',
  'SCRATCHER DEAL': 'Scratcher deal',
  'SCRATCHER': 'Scratcher deal',
  'BUY A BONUS': 'Buy A Bonus',
  'BAB': 'Buy A Bonus'
};