import { memo } from "react";
import _ from "lodash";
import { LANGUAGES } from "../../../constants";
import FieldErrors from "../../../components/FieldErrors";
import Dropdown from "../../../components/Dropdown";
import type { Topic } from "../../../types";
import type { Vocabulary } from "../../../types";
import { getErrorMessages } from "utils";

interface VocabDetailProps {
  vocabData?: Partial<Vocabulary>;
  topicData?: Topic | null;
  errors?: Record<string, unknown> | null;
}

const VocabDetail = memo(({
  vocabData = {},
  topicData = null,
  errors = null,
}: VocabDetailProps) => {
  const defaultLanguage =
    vocabData?.language || 
    topicData?.learning_language || "";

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
        {errors?.word && (
          <FieldErrors errors={getErrorMessages(errors.word)} />
        )}
        {errors?.translations && (
          <FieldErrors errors={getErrorMessages(errors.translations)} />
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
          {errors?.language && (
            <FieldErrors errors={getErrorMessages(errors.language)} />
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
          {errors?.topic && (
            <FieldErrors errors={getErrorMessages(errors.topic)} />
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
        {errors?.descriptions && (
          <FieldErrors errors={getErrorMessages(errors.descriptions)} />
        )}
      </div>
    </>
  )},
);

export default VocabDetail;
