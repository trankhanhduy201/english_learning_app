import * as yup from "yup";
import type {
  TopicMemberFormFields,
  TopicMemberStatus,
  UpdateTopicMemberRequest,
} from "../types";
import { TOPIC_MEMBER_STATUSES } from "../constants";
import { parseJson } from "../utils";
import {
  validateWithSchema,
  withValidatedType,
  type ValidationResult,
} from "./base";

const MEMBER_STATUS_KEYS = Object.values(
  TOPIC_MEMBER_STATUSES as Record<string, { key: TopicMemberStatus }>,
).map((item) => item.key);

const topicMemberItemSchema = yup
  .object({
    id: yup
      .number()
      .typeError("Id is invalid.")
      .required("Id is required."),
    status: yup
      .mixed<TopicMemberStatus>()
      .oneOf(MEMBER_STATUS_KEYS as TopicMemberStatus[], "Member status is invalid.")
      .required("Member status is required."),
    is_remove: yup
      .boolean()
      .transform((_value, originalValue) => {
        if (typeof originalValue === "boolean") return originalValue;
        const raw = (originalValue ?? "").toString().toLowerCase();
        return raw === "true" || raw === "1";
      })
      .default(false),
  })
  .required();

const normalizeTopicMemberData = (rawValue: unknown): unknown =>
  typeof rawValue === "string" ? parseJson(rawValue) : rawValue;

export const validateTopicMemberUpdate = async (
  data: Partial<Record<keyof TopicMemberFormFields, unknown>>,
): Promise<ValidationResult<TopicMemberFormFields>> => {
  const parsedData = normalizeTopicMemberData(
    data.updating_member_data
  );
  if (
    !parsedData
    || typeof parsedData !== "object"
    || Array.isArray(parsedData)
  ) {
    const schema = yup
      .object({
        updating_member_data: yup
          .object()
          .required("Updating member data is required."),
      })
      .required();
    const result = await validateWithSchema(schema, {
      updating_member_data: parsedData,
    });
    if (result.errors) {
      return {
        validatedData: null,
        errors: { updating_member_data: {} },
      };
    }
    return withValidatedType<TopicMemberFormFields>(result);
  }

  const memberShape = Object.keys(parsedData)
    .reduce<Record<string, yup.AnySchema>>(
      (shape, memberId) => {
        shape[memberId] = topicMemberItemSchema;
        return shape;
      },
      {},
    );
  const schema = yup
    .object({
      updating_member_data: yup
        .object()
        .required("Updating member data is required.")
        .test(
          "notEmpty",
          "Updating member data is invalid.",
          (value) => Boolean(
            value && 
            typeof value === "object" && 
            Object.keys(value).length
          ),
        )
        .shape(memberShape),
    })
    .required();

  const result = await validateWithSchema(schema, {
    updating_member_data: parsedData
  });
  if (!result.validatedData) {
    const validationErrors = result.errors?.updating_member_data;
    const memberErrors =
      typeof validationErrors === "object" && validationErrors !== null
        ? validationErrors
        : {};
    return withValidatedType<TopicMemberFormFields>({
      validatedData: null,
      errors: {
        updating_member_data: Object.keys(parsedData)
          .reduce<Record<string, unknown>>(
            (errorsByMemberId, memberId) => {
              const itemErrors = memberErrors[memberId];
              errorsByMemberId[memberId] =
                typeof itemErrors === "object" && itemErrors !== null ? itemErrors : {};
              return errorsByMemberId;
            },
            {},
          )
      },
    });
  }

  return withValidatedType<TopicMemberFormFields>(result);
};
