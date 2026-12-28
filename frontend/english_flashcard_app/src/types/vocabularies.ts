import type { LanguageCode, QueryParams } from "./common";
import type { 
  Translation, 
  CreateTranslationRequest, 
  UpdateTranslationRequest 
} from "./translations";
import type { User } from "./users";

export interface Vocabulary {
  id: number;
  word: string;
  topic: number;
  audio: string | null;
  language: LanguageCode;
  translations: Translation[];
  descriptions: string | null;
  created_by: User | null;
}

export type ImportType = "text" | "csv" | "json";
export type TranslationInclude = "translations";

export interface GetVocabsRequest extends QueryParams {
  lang?: LanguageCode;
  with?: TranslationInclude;
  text_search?: string;
  created_by?: number;
}

export interface GetVocabRequest extends QueryParams {
  with?: TranslationInclude;
}

export type CreateVocabularyRequest =
  Pick<Vocabulary, "word">
  & Partial<Pick<Vocabulary, "descriptions">>
  & { translations: CreateTranslationRequest[] };

export type UpdateVocabularyRequest =
  Pick<Vocabulary, "word">
  & Partial<Pick<Vocabulary, "descriptions">>
  & { translations: UpdateTranslationRequest[] };

export interface ImportVocabulariesRequest {
  import_type: ImportType;
  import_text: string;
  language_from: LanguageCode;
  language_to: LanguageCode;
}

export type { UpdateTranslationRequest } from "./translations";
