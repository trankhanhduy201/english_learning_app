import type { LanguageCode } from "./common";

export interface Translation {
  id: number;
  translation: string;
  language: LanguageCode;
  type: TranslationType | null;
  note: string | null;
  created_by: number | null;
}

export type TranslationType = "n" | "v" | "adj" | "adv" | "prep";

export type CreateTranslationRequest =
  Pick<Translation, "translation" | "language">
  & Partial<Pick<Translation, "type" | "note">>;

export type UpdateTranslationRequest =
  Pick<Translation, "translation" | "language">
  & Partial<Pick<Translation, "id" | "type" | "note">>;
