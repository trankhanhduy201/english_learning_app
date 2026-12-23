import { memo, Suspense, useCallback, useEffect } from "react";
import ListTopic from "../components/pages/topics/ListTopic";
import {
  useLoaderData,
  Await,
  Outlet,
  useFetcher,
  Navigate
} from "react-router-dom";
import { ErrorBoundary } from "react-error-boundary";
import LoadingOverlay from "../components/LoadingOverlay";
import Pagination from "../components/Pagination";
import { useSearchParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import TopicFormSearch from "../components/pages/topics/FormSearch";
import TopicHeader from "../components/pages/topics/Header";
import type { editTopic } from "../routes/actions/topicAction";
import type { getTopics } from "../routes/loaders/topicLoader";
import type { RouteData } from "../types";
import { isErrorResult } from "../utils";

const Topics = memo(() => {
  const deleteTopicFetcher =
    useFetcher<RouteData<ReturnType<typeof editTopic>>>();
  const [ searchParams ] = useSearchParams();
  const { topicDatas } =
    useLoaderData<RouteData<ReturnType<typeof getTopics>>>();
  const navigate = useNavigate();

  const getPageLink = useCallback((page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", String(page));
    return `/topics?${params.toString()}`;
  }, [searchParams]);

  const removeTopic = useCallback(async (topicId: number) => {
    const params = new FormData();
    params.append("_not_revalidate", '1');
    return await deleteTopicFetcher.submit(params, {
      action: `/topic/${topicId}/delete`,
      method: "delete",
    });
  }, [deleteTopicFetcher]);

  useEffect(() => {
    if (deleteTopicFetcher.state !== 'idle') return;
    if (!deleteTopicFetcher.data) return;
    if (isErrorResult(deleteTopicFetcher.data)) return;

    const topicCards = document.querySelectorAll('[data-topic-card="1"]');
    const pageParam = searchParams.get('page');
    const page = pageParam ? parseInt(pageParam, 10) || 1 : 1;
    let newPage = 1;
    
    if (topicCards.length > 1) {
      newPage = page;
    } else if (page > 1) {
      newPage = page - 1;
    }
    navigate(getPageLink(newPage));
  }, [
    deleteTopicFetcher.state,
    deleteTopicFetcher.data,
    getPageLink,
    navigate,
  ]);

  return (
    <>
      <TopicHeader />
      <TopicFormSearch key={searchParams.toString()}/>
      <ErrorBoundary fallback={<Navigate to="/dashboard" />}>
        <Suspense fallback={<LoadingOverlay />}>
          <Await resolve={topicDatas}>
            {({ topics, paginations }) => 
              <>
                <ListTopic 
                  topics={topics} 
                  removeTopic={removeTopic} 
                />
                {topics.length > 0 && paginations && (
                  <Pagination 
                    current_page={paginations.current_page}
                    total_pages={paginations.total_pages}
                    onPageChange={(page) => navigate(getPageLink(page))}
                  />
                )}
              </>
            }
          </Await>
        </Suspense>
      </ErrorBoundary>
      <Outlet />
    </>
  );
});

export default Topics;
