import type { QueryParams } from "../types/common";
import type {
  TranslationData,
  TranslationType,
} from "./transApi.types";

export type LanguageCode = "en" | "vn" | "ja";
export type ImportType = "text" | "csv" | "json";
export type TranslationInclude = "translations";

// Request types

export interface GetVocabsRequest extends QueryParams {
  lang?: LanguageCode;
  with?: TranslationInclude;
  text_search?: string;
  created_by?: number;
}

export interface GetVocabRequest extends QueryParams {
  with?: TranslationInclude;
}

export interface CreateVocabularyRequest {
  word: string;
  descriptions?: string | null;
  translations?: UpdateTranslationRequest[];
}

export interface UpdateVocabularyRequest {
  word?: string;
  descriptions?: string | null;
  translations?: UpdateTranslationRequest[];
}

export interface ImportVocabulariesRequest {
  import_type: ImportType;
  import_text: string;
  language_from: LanguageCode;
  language_to: LanguageCode;
}

export interface UpdateTranslationRequest {
  id?: number;
  translation: string;
  language: LanguageCode;
  type?: TranslationType | null;
  note?: string | null;
}

// Response data types

export interface VocabularyAuthor {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  full_name: string;
}

export interface VocabularyData {
  id: number;
  word: string;
  topic: number;
  audio: string | null;
  language: LanguageCode;
  translations: TranslationData[];
  descriptions: string | null;
  created_by: VocabularyAuthor | null;
}
