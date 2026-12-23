import { memo, Suspense, useRef } from "react";
import {
  Await,
  Link,
  Navigate,
  useFetcher,
  useLoaderData,
  useParams,
} from "react-router-dom";
import TranslationTabs from "../components/pages/vocab/TranslationTabs";
import LoadingOverlay from "../components/LoadingOverlay";
import VocabDetail from "../components/pages/vocab/VocabDetail";
import VocabErrors from "../components/pages/vocab/VocabErrors";
import { useSelector } from "react-redux";
import { ErrorBoundary } from "react-error-boundary";
import type { RootState } from "../stores/store";
import type { editVocab } from "../routes/actions/vocabAction";
import type { getVocab } from "../routes/loaders/vocabLoader";
import type { RouteData } from "../types";
import { getErrorFields, isErrorResult, isRecord } from "../utils";

const Vocab = memo(() => {
  const vocabFetcher = useFetcher<RouteData<ReturnType<typeof editVocab>>>();
  const delVocabFetcher = useFetcher<RouteData<ReturnType<typeof editVocab>>>();
  const { topicId, vocabId } = useParams();
  const { vocabPromise } =
    useLoaderData<RouteData<ReturnType<typeof getVocab>>>();
  const isNew = () => vocabId === "new";
  const topicData = useSelector(
    (state: RootState) => state.topicDetail?.topic ?? null,
  );
  const formRef = useRef<HTMLFormElement>(null);

  const handleDelVocab = () => {
    const formData = new FormData();
    formData.append("_form_name", "deleting_vocab");
    formData.append("_redirect_to_topic", "1");
    delVocabFetcher.submit(formData, {
      action: `/topic/${topicId}/vocab/${vocabId}/delete`,
      method: "delete",
    });
  };

  const isSubmitting = 
    vocabFetcher.state === "submitting" ||
    delVocabFetcher.state === "submitting";

  const vocabErrors = getErrorFields(vocabFetcher.data);
  const translationErrors = vocabErrors?.translations;
  const nestedTranslationErrors = isRecord(translationErrors)
    ? translationErrors
    : {};
  const submitError = isErrorResult(vocabFetcher.data);
  const deleteError = isErrorResult(delVocabFetcher.data);
  const commonErrors = [submitError, deleteError].filter(Boolean);

  return (
    <ErrorBoundary fallback={<Navigate to={`/topic/${topicId}`} />}>
      {commonErrors.length > 0 && 
        <VocabErrors errors={['There was something wrong']} />
      }
      <vocabFetcher.Form
        ref={formRef}
        action={`/topic/${topicId}/vocab/${vocabId}`}
        method={isNew() ? "POST" : "PUT"}
      >
        <input type="hidden" name="_not_revalidate" defaultValue="1" />
        <input
          type="hidden"
          name="_form_name"
          value={`${isNew() ? "creating" : "updating"}_vocab`}
        />
        <fieldset disabled={isSubmitting} aria-busy={isSubmitting}>
          <div className="row">
            <div className="col-lg-6 text-start mb-4">
              <h1 className="text-start">Vocab info</h1>
              <Suspense
                fallback={
                  <>
                    <VocabDetail />
                    <LoadingOverlay />
                  </>
                }
              >
                <Await resolve={vocabPromise}>
                  {(vocabData) => (
                    <VocabDetail
                      vocabData={vocabData}
                      topicData={topicData}
                      topicId={topicId}
                      errors={vocabErrors}
                    />
                  )}
                </Await>
              </Suspense>
            </div>
            <div className="col-lg-6 text-start">
              <h1 className="text-start">Translations</h1>
              <div className="container mt-4">
                <Suspense fallback={<p className="text-center">Loadding...</p>}>
                  <Await resolve={vocabPromise}>
                    {(data) => (
                      <TranslationTabs 
                        data={data?.translations ?? []}
                        errors={nestedTranslationErrors}
                        vocabFormRef={formRef}
                      />
                    )}
                  </Await>
                </Suspense>
              </div>
            </div>
          </div>
        </fieldset>

        <div className="d-sm-flex justify-content-start">
          <div className="d-flex justify-content-start">
            <Link to={`/topic/${topicId}`} className="btn btn-secondary me-2 w-sm-50">
              <i className="bi bi-arrow-left"></i> Topic info
            </Link>
            <button
              type="submit"
              className={`btn btn-primary ${!isNew() ? 'me-sm-2' : ''} w-sm-50`}
              disabled={isSubmitting}
            >
              <i className="bi bi-pencil-square text-white"></i>{" "}
              {vocabFetcher.state === "submitting" ? "Saving..." : "Save"}
            </button>
          </div>
          {!isNew() && (
            <button
              type="button"
              className="btn btn-danger w-sm-100 mt-sm-0 mt-2"
              disabled={isSubmitting}
              onClick={handleDelVocab}
            >
              <i className="bi bi-trash text-white"></i>{" "}
              {delVocabFetcher.state === "submitting"
                ? "Deleting..."
                : "Delete"}
            </button>
          )}
        </div>
      </vocabFetcher.Form>
    </ErrorBoundary>
  );
});

export default Vocab;
