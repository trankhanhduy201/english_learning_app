export type LanguageCode = "en" | "vn" | "ja";
export type TranslationType = "n" | "v" | "adj" | "adv" | "prep";

// Request types

export interface UpdateTranslationRequest {
  id?: number;
  translation: string;
  language: LanguageCode;
  type?: TranslationType | null;
  note?: string | null;
}

// Response data types

export interface TranslationData {
  id: number;
  translation: string;
  language: LanguageCode;
  type: TranslationType | null;
  note: string | null;
  created_by: number | null;
}
