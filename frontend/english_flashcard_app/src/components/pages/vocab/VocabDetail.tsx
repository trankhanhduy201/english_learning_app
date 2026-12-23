import { memo } from "react";
import _ from "lodash";
import { LANGUAGES } from "../../../constants";
import FieldErrors from "../../../components/FieldErrors";
import Dropdown from "../../../components/Dropdown";
import type { Topic } from "../../../types";
import type { Vocabulary } from "../../../types";

interface VocabDetailProps {
  vocabData?: Partial<Vocabulary>;
  topicData?: Topic | null;
  topicId?: string;
  errors?: Record<string, unknown>;
}

const getErrorNode = (
  errors: Record<string, unknown>,
  key: string,
): React.ReactNode => {
  const error = errors[key];
  if (
    typeof error === "string"
    || Array.isArray(error)
  ) {
    return error as React.ReactNode;
  }
  return null;
};

const VocabDetail = memo(
  ({
    vocabData = {},
    topicData = null,
    topicId = "",
    errors = {},
  }: VocabDetailProps) => {
    const defaultLanguage =
      vocabData?.language || topicData?.learning_language || "";

    return (
      <>
        <div className="mb-3">
          <label htmlFor="word" className="form-label">
            Name
          </label>
          <input
            type="text"
            className="form-control"
            name="word"
            defaultValue={vocabData?.word}
            placeholder="Word..."
          />
          {getErrorNode(errors, "word") && (
            <FieldErrors errors={getErrorNode(errors, "word")} />
          )}
          {getErrorNode(errors, "translations") && (
            <FieldErrors errors={getErrorNode(errors, "translations")} />
          )}
        </div>
        <div className="row">
          <div className="mb-3 col-lg-6">
            <label htmlFor="language" className="form-label">
              Language
            </label>
            <Dropdown
              name="language"
              defaultValue={defaultLanguage}
              options={Object.values(LANGUAGES)}
              disabled={true}
            />
            {getErrorNode(errors, "language") && (
              <FieldErrors errors={getErrorNode(errors, "language")} />
            )}
          </div>
          <div className="mb-3 col-lg-6">
            <label htmlFor="topic" className="form-label">
              Topic
            </label>
            <Dropdown
              name="topic"
              defaultValue={defaultLanguage}
              options={[
                {
                  key: topicData?.id,
                  text: topicData?.name,
                },
              ]}
              disabled={1}
            />
            {getErrorNode(errors, "topic") && (
              <FieldErrors errors={getErrorNode(errors, "topic")} />
            )}
          </div>
        </div>
        <div className="mb-3">
          <label htmlFor="descriptions" className="form-label">
            Descriptions
          </label>
          <textarea
            rows={5}
            className="form-control"
            name="descriptions"
            defaultValue={vocabData?.descriptions}
            placeholder="Description..."
          ></textarea>
          {getErrorNode(errors, "descriptions") && (
            <FieldErrors errors={getErrorNode(errors, "descriptions")} />
          )}
        </div>
      </>
    );
  },
);

export default VocabDetail;
