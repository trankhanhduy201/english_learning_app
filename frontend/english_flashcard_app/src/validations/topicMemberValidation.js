import * as yup from "yup";
import { TOPIC_MEMBER_STATUSES } from "../configs/appConfig";
import { validateWithSchema } from "./base";
import { parseJson } from "../utils/commons";

const MEMBER_STATUS_KEYS = Object.values(TOPIC_MEMBER_STATUSES).map(
  (item) => item.key
);

const topicMemberItemSchema = yup
  .object({
    id: yup
      .number()
      .typeError("Id is invalid.")
      .required("Id is required."),
    status: yup
      .string()
      .transform((value) => (value ?? "").toString().trim())
      .oneOf(MEMBER_STATUS_KEYS, "Member status is invalid.")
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

const normalizeTopicMemberData = (rawValue) => {
  return typeof rawValue === "string"
    ? parseJson(rawValue)
    : rawValue;
};

export const validateTopicMemberUpdate = async (data) => {
  const parsedData = normalizeTopicMemberData(data?.updating_member_data);

  if (
    !parsedData
    || typeof parsedData !== "object"
    || Array.isArray(parsedData)
  ) {
    const topicMemberUpdateSchema = yup
      .object({
        updating_member_data: yup
          .object()
          .required("Updating member data is required."),
      })
      .required();

    const invalidResult = await validateWithSchema(topicMemberUpdateSchema, {
      updating_member_data: parsedData,
    });

    if (invalidResult.errors) {
      return {
        ...invalidResult,
        errors: {
          updating_member_data: {},
        },
      };
    }

    return invalidResult;
  }

  const memberKeys = Object.keys(parsedData);
  const memberShape = memberKeys.reduce((shape, memberId) => {
    shape[memberId] = topicMemberItemSchema;
    return shape;
  }, {});

  const topicMemberUpdateSchema = yup
    .object({
      updating_member_data: yup
        .object()
        .required("Updating member data is required.")
        .test(
          "notEmpty",
          "Updating member data is invalid.",
          (value) => {
            if (!value || typeof value !== "object") return false;
            return Object.keys(value).length > 0;
          },
        )
        .shape(memberShape),
    })
    .required();

  const result = await validateWithSchema(topicMemberUpdateSchema, {
    updating_member_data: parsedData,
  });

  if (!result.errors) return result;

  const validationErrors = result.errors.updating_member_data ?? {};
  const memberErrors = Object.keys(parsedData).reduce((errorsByMemberId, memberId) => {
    const itemErrors = validationErrors[memberId];
    errorsByMemberId[memberId] = (
      itemErrors && typeof itemErrors === "object" ? itemErrors : {}
    );
    return errorsByMemberId;
  }, {});

  return {
    ...result,
    errors: {
      updating_member_data: memberErrors,
    },
  };
};