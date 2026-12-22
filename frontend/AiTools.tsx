import { useId } from "react";
import type { ReactNode } from "react";

type AiTool = {
  name: string;
  url: string;
  icon: ReactNode;
};

function ChatGPTIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M22.28 9.82a5.98 5.98 0 0 0-.52-4.91 6.05 6.05 0 0 0-6.51-2.9A6.07 6.07 0 0 0 4.98 4.18a5.98 5.98 0 0 0-4 2.9 6.05 6.05 0 0 0 .74 7.1 5.98 5.98 0 0 0 .51 4.91 6.05 6.05 0 0 0 6.51 2.9A5.98 5.98 0 0 0 13.26 24a6.06 6.06 0 0 0 5.77-4.21 5.99 5.99 0 0 0 4-2.9 6.06 6.06 0 0 0-.75-7.07Zm-9.02 12.61a4.48 4.48 0 0 1-2.88-1.04l.14-.08 4.78-2.76a.8.8 0 0 0 .4-.68v-6.74l2.02 1.17a.07.07 0 0 1 .04.05v5.58a4.5 4.5 0 0 1-4.5 4.5Zm-9.66-4.13a4.47 4.47 0 0 1-.54-3.01l.14.08 4.78 2.76a.77.77 0 0 0 .78 0l5.84-3.37v2.33a.08.08 0 0 1-.03.06L9.74 19.95a4.5 4.5 0 0 1-6.14-1.65ZM2.34 7.9a4.49 4.49 0 0 1 2.37-1.97V11.6a.77.77 0 0 0 .39.68l5.81 3.35-2.02 1.17a.08.08 0 0 1-.07 0l-4.83-2.79A4.5 4.5 0 0 1 2.34 7.9Zm16.6 3.86-5.83-3.38 2.02-1.16a.08.08 0 0 1 .07 0l4.83 2.79a4.5 4.5 0 0 1-.68 8.1v-5.67a.79.79 0 0 0-.4-.68Zm2.01-3.02-.14-.09-4.77-2.78a.78.78 0 0 0-.79 0L9.41 9.23V6.9a.07.07 0 0 1 .03-.06l4.83-2.79a4.5 4.5 0 0 1 6.68 4.66ZM8.31 12.86l-2.02-1.16a.08.08 0 0 1-.04-.06V6.07a4.5 4.5 0 0 1 7.38-3.45l-.14.08-4.78 2.76a.8.8 0 0 0-.4.68v6.72Zm1.1-2.36 2.6-1.5 2.6 1.5v3l-2.6 1.5-2.6-1.5v-3Z" />
    </svg>
  );
}

function ClaudeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <g stroke="#d97757" strokeWidth="2.1" strokeLinecap="round">
        <line x1="12" y1="3" x2="12" y2="21" />
        <line x1="3" y1="12" x2="21" y2="12" />
        <line x1="5.6" y1="5.6" x2="18.4" y2="18.4" />
        <line x1="18.4" y1="5.6" x2="5.6" y2="18.4" />
        <line x1="8.5" y1="3.6" x2="15.5" y2="20.4" />
        <line x1="15.5" y1="3.6" x2="8.5" y2="20.4" />
        <line x1="3.6" y1="8.5" x2="20.4" y2="15.5" />
        <line x1="20.4" y1="8.5" x2="3.6" y2="15.5" />
      </g>
      <circle cx="12" cy="12" r="3.4" fill="#d97757" />
    </svg>
  );
}

function GeminiIcon() {
  const gradId = useId();
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ea4335" />
          <stop offset="35%" stopColor="#fbbc05" />
          <stop offset="68%" stopColor="#34a853" />
          <stop offset="100%" stopColor="#4285f4" />
        </linearGradient>
      </defs>
      <path
        d="M12 2C12.5 8 16 11.5 22 12C16 12.5 12.5 16 12 22C11.5 16 8 12.5 2 12C8 11.5 11.5 8 12 2Z"
        fill={`url(#${gradId})`}
      />
    </svg>
  );
}

function GrokIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="6.5" stroke="currentColor" strokeWidth="2.2" />
      <path d="M4.5 19.5L19.5 4.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function HuggingFaceIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="11.5" r="8.5" fill="#ffd21e" stroke="#e5a000" strokeWidth="1" />
      <circle cx="9.2" cy="10" r="1.1" fill="#1f2937" />
      <circle cx="14.8" cy="10" r="1.1" fill="#1f2937" />
      <circle cx="7.4" cy="12.1" r="1.2" fill="#fb923c" opacity="0.7" />
      <circle cx="16.6" cy="12.1" r="1.2" fill="#fb923c" opacity="0.7" />
      <path d="M9.5 13.3C10.3 14.5 13.7 14.5 14.5 13.3" stroke="#1f2937" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M4.2 15.8C4.2 14.2 6.2 13.8 7.5 15.2L9 17.2C9.6 18 8.8 19.4 7.5 19.2L5.3 18.7C4.5 18.4 4.2 17 4.2 15.8Z" fill="#ffd21e" stroke="#e5a000" strokeWidth="1" />
      <path d="M19.8 15.8C19.8 14.2 17.8 13.8 16.5 15.2L15 17.2C14.4 18 15.2 19.4 16.5 19.2L18.7 18.7C19.5 18.4 19.8 17 19.8 15.8Z" fill="#ffd21e" stroke="#e5a000" strokeWidth="1" />
    </svg>
  );
}

function HiggsfieldIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" fill="#ccf900" />
      <path
        d="M6.8 12.2C6.8 9.3 9.5 8.2 10.6 10.2C11.7 12.2 10.4 15.6 12.8 15.6C15.1 15.6 14.8 10.2 17.2 10.2"
        stroke="#111827"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function OllamaIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M7.5 8.5L6.5 3.5C6.4 2.8 7.2 2.4 7.8 2.9L10 5.2C11.3 4.9 12.7 4.9 14 5.2L16.2 2.9C16.8 2.4 17.6 2.8 17.5 3.5L16.5 8.5C17.8 9.8 18.5 11.7 18.5 13.8C18.5 17.8 15.6 20.5 12 20.5C8.4 20.5 5.5 17.8 5.5 13.8C5.5 11.7 6.2 9.8 7.5 8.5Z"
        fill="#ffffff"
        stroke="#111827"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="9.6" cy="12" r="1.1" fill="#111827" />
      <circle cx="14.4" cy="12" r="1.1" fill="#111827" />
      <path d="M10.5 14.8L12 15.8L13.5 14.8" stroke="#111827" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="12" y1="15.8" x2="12" y2="17.2" stroke="#111827" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

const AI_TOOLS: AiTool[] = [
  { name: "ChatGPT", url: "https://chatgpt.com", icon: <ChatGPTIcon /> },
  { name: "Claude", url: "https://claude.ai", icon: <ClaudeIcon /> },
  { name: "Gemini", url: "https://gemini.google.com", icon: <GeminiIcon /> },
  { name: "Grok", url: "https://grok.com", icon: <GrokIcon /> },
  { name: "Hugging Face", url: "https://huggingface.co", icon: <HuggingFaceIcon /> },
  { name: "Higgsfield", url: "https://higgsfield.ai", icon: <HiggsfieldIcon /> },
  { name: "Ollama", url: "https://ollama.com", icon: <OllamaIcon /> },
];

export function AiTools() {
  return (
    <div>
      <h2 style={{ margin: "0 0 8px", fontSize: "0.85rem", fontWeight: 600, color: "var(--tone-500)" }}>
        AI 도구
      </h2>
      <nav aria-label="AI 도구 바로가기" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {AI_TOOLS.map((tool) => (
          <a
            key={tool.name}
            className="ai-tool-link"
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 22, height: 22, flexShrink: 0 }}>
              {tool.icon}
            </span>
            <span>{tool.name}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}
