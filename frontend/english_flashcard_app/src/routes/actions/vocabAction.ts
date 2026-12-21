import { redirect } from "react-router-dom";
import type { ActionFunctionArgs } from "react-router-dom";
import qs from "qs";
import store from "../../stores/store";
import {
  createVocabThunk,
  deleteAllVocabThunk,
  deleteVocabThunk,
  importVocabThunk,
  updateVocabThunk,
} from "../../stores/actions/vocabAction";
import { validateVocabDetail } from "../../validations/vocabValidation";
import { validateCreateTranslationTab } from "../../validations/createTranslationTabValidation";
import type {
  CreateVocabularyRequest,
  ErrorData,
  ErrorResult,
  ImportVocabulariesRequest,
  SuccessResult,
  UpdateTranslationRequest,
  UpdateVocabularyRequest,
  Vocabulary,
} from "../../types";
import type {
  ActionResult,
  VocabDeleteParams,
  VocabularyDetailFormFields,
} from "../../types/routes";
import {
  formDataToStringRecord,
  isVocabDeleteParams,
  parseImportVocabulariesRequest,
  requireRouteId,
} from "../../types/routes";
import { isErrorResult } from "../../utils/commons";

type ValidatedVocabularyPayload =
  VocabularyDetailFormFields
  | VocabDeleteParams
  | ErrorResult<ErrorData>;

const getTrans = (
  data: VocabularyDetailFormFields,
): UpdateTranslationRequest[] =>
  Object.values(data.translations).flatMap((translationsById) =>
    Object.values(translationsById),
  );

const getValidatedVocabPayload = async (
  request: Request,
): Promise<ValidatedVocabularyPayload> => {
  const rawData = qs.parse(formDataToStringRecord(await request.formData()));

  if (
    rawData._form_name === "deleting_vocab"
    || rawData._form_name === "deleting_vocab_from_list"
  ) {
    return {
      _form_name: rawData._form_name,
      _redirect_to_topic:
        typeof rawData._redirect_to_topic === "string"
          ? rawData._redirect_to_topic
          : undefined,
    };
  }

  const validation = await validateVocabDetail(rawData);
  if (validation.errors) {
    return { status: "error", errors: validation.errors };
  }
  if (!validation.validatedData) {
    throw new Error("Vocabulary validation returned no data");
  }
  return validation.validatedData;
};

const createVocab = async (
  topicId: number,
  data: CreateVocabularyRequest,
): Promise<Response | ErrorResult<ErrorData>> => {
  try {
    await store
      .dispatch(createVocabThunk({ topicId, data }))
      .unwrap();
    return redirect(`/topic/${topicId}`);
  } catch (error: unknown) {
    if (isErrorResult(error)) return error;
    throw error;
  }
};

const updateVocab = async (
  topicId: number,
  vocabId: number,
  data: UpdateVocabularyRequest,
): Promise<Response | ErrorResult<ErrorData>> => {
  try {
    await store
      .dispatch(updateVocabThunk({ topicId, vocabId, data }))
      .unwrap();
    return redirect(`/topic/${topicId}`);
  } catch (error: unknown) {
    if (isErrorResult(error)) return error;
    throw error;
  }
};

const deleteVocab = async (
  topicId: number,
  vocabId: number,
  params: VocabDeleteParams = {},
): Promise<{ id: number } | Response | ErrorResult<ErrorData>> => {
  try {
    const result = await store.dispatch(
      deleteVocabThunk({ topicId, vocabId, params }),
    ).unwrap();
    if (params._redirect_to_topic === "1") {
      return redirect(`/topic/${topicId}`);
    }
    return result;
  } catch (error: unknown) {
    if (isErrorResult(error)) return error;
    throw error;
  }
};

const doDeleteAllVocabs = async (
  topicId: number,
): Promise<SuccessResult | ErrorResult<ErrorData>> => {
  try {
    await store
      .dispatch(deleteAllVocabThunk({ topicId }))
      .unwrap();
    return { status: "success" as const };
  } catch (error: unknown) {
    if (isErrorResult(error)) return error;
    throw error;
  }
};

const doImportVocab = async (
  topicId: number,
  data: ImportVocabulariesRequest,
): Promise<Vocabulary[] | ErrorResult<ErrorData>> => {
  try {
    return await store
      .dispatch(importVocabThunk({ topicId, data }))
      .unwrap();
  } catch (error: unknown) {
    if (isErrorResult(error)) return error;
    throw error;
  }
};

export const createTranslationTab = async (
  { request }: ActionFunctionArgs,
): Promise<
  ActionResult<{ status: "success"; item: UpdateTranslationRequest }>
> => {
  const rawData = Object.fromEntries(await request.formData());
  const validation = await validateCreateTranslationTab(rawData);

  if (validation.errors) {
    return { status: "error", errors: validation.errors };
  }
  if (!validation.validatedData) {
    throw new Error("Translation validation returned no data");
  }

  return {
    status: "success",
    item: validation.validatedData,
  };
};

export const editVocab = async (
  { request, params }: ActionFunctionArgs,
): Promise<
  ActionResult<Pick<Vocabulary, "id">>
> => {
  const topicId = requireRouteId(params.topicId, "Topic ID");
  const validatedData = await getValidatedVocabPayload(request);
  if (isErrorResult(validatedData)) return validatedData;

  if (params.vocabId === "new") {
    if (isVocabDeleteParams(validatedData)) {
      throw new Error("Vocabulary create form data is invalid");
    }
    const data: CreateVocabularyRequest & { topic: number } = {
      word: validatedData.word,
      descriptions: validatedData.descriptions,
      translations: getTrans(validatedData),
      topic: topicId,
    };
    return createVocab(topicId, data);
  }

  const vocabId = requireRouteId(params.vocabId, "Vocabulary ID");
  if (params.action === "delete") {
    return deleteVocab(
      topicId,
      vocabId,
      isVocabDeleteParams(validatedData) ? validatedData : {},
    );
  }
  if (isVocabDeleteParams(validatedData)) {
    throw new Error("Vocabulary update form data is invalid");
  }

  const data: UpdateVocabularyRequest & { id: number } = {
    word: validatedData.word,
    descriptions: validatedData.descriptions,
    translations: getTrans(validatedData),
    id: vocabId,
  };
  return updateVocab(topicId, vocabId, data);
};

export const importVocabs = async (
  { request, params }: ActionFunctionArgs,
): Promise<ActionResult<Vocabulary[]>> => {
  const topicId = requireRouteId(params.topicId, "Topic ID");
  const formValues = formDataToStringRecord(await request.formData());
  const importData = parseImportVocabulariesRequest(formValues);
  return doImportVocab(topicId, importData);
};

export const deleteVocabs = async (
  { params }: ActionFunctionArgs,
): Promise<ActionResult<SuccessResult>> => {
  return doDeleteAllVocabs(requireRouteId(params.topicId, "Topic ID"));
};
