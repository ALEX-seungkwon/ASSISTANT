import "./index.css";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import type { Message } from "./Chat";
import { ChatPage } from "./ChatPage";
import { Layout } from "./Layout";
import type { PageId } from "./Navbar";
import { TitanicPage } from "./TitanicPage";
import { TrainListPage } from "./TrainListPage";

function App() {
  const [activePage, setActivePage] = useState<PageId>("chat");
  const [searchQuery, setSearchQuery] = useState("");
  const [sessionKey, setSessionKey] = useState(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [queuedPrompt, setQueuedPrompt] = useState<{ id: number; text: string } | null>(null);

  const userQuestions = messages.filter((message) => message.role === "나");

  function openTitanic() {
    setActivePage("titanic");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openTrainList() {
    setActivePage("train");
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
      onTitanic={openTitanic}
      onTrainList={openTrainList}
      onNewChat={resetSession}
      onQuickPrompt={handleQuickPrompt}
      onSelectQuestion={handleSelectQuestion}
    >
      {activePage === "titanic" ? (
        <TitanicPage onBackToChat={() => setActivePage("chat")} />
      ) : activePage === "train" ? (
        <TrainListPage />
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
