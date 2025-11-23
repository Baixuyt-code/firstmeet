export enum Tone {
  PROFESSIONAL = 'Professional',
  WITTY = 'Witty',
  URGENT = 'Urgent',
  CASUAL = 'Casual',
  INSPIRATIONAL = 'Inspirational'
}

export enum AspectRatio {
  SQUARE = '1:1',
  PORTRAIT_3_4 = '3:4',
  LANDSCAPE_4_3 = '4:3',
  PORTRAIT_9_16 = '9:16',
  LANDSCAPE_16_9 = '16:9',
  LANDSCAPE_2_3 = '2:3',
  LANDSCAPE_3_2 = '3:2',
  CINEMATIC_21_9 = '21:9'
}

export enum ImageSize {
  ONE_K = '1K',
  TWO_K = '2K',
  FOUR_K = '4K'
}

export interface SocialPostData {
  platform: 'LinkedIn' | 'Twitter' | 'Instagram';
  text: string;
  imagePrompt: string;
  suggestedAspectRatio: AspectRatio;
}

export interface GeneratedContent {
  linkedin: SocialPostData;
  twitter: SocialPostData;
  instagram: SocialPostData;
}

export interface GeneratedImageResult {
  imageUrl: string | null;
  loading: boolean;
  error?: string;
}

export interface GlobalSettings {
  imageSize: ImageSize;
  customAspectRatio?: AspectRatio; // If set, overrides platform defaults
}
