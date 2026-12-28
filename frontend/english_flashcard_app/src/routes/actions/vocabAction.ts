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
  ActionResult,
  SuccessResult,
  CreateVocabularyRequest,
  ImportVocabulariesRequest,
  UpdateTranslationRequest,
  UpdateVocabularyRequest,
  Vocabulary,
  VocabDeleteParams,
  VocabularyDetailFormFields,
} from "../../types";
import {
  formDataToStringRecord,
  isErrorResult,
  parseImportVocabulariesRequest,
  requireRouteId,
} from "../../utils";

const getTrans = (
  data: VocabularyDetailFormFields,
): UpdateTranslationRequest[] =>
  Object.values(data.translations)
    .flatMap((translationsById) =>
      Object.values(translationsById),
    );

const getValidatedVocabPayload = async (
  request: Request,
): Promise<ActionResult<VocabularyDetailFormFields>> => {
  const rawData = qs.parse(
    formDataToStringRecord(await request.formData())
  );

  const { validatedData, errors } = await validateVocabDetail(rawData);
  if (errors) {
    return { 
      status: "error", 
      errors 
    };
  }
  if (!validatedData) {
    throw new Error("Vocabulary validation returned no data");
  }
  return validatedData;
};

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
): Promise<
  ActionResult<{ status: "success"; item: UpdateTranslationRequest }>
> => {
  const rawData = Object.fromEntries(await request.formData());
  const { validatedData, errors } = await validateCreateTranslationTab(rawData);

  if (errors) {
    return { 
      status: "error", 
      errors 
    };
  }
  if (!validatedData) {
    throw new Error("Translation validation returned no data");
  }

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

  const validatedData = await getValidatedVocabPayload(request);
  if (isErrorResult(validatedData)) return validatedData;

  if (params.vocabId === "new") {
    const data: CreateVocabularyRequest = {
      word: validatedData.word,
      descriptions: validatedData.descriptions,
      translations: getTrans(validatedData)
    };
    return createVocab(topicId, data);
  }

  const vocabId = requireRouteId(params.vocabId, "Vocabulary ID");
  const data: UpdateVocabularyRequest = {
    word: validatedData.word,
    descriptions: validatedData.descriptions,
    translations: getTrans(validatedData)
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
