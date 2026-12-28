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
import { isErrorResult, requireRouteId } from "../../utils";
import { validateCreateTopic } from "../../validations/createTopicValidation";
import { validateUpdateTopic } from "../../validations/updateTopicValidation";
import { validateTopicMemberUpdate } from "../../validations/topicMemberValidation";
import { validateRawData } from "../../validations/base";
import type {
  ActionResult,
  Topic,
  TopicInteractionResult,
  TopicMemberAction,
  UpdatedTopicMember,
  UpdateTopicMemberRequest,
  UpdateTopicRequest,
} from "../../types";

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
): Promise<ActionResult<UpdatedTopicMember[]>> => {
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
): Promise<ActionResult<Topic>> => {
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
): Promise<ActionResult<{ id: number } | Response>> => {
  try {
    const result = await store
      .dispatch(deleteTopicThunk({ topicId }))
      .unwrap();
    return redirectTo ? redirect(`/${redirectTo}`) : result;
  } catch (error: unknown) {
    if (isErrorResult(error)) return error;
    throw error;
  }
};

const memberInteractTopic = async (
  topicId: number,
  action: TopicMemberAction,
): Promise<ActionResult<TopicInteractionResult>> => {
  try {
    return await store
      .dispatch(memberInteractTopicThunk({ topicId, action }))
      .unwrap();
  } catch (error: unknown) {
    if (isErrorResult(error)) return error;
    throw error;
  }
};

export const createTopic = async (
  { request }: ActionFunctionArgs,
): Promise<ActionResult<Response>> => {
  const validatedData = await validateRawData(
    Object.fromEntries(await request.formData()), 
    validateCreateTopic
  );
  if (isErrorResult(validatedData)) return validatedData;

  try {
    const result = await store
      .dispatch(createTopicThunk({ data: validatedData }))
      .unwrap();
    return redirect(`/topic/${result.id}`);
  } catch (error: unknown) {
    if (isErrorResult(error)) return error;
    throw error;
  }
};

export const editTopic = async (
  { request, params }: ActionFunctionArgs,
): Promise<ActionResult<Topic | Pick<Topic, "id"> | TopicInteractionResult | Response>> => {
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

  const updateData = await validateRawData(
    Object.fromEntries(await request.formData()),
    validateUpdateTopic
  );
  if (isErrorResult(updateData)) return updateData;
  return updateTopic(topicId, updateData);
};

export const deleteTopics = async (): Promise<ActionResult<Response>> => {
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
): Promise<ActionResult<UpdatedTopicMember[]>> => {
  const topicId = requireRouteId(params.topicId, "Topic ID");
  const validatedData = await validateRawData(
    Object.fromEntries(await request.formData()),
    validateTopicMemberUpdate,
  );
  if (isErrorResult(validatedData)) return validatedData;

  const updateData = Object.values(
    validatedData.updating_member_data
  );
  return await updateTopicMembers(topicId, updateData);
};
