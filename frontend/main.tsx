import "./index.css";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { consumeAuthHash, fetchCurrentUser, logoutUser } from "@/lib/auth";
import type { AuthUser } from "@/lib/auth";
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

function isAdminPath(): boolean {
  return window.location.pathname.replace(/\/$/, "") === "/admin";
}

function App() {
  const [activePage, setActivePage] = useState<PageId>(() => (isAdminPath() ? "admin" : "home"));
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sessionKey, setSessionKey] = useState(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [queuedPrompt, setQueuedPrompt] = useState<{ id: number; text: string } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { view } = consumeAuthHash();

    async function syncAuth() {
      const loadedUser = await fetchCurrentUser(controller.signal);
      if (controller.signal.aborted) {
        return;
      }
      setUser(loadedUser);
      if (loadedUser && view === "admin") {
        setActivePage("admin");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }

    void syncAuth();
    return () => controller.abort();
  }, []);

  const userQuestions = messages.filter((message) => message.role === "나");

  function openHome() {
    if (isAdminPath()) {
      window.history.replaceState(null, "", "/");
    }
    setActivePage("home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openAdmin() {
    setActivePage("admin");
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

  async function handleLogout() {
    setLoggingOut(true);
    try {
      const ok = await logoutUser();
      if (ok) {
        setUser(null);
        if (activePage === "admin") {
          openHome();
        }
      }
    } finally {
      setLoggingOut(false);
    }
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

  if (activePage === "admin") {
    return (
      <AdminPage
        user={user}
        loggingOut={loggingOut}
        onHome={openHome}
        onLogout={() => void handleLogout()}
      />
    );
  }

  return (
    <Layout
      activePage={activePage}
      user={user}
      loggingOut={loggingOut}
      userQuestions={userQuestions}
      onHome={openHome}
      onAdmin={openAdmin}
      onTitanic={openTitanic}
      onTrainList={openTrainList}
      onFeatures={openFeatures}
      onFeatureWork={openFeatureWork}
      onModelTraining={openModelTraining}
      onNewChat={resetSession}
      onLogout={() => void handleLogout()}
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

createRoot(document.getElementById("root")!).render(<App />);
