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
import {
  validateCreateTranslationTab,
  validateCreateVocab,
  validateRawData,
  validateUpdateVocab,
} from "../../validations";
import type {
  ActionResult,
  SuccessResult,
  CreateVocabularyRequest,
  CreateTranslationRequest,
  ImportVocabulariesRequest,
  UpdateTranslationRequest,
  UpdateVocabularyRequest,
  Vocabulary,
  VocabDeleteParams,
} from "../../types";
import {
  formDataToStringRecord,
  isErrorResult,
  parseImportVocabulariesRequest,
  requireRouteId,
} from "../../utils";

const getTrans = <T extends CreateTranslationRequest | UpdateTranslationRequest>
(translations: Record<string, Record<string, T>>): T[] =>
  Object.values(translations)
    .flatMap((translationsById) =>
      Object.values(translationsById),
    );

const createVocab = async (
  topicId: number,
  data: CreateVocabularyRequest,
): Promise<ActionResult<Response>> => {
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
): Promise<ActionResult<Response>> => {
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
): Promise<ActionResult<{ id: number } | Response>> => {
  try {
    const result = await store.dispatch(
      deleteVocabThunk({ topicId, vocabId, params }),
    ).unwrap();

    if (params._redirect_to_topic) {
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
): Promise<ActionResult<SuccessResult>> => {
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
): Promise<ActionResult<Vocabulary[]>> => {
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
): Promise<ActionResult<{ status: "success"; item: UpdateTranslationRequest }>> => {
  const validatedData = await validateRawData(
    Object.fromEntries(await request.formData()),
    validateCreateTranslationTab,
  );
  if (isErrorResult(validatedData)) return validatedData;

  return {
    status: "success",
    item: validatedData
  };
};

export const editVocab = async (
  { request, params }: ActionFunctionArgs,
): Promise<ActionResult<Pick<Vocabulary, "id"> | Response>> => {
  const topicId = requireRouteId(params.topicId, "Topic ID");
  
  if (params.action === "delete") {
    const vocabId = requireRouteId(params.vocabId, "Vocabulary ID");
    const rawData = Object.fromEntries(await request.formData());

    return deleteVocab(topicId, vocabId, {
      _form_name: rawData._form_name,
      _redirect_to_topic: rawData._redirect_to_topic === "1"
    });
  }

  if (params.vocabId === "new") {
    const validatedData = await validateRawData(
      qs.parse(formDataToStringRecord(await request.formData())), 
      validateCreateVocab
    );
    if (isErrorResult(validatedData)) return validatedData;

    return createVocab(topicId, {
      ...validatedData,
      translations: getTrans(validatedData.translations)
    });
  }

  const validatedData = await validateRawData(
      qs.parse(formDataToStringRecord(await request.formData())), 
      validateUpdateVocab
    );
  if (isErrorResult(validatedData)) return validatedData;

  const vocabId = requireRouteId(params.vocabId, "Vocabulary ID");
  return updateVocab(topicId, vocabId, {
    ...validatedData,
    translations: getTrans(validatedData.translations)
  });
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
