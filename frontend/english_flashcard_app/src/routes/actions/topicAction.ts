import { redirect } from "react-router-dom";
import type { ActionFunctionArgs } from "react-router-dom";
import store from "../../stores/store";
import {
  createTopicThunk,
  deleteTopicThunk,
  deleteTopicsThunk,
  memberInteractTopicThunk,
  updateTopicMembersThunk,
  updateTopicThunk,
} from "../../stores/actions/topicAction";
import { blobToBase64 } from "../../utils/images";
import { requireRouteId } from "../../utils/routes";
import { validateTopicDetail } from "../../validations/topicValidation";
import { validateTopicMemberUpdate } from "../../validations/topicMemberValidation";
import type {
  CreateTopicRequest,
  ErrorData,
  ErrorResult,
  SuccessResult,
  Topic,
  TopicInteractionResult,
  TopicMember,
  UpdateTopicMemberRequest,
  UpdateTopicRequest,
} from "../../types";
import type { ActionResult } from "../../types/routes";
import { isErrorResult } from "../../utils/commons";

const getMemberUpdateErrorData = (
  rawErrors: unknown,
  memberData: UpdateTopicMemberRequest[],
): Record<string, unknown> => {
  const sourceErrors = Array.isArray(rawErrors) ? rawErrors : [];

  return memberData.reduce<Record<string, unknown>>(
    (errorsByMemberId, member, index) => {
      const itemErrors: unknown = sourceErrors[index];
      if (
        typeof itemErrors === "object"
        && itemErrors !== null
        && Object.keys(itemErrors).length > 0
      ) {
        errorsByMemberId[String(member.id)] = itemErrors;
      }
      return errorsByMemberId;
    },
    {},
  );
};

const updateTopicMembers = async (
  topicId: number,
  data: UpdateTopicMemberRequest[],
): Promise<TopicMember[] | ErrorResult<ErrorData>> => {
  try {
    return await store
      .dispatch(updateTopicMembersThunk({ topicId, data }))
      .unwrap();
  } catch (ex: unknown) {
    if (isErrorResult(ex)) {
      return {
        status: "error",
        errors: {
          updating_member_data: 
            getMemberUpdateErrorData(
              ex.errors,
              data,
            ),
        },
      };
    }
    throw ex;
  }
};

const updateTopic = async (
  topicId: number,
  data: UpdateTopicRequest,
): Promise<Topic | ErrorResult<ErrorData>> => {
  try {
    return await store
      .dispatch(updateTopicThunk({ topicId, data }))
      .unwrap();
  } catch (error: unknown) {
    if (isErrorResult(error)) return error;
    throw error;
  }
};

const deleteTopic = async (
  topicId: number,
  redirectTo: string | null = null,
): Promise<{ id: number } | Response | ErrorResult<ErrorData>> => {
  try {
    const result = await store.dispatch(deleteTopicThunk({ topicId })).unwrap();
    return redirectTo ? redirect(`/${redirectTo}`) : result;
  } catch (error: unknown) {
    if (isErrorResult(error)) return error;
    throw error;
  }
};

const memberInteractTopic = async (
  topicId: number,
  action: "join" | "leave",
): Promise<TopicInteractionResult | ErrorResult<ErrorData>> => {
  try {
    return await store
      .dispatch(memberInteractTopicThunk({ topicId, action }))
      .unwrap();
  } catch (error: unknown) {
    if (isErrorResult(error)) return error;
    throw error;
  }
};

const getValidatedTopicPayload = async (
  request: Request,
): Promise<CreateTopicRequest | ErrorResult<ErrorData>> => {
  const formData = await request.formData();
  const rawData = Object.fromEntries(formData);
  const validation = await validateTopicDetail(rawData);

  if (validation.errors) {
    return { status: "error", errors: validation.errors };
  }
  if (!validation.validatedData) {
    throw new Error("Topic validation returned no data");
  }

  const { 
    image_remove: removeImage, 
    upload_image: uploadImage 
  } = validation.validatedData;

  let encodedImage: string | null | undefined;
  if (removeImage) {
    encodedImage = null;
  } else if (uploadImage instanceof File) {
    const result = await blobToBase64(uploadImage);
    if (typeof result !== "string") {
      throw new Error("Topic image could not be encoded");
    }
    encodedImage = result;
  } else if (typeof uploadImage === "string" || uploadImage === null) {
    encodedImage = uploadImage;
  }

  const payload: CreateTopicRequest = {
    name: validation.validatedData.name,
    learning_language: validation.validatedData.learning_language,
    status: validation.validatedData.status,
    descriptions: validation.validatedData.descriptions,
    ...(
      encodedImage !== undefined 
        ? { upload_image: encodedImage } 
        : {}
    ),
  };
  return payload;
};

export const createTopic = async (
  { request }: ActionFunctionArgs,
): Promise<ActionResult> => {
  const data = await getValidatedTopicPayload(request);
  if (isErrorResult(data)) return data;

  try {
    const result = await store
      .dispatch(createTopicThunk({ data }))
      .unwrap();
    return redirect(`/topic/${result.id}`);
  } catch (error: unknown) {
    if (isErrorResult(error)) return error;
    throw error;
  }
};

export const editTopic = async (
  { request, params }: ActionFunctionArgs,
): Promise<
  ActionResult<
    Topic | Pick<Topic, "id"> | TopicInteractionResult
  >
> => {
  const topicId = requireRouteId(params.topicId, "Topic ID");

  if (params.action === "delete") {
    const url = new URL(request.url);
    return deleteTopic(topicId, url.searchParams.get("redirectTo"));
  }

  if (params.action === "join" || params.action === "leave") {
    return memberInteractTopic(
      topicId,
      params.action,
    );
  }

  const updateData = await getValidatedTopicPayload(request);
  if (isErrorResult(updateData)) return updateData;
  return updateTopic(topicId, updateData);
};

export const deleteTopics = async (): Promise<ActionResult<SuccessResult>> => {
  try {
    await store.dispatch(deleteTopicsThunk()).unwrap();
    return redirect("/topics");
  } catch (error: unknown) {
    if (isErrorResult(error)) return error;
    throw error;
  }
};

export const updateMembers = async (
  { request, params }: ActionFunctionArgs,
): Promise<ActionResult<TopicMember[]>> => {
  const topicId = requireRouteId(params.topicId, "Topic ID");
  const formData = await request.formData();
  const rawData = Object.fromEntries(formData);
  const { validatedData, errors } = await validateTopicMemberUpdate(rawData);

  if (errors) {
    return { 
      status: "error", 
      errors 
    };
  }

  if (!validatedData) {
    throw new Error("Topic member validation returned no data");
  }

  const updateData = Object.values(
    validatedData.updating_member_data
  );
  return await updateTopicMembers(topicId, updateData);
};
