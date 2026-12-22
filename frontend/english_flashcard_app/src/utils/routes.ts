import type { LanguageCode } from "../types/common";
import type { ImportType, ImportVocabulariesRequest } from "../types/vocabularies";
import type { VocabDeleteParams } from "../types/routes";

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
