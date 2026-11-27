import { memo, Suspense, useEffect } from "react";
import {
  useLoaderData,
  Await,
  useParams,
  Outlet,
  Navigate,
} from "react-router-dom";
import { ErrorBoundary } from "react-error-boundary";
import TopicDetail from "../components/pages/topic/TopicDetail";
import ListVocab from "../components/pages/topic/ListVocab";
import LoadingOverlay from "../components/LoadingOverlay";
import { useDispatch, useSelector } from "react-redux";
import { clearTopic } from "../stores/slices/topicSlice";
import JoinButton from "../components/pages/topic/JoinButton";

const TopicHeader = memo(() => {
  const topic = useSelector((state) => state.topic ?? null);

  return (
    <>
      <div className="d-flex align-item-center">
        <h2>Topic info</h2>
        {topic?.current_member && 
          <JoinButton
            topicId={topic.id}
            topicMember={topic.current_member}
          />
        }
      </div>
      <hr />
    </>
  )
});

const Topic = memo(() => {
  const { topicId } = useParams();
  const isNew = () => isNaN(topicId);
  const loaderData = useLoaderData();
  const dispatch = useDispatch();

  // Clear topic state when unmounting
  useEffect(() => {
    if (isNaN(topicId)) dispatch(clearTopic());
    return () => dispatch(clearTopic());
  }, [dispatch, topicId]);

  const redirectToTopics = (topic) => {
    return !(topic && !topic?.current_member?.is_blocking);
  }

  return (
    <div className="row">
        <div className={`${isNew() ? "col-12" : "col-lg-12"} text-start mb-4`}>
          {!isNew() ? (
            <>
              <ErrorBoundary fallback={<Navigate to="/topics" />}>
                <Suspense
                  fallback={
                    <>
                      <TopicHeader />
                      <TopicDetail isNew={true} />
                      <LoadingOverlay />
                    </>
                  }
                >
                  <Await resolve={loaderData.topicData}>
                    {(topic) => (
                      <>
                        {!redirectToTopics(topic) ? (
                          <>
                            <TopicHeader />
                            <TopicDetail isNew={isNew()} />
                          </>
                        ) : (
                          <Navigate to="/topics" />
                        )}
                      </>
                    )}
                  </Await>
                </Suspense>
              </ErrorBoundary>
            </>
          ) : (
            <>
              <TopicHeader />
              <TopicDetail isNew={true} />
            </>
          )}
        </div>
        {!isNew() && (
          <div className="col-lg-12 text-start">
            <h2>Vocabularies</h2>
            <hr />
            <ErrorBoundary
              fallback={<p className="alert alert-danger">Can not get data</p>}
            >
              <Suspense fallback={<p className="text-center">Loading...</p>}>
                <Await resolve={loaderData.vocabsPromise}>
                  {(vocabData) => (
                    <>
                      <ListVocab vocabData={vocabData} topicId={topicId} />
                    </>
                  )}
                </Await>
              </Suspense>
            </ErrorBoundary>
            <Outlet />
          </div>
        )}
      </div>
  );
});

export default Topic;
