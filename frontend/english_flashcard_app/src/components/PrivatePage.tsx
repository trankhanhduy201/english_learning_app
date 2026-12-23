import { memo, lazy, Suspense } from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import LoadingOverlay from "../components/LoadingOverlay";
import useCheckAuth from "../hooks/useCheckAuth";
import type { RootState } from "../stores/store";

type PageName =
  | "Dashboard" | "Settings" | "Profile" | "Topics" | "Topic"
  | "TopicModal" | "Vocab" | "VocabModal" | "TopicLearn"
  | "VocabImportModal";

const Dashboard = lazy(() => import("../pages/Dashboard"));
const Settings = lazy(() => import("../pages/Settings"));
const Profile = lazy(() => import("../pages/Profile"));
const Topics = lazy(() => import("../pages/Topics"));
const Topic = lazy(() => import("../pages/Topic"));
const TopicLearn = lazy(() => import("../pages/TopicLearn"));
const TopicModal = lazy(() => import("../pages/TopicModal"));
const Vocab = lazy(() => import("../pages/Vocab"));
const VocabModal = lazy(() => import("../pages/VocabModal"));
const VocabImportModal = lazy(() =>import("../pages/VocabImportModal"));

const Page = memo(({ pageName }: { pageName: PageName }) => {
  switch (pageName) {
    case "Dashboard":
      return <Dashboard />;
    case "Settings":
      return <Settings />;
    case "Profile":
      return <Profile />;
    case "Topics":
      return <Topics />;
    case "Topic":
      return <Topic />;
    case "TopicModal":
      return <TopicModal />;
    case "Vocab":
      return <Vocab />;
    case "VocabModal":
      return <VocabModal />;
    case "TopicLearn":
      return <TopicLearn />;
    case "VocabImportModal":
      return <VocabImportModal />;
    default:
      return <Dashboard />;
  }
});

const PrivatePage = memo(({ pageName }: { pageName: PageName }) => {
  const globalLang = useSelector((state: RootState) => state.lang);
  const { isLogged } = useCheckAuth({
    pageName,
    hasCheckExpired: false,
  });

  if (isLogged === null) {
    return <LoadingOverlay />;
  }

  if (!isLogged) {
    return <Navigate to="/login" />;
  }

  return (
    <Suspense fallback={<LoadingOverlay />}>
      <Page key={globalLang} pageName={pageName} />
    </Suspense>
  )
});

export default PrivatePage;
