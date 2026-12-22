import "./index.css";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import AdminPage from "./app/admin/page";
import type { Message } from "./Chat";
import { ChatPage } from "./ChatPage";
import { Layout } from "./Layout";
import type { PageId } from "./Navbar";
import { HomePage } from "./components/home/HomePage";
import { SeoulCctvPage } from "./components/seoul/SeoulCctvPage";
import { FeatureEngineeringPage } from "./FeatureEngineeringPage";
import { FeatureWorkPage } from "./FeatureWorkPage";
import { ModelTrainingPage } from "./ModelTrainingPage";
import { TitanicPage } from "./TitanicPage";
import { TrainListPage } from "./TrainListPage";

function App() {
  const [activePage, setActivePage] = useState<PageId>("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [sessionKey, setSessionKey] = useState(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [queuedPrompt, setQueuedPrompt] = useState<{ id: number; text: string } | null>(null);

  const userQuestions = messages.filter((message) => message.role === "나");

  function openHome() {
    setActivePage("home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openTitanic() {
    setActivePage("titanic");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openTrainList() {
    setActivePage("train");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openFeatures() {
    setActivePage("features");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openFeatureWork() {
    setActivePage("feature-work");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openModelTraining() {
    setActivePage("model-training");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openSeoulCctv() {
    setActivePage("seoul-cctv");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetSession() {
    setActivePage("chat");
    setSearchQuery("");
    setMessages([]);
    setQueuedPrompt(null);
    setSessionKey((previous) => previous + 1);
  }

  function handleQuickPrompt(text: string) {
    setActivePage("chat");
    setSearchQuery("");
    setQueuedPrompt((previous) => ({ id: (previous?.id ?? 0) + 1, text }));
  }

  function handleSelectQuestion(question: string) {
    setActivePage("chat");
    setSearchQuery(question);
  }

  return (
    <Layout
      activePage={activePage}
      userQuestions={userQuestions}
      onHome={openHome}
      onTitanic={openTitanic}
      onTrainList={openTrainList}
      onFeatures={openFeatures}
      onFeatureWork={openFeatureWork}
      onModelTraining={openModelTraining}
      onNewChat={resetSession}
      onQuickPrompt={handleQuickPrompt}
      onSelectQuestion={handleSelectQuestion}
    >
      {activePage === "home" ? (
        <HomePage onTitanic={openTitanic} onChat={() => setActivePage("chat")} onSeoulCctv={openSeoulCctv} />
      ) : activePage === "seoul-cctv" ? (
        <SeoulCctvPage onHome={openHome} />
      ) : activePage === "titanic" ? (
        <TitanicPage onBackToChat={() => setActivePage("chat")} />
      ) : activePage === "train" ? (
        <TrainListPage />
      ) : activePage === "features" ? (
        <FeatureEngineeringPage />
      ) : activePage === "feature-work" ? (
        <FeatureWorkPage onOpenFeatureEngineering={openFeatures} />
      ) : activePage === "model-training" ? (
        <ModelTrainingPage />
      ) : (
        <ChatPage
          sessionKey={sessionKey}
          searchQuery={searchQuery}
          messageCount={messages.length}
          queuedPrompt={queuedPrompt}
          onSearchChange={setSearchQuery}
          onMessagesChange={setMessages}
        />
      )}
    </Layout>
  );
}

const isAdminPath = window.location.pathname.replace(/\/$/, "") === "/admin";

createRoot(document.getElementById("root")!).render(isAdminPath ? <AdminPage /> : <App />);
