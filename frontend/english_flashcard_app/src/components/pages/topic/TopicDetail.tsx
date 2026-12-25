import { memo } from "react";
import { useFetcher, Link } from "react-router-dom";
import DeleteConfirmButton from "../../DeleteConfirmButton";
import { LANGUAGES } from "../../../constants";
import { useSelector } from "react-redux";
import FieldErrors from "../../../components/FieldErrors";
import Dropdown from "../../../components/Dropdown";
import UploadImageInput from "../../UploadImageInput";
import RadioButtons from "../../RadioButtons";
import { TOPIC_STATUS } from "../../../constants";
import TopicMembers from "./TopicMembers";
import type { RootState } from "../../../stores/store";
import type { editTopic } from "../../../routes/actions/topicAction";
import type { RouteData, Topic } from "../../../types";
import type { DeleteConfirmFetcherData } from "../../DeleteConfirmButton";
import { getErrorFields, getErrorMessages } from "../../../utils";

interface TopicDetailProps {
  isNew?: boolean;
}

const TopicDetail = memo(({ isNew = false }: TopicDetailProps) => {
  const editTopicFetcher =
    useFetcher<RouteData<ReturnType<typeof editTopic>>>();
  const delTopicFetcher = useFetcher<DeleteConfirmFetcherData>();
  const topic: Topic | null = useSelector(
    (state: RootState) => state.topicDetail?.topic ?? null,
  );

  const topicErrors = getErrorFields(editTopicFetcher.data);

  const isSubmitting =
    editTopicFetcher.state === "submitting" ||
    delTopicFetcher.state === "submitting";

  return (
    <>
      <editTopicFetcher.Form
        action={isNew ? "/topics/new" : `/topic/${topic?.id}`}
        method={isNew ? "post" : "put"}
        encType="multipart/form-data"
      >
        <input type="hidden" name="_not_revalidate" defaultValue={"1"} />
        <fieldset disabled={isSubmitting} aria-busy={isSubmitting}>
          <div className="row">
            <div className="mb-3 col-md-12">
              <label htmlFor="name" className="form-label">
                Image
              </label>
              <UploadImageInput
                name="upload_image"
                imageUrl={topic?.image_info?.url}
                placeholderUrl={undefined}
                shape="circle"
              />
              {topicErrors?.upload_image && (
                <FieldErrors
                  errors={getErrorMessages(topicErrors.upload_image)}
                />
              )}
            </div>
          </div>
          <div className="row">
            <div className="mb-3 col-lg-6">
              <label htmlFor="name" className="form-label">
                Topic name <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                name="name"
                defaultValue={topic?.name}
                placeholder="Name..."
              />
              {topicErrors?.name && (
                <FieldErrors errors={getErrorMessages(topicErrors.name)} />
              )}
            </div>
            <div className="mb-3 col-lg-6">
              <label htmlFor="learning_language" className="form-label">
                Which language are you learning? <span className="text-danger">*</span>
              </label>
              {!isNew && (
                <input
                  type="hidden"
                  name="learning_language"
                  defaultValue={topic?.learning_language}
                />
              )}
              <Dropdown
                name={isNew ? "learning_language" : undefined}
                defaultValue={topic?.learning_language}
                options={Object.values(LANGUAGES)}
                disabled={!isNew}
              />
              {topicErrors?.learning_language && (
                <FieldErrors
                  errors={getErrorMessages(topicErrors.learning_language)}
                />
              )}
            </div>
          </div>
          <div className="row">
            <div className="mb-3">
              <label htmlFor="descriptions" className="form-label">
                Descriptions
              </label>
              <textarea
                rows={5}
                className="form-control"
                name="descriptions"
                defaultValue={topic?.descriptions}
                placeholder="Description..."
              ></textarea>
              {topicErrors?.descriptions && (
                <FieldErrors
                  errors={getErrorMessages(topicErrors.descriptions)}
                />
              )}
            </div>
          </div>
          <div className="row">
            <div className="mb-3">
              <label htmlFor="status" className="form-label">
                Status <span className="text-danger">*</span>
              </label>
              <div className="d-block">
                <RadioButtons
                  name="status"
                  options={Object.values(TOPIC_STATUS)}
                  selectedOption={topic?.status ?? TOPIC_STATUS.PRIVATE.key}
                />
              </div>
              {topicErrors?.status && (
                <FieldErrors
                  errors={getErrorMessages(topicErrors.status)}
                />
              )}
            </div>
          </div>
        </fieldset>
        <div className="d-flex justify-content-end mt-2">
          <Link to="/topics" className={`btn btn-secondary me-2 ${isNew ? "w-sm-50" : ""}`}>
            <i className="bi bi-arrow-left"></i>
            <span className={`btn-text ${!isNew ? "--d-sm-none" : ""}`}> List topic</span>
          </Link>
          {!isNew && (
            <Link to={`/topic/${topic?.id }/learn`} className="btn btn-success me-2">
              <i className="bi bi-clipboard-pulse text-white"></i>
              <span className="btn-text --d-sm-none"> Learn</span>
            </Link>
          )}
          <button
            type="submit"
            className={`btn btn-primary ${!isNew ? "me-2" : "w-sm-50"}`}
            disabled={isSubmitting}
          >
            <i className="bi bi-pencil-square text-white"></i>{" "}
            <span className={`btn-text ${!isNew ? "--d-sm-none" : ""}`}>
              {editTopicFetcher.state === "submitting" ? "Saving..." : "Save"}
            </span>
          </button>
          {!isNew && (
            <DeleteConfirmButton
              action={`/topic/${topic?.id }/delete?redirectTo=topics`}
              formName="deleting_topic"
              btnClass="btn-danger"
              color="white"
              label="Delete"
              fetcher={delTopicFetcher}
              disabled={editTopicFetcher.state === "submitting"}
            />
          )}
        </div>
      </editTopicFetcher.Form>

      {!isNew && (
        <>
          <h2>Members</h2>
          <hr />
          <div className="row">
            <div className="mb-3">
              <TopicMembers />
            </div>
          </div>
        </>
      )}
    </>
  );
});

export default TopicDetail;
