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
import { clearTopicDetail } from "../stores/slices/topicSlice";
import JoinButton from "../components/pages/topic/JoinButton";
import type { RootState } from "../stores/store";
import type { getTopic } from "../routes/loaders/topicLoader";
import type { RouteData, Topic } from "../types";

const TopicHeader = memo(() => {
  const topic: Topic | null = useSelector(
    (state: RootState) => state.topicDetail?.topic ?? null
  );

  return (
    <>
      <div className="d-flex align-item-center">
        <h2>Topic info</h2>
        {topic?.current_member && 
          <JoinButton
            topicId={topic?.id}
            topicMember={topic?.current_member}
          />
        }
      </div>
      <hr />
    </>
  )
});

const Topic = memo(() => {
  const { topicId } = useParams();
  const loaderData = useLoaderData<RouteData<ReturnType<typeof getTopic>>>();
  const dispatch = useDispatch();

  const isNew = (): boolean =>
    topicId === undefined || 
    topicId === "new" || 
    Number.isNaN(Number(topicId));

  // Clear topic state when unmounting
  useEffect(() => {
    if (isNew()) dispatch(clearTopicDetail());
    return () => dispatch(clearTopicDetail());
  }, [dispatch, topicId]);

  const redirectToTopics = (topic: Topic) => {
    return !(topic && !topic.current_member.is_blocking);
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
                    {(topic: Topic) => (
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
            <ErrorBoundary fallback={
              <p className="alert alert-danger">Can not get data</p>
            }>
              <Suspense fallback={
                <p className="text-center">Loading...</p>
              }>
                <ListVocab />
              </Suspense>
            </ErrorBoundary>
            <Outlet />
          </div>
        )}
      </div>
  );
});

export default Topic;
