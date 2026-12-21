import type { ErrorData, ErrorResult, LanguageCode } from "./common";
import type { ImportType, ImportVocabulariesRequest } from "./vocabularies";
import type { CreateTopicRequest } from "./topics";
import type { UpdateProfileRequest } from "./users";
import type { UpdateTranslationRequest } from "./translations";
import type { UpdateTopicMemberRequest } from "./topics";

export type ActionResult<T = void> = T | ErrorResult<ErrorData> | Response;

export type TopicFormFields = Omit<CreateTopicRequest, "upload_image"> & {
  image_remove?: boolean;
  upload_image?: File | string | null;
};

export type ProfileFormFields = Omit<UpdateProfileRequest, "avatar"> & {
  avatar_remove?: boolean;
  avatar?: File | string | null;
};

export interface VocabularyDetailFormFields {
  word: string;
  descriptions: string | null;
  translations: Record<string, Record<string, UpdateTranslationRequest>>;
}

export interface TopicMemberFormFields {
  updating_member_data: Record<string, UpdateTopicMemberRequest>;
}

export interface VocabDeleteParams {
  _form_name?: string;
  _redirect_to_topic?: string;
}

export const formDataToStringRecord = (
  formData: FormData,
): Record<string, string> =>
  Object.fromEntries(
    Array.from(formData.entries()).map(([key, value]) => {
      if (typeof value !== "string") {
        throw new Error(`Unexpected file field: ${key}`);
      }
      return [key, value];
    }),
  );

export const parseImportVocabulariesRequest = (
  values: Record<string, string>,
): ImportVocabulariesRequest => {
  const { import_type, import_text, language_from, language_to } = values;
  const parsedImportType = parseImportType(import_type);
  const parsedLanguageFrom = parseLanguageCode(language_from);
  const parsedLanguageTo = parseLanguageCode(language_to);

  if (!parsedImportType) {
    throw new Response("Import type is invalid", { status: 400 });
  }
  if (!parsedLanguageFrom || !parsedLanguageTo) {
    throw new Response("Import language is invalid", { status: 400 });
  }
  if (import_text === undefined) {
    throw new Response("Import text is required", { status: 400 });
  }

  return {
    import_type: parsedImportType,
    import_text,
    language_from: parsedLanguageFrom,
    language_to: parsedLanguageTo,
  };
};

const parseImportType = (value: string | undefined): ImportType | undefined =>
  value === "text" || value === "csv" || value === "json" ? value : undefined;

const parseLanguageCode = (value: string | undefined): LanguageCode | undefined =>
  value === "en" || value === "vn" || value === "ja" ? value : undefined;

export const isVocabDeleteParams = (
  value: object,
): value is VocabDeleteParams =>
  "_form_name" in value || "_redirect_to_topic" in value;

export const getRouteId = (value: string | undefined): number | undefined => {
  if (!value || !/^\d+$/.test(value)) return undefined;
  const parsedValue = Number(value);
  return Number.isSafeInteger(parsedValue) ? parsedValue : undefined;
};

export const requireRouteId = (value: string | undefined, name: string): number => {
  const id = getRouteId(value);
  if (id === undefined) {
    throw new Response(`${name} is invalid`, { status: 404 });
  }
  return id;
};
