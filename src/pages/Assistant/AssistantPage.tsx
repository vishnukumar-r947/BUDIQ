import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Info,
  MessageSquarePlus,
  Send,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { Button, CodeBlock } from '../../components/common/UIPrimitives';
import { useProgress } from '../../context/ProgressContext';
import { useToast } from '../../context/ToastContext';
import { generateAssistantReply } from '../../services/aiService';
import type { AssistantConversation, AssistantMessage } from '../../types';

const SUGGESTED_PROMPTS = {
  mentor: [
    'Explain why off-by-one errors happen in JavaScript loops',
    'How do I optimize a nested loop using a Hash Map in DSA?',
    'Review my JavaScript Loops Academy progress and suggest next steps',
  ],
  general: [
    'How should I structure a 45-minute daily coding routine?',
    'What is the difference between REST APIs and GraphQL?',
    'How does Git branching help team collaboration?',
  ],
};

function createConversation(mode: 'mentor' | 'general'): AssistantConversation {
  return {
    id: `conv-${Date.now()}`,
    title: mode === 'mentor' ? 'New Mentor Session' : 'New Doubt Session',
    mode,
    updatedAt: 'Just now',
    messages: [
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        content:
          mode === 'mentor'
            ? 'Hey! I am your BUDIQ Programming Mentor. Ask me about code logic, debugging, DSA patterns, or your active Academy topics.'
            : 'Hi! I am your BUDIQ General Doubt Assistant. Ask about technology concepts, study roadmaps, or developer workflows.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isDemo: true,
      },
    ],
  };
}

export default function AssistantPage() {
  const { preferences } = useProgress();
  const { notify } = useToast();

  const [mode, setMode] = useState<'mentor' | 'general'>('mentor');
  const [conversations, setConversations] = useState<AssistantConversation[]>(() => [
    createConversation('mentor'),
  ]);
  const [activeId, setActiveId] = useState<string>(() => conversations[0].id);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [simulateError, setSimulateError] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = 'AI Personal Assistant | BUDIQ';
  }, []);

  const activeConv = conversations.find((c) => c.id === activeId) ?? conversations[0];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [activeConv?.messages.length, isTyping]);

  const handleModeSwitch = (nextMode: 'mentor' | 'general') => {
    setMode(nextMode);
    const matching = conversations.find((c) => c.mode === nextMode);
    if (matching) {
      setActiveId(matching.id);
    } else {
      const fresh = createConversation(nextMode);
      setConversations((prev) => [fresh, ...prev]);
      setActiveId(fresh.id);
    }
  };

  const handleNewConversation = () => {
    const fresh = createConversation(mode);
    setConversations((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setErrorMsg('');
  };

  const handleClearChat = () => {
    const resetConv = createConversation(mode);
    setConversations((prev) =>
      prev.map((c) => (c.id === activeConv.id ? { ...resetConv, id: c.id } : c))
    );
    setErrorMsg('');
    notify({ title: 'Chat Cleared', message: 'Started with a clean message history.', kind: 'info' });
  };

  const sendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? input).trim();
    if (!text || isTyping) return;

    setErrorMsg('');
    if (!textToSend) setInput('');

    const userMsg: AssistantMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConv.id
          ? {
              ...c,
              title: c.messages.length <= 1 ? text.slice(0, 34) : c.title,
              updatedAt: 'Now',
              messages: [...c.messages, userMsg],
            }
          : c
      )
    );

    setIsTyping(true);
    try {
      if (simulateError) {
        await new Promise((r) => setTimeout(r, 400));
        throw new Error('Simulated AI gateway timeout. Toggle off error simulation and retry.');
      }

      const activeLang = preferences.preferredLanguages[0]?.toUpperCase() || 'JavaScript';
      const reply = await generateAssistantReply(text, mode, activeLang);

      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConv.id
            ? { ...c, messages: [...c.messages, reply.data] }
            : c
        )
      );
    } catch (err: unknown) {
      setErrorMsg((err as Error).message || 'Failed to get AI response.');
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <header className="budiq-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#3A0F34] text-[#EAAA00]">
              <Bot className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-bold">BUDIQ AI Personal Assistant</h1>
              <p className="text-xs text-[var(--text-secondary)]">
                Mode-aware developer companion · Demo responses active when backend LLM endpoint is unconfigured.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] p-1">
              <button
                type="button"
                onClick={() => handleModeSwitch('mentor')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  mode === 'mentor' ? 'bg-[#3A0F34] text-[#DDE3E8]' : 'text-[var(--text-secondary)]'
                }`}
              >
                Programming Mentor
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('general')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  mode === 'general' ? 'bg-[#3A0F34] text-[#DDE3E8]' : 'text-[var(--text-secondary)]'
                }`}
              >
                General Doubt Assistant
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Conversations Sidebar */}
        <aside className="budiq-card flex flex-col justify-between rounded-2xl p-4 lg:col-span-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Button size="sm" className="flex-1" icon={<MessageSquarePlus className="h-4 w-4" />} onClick={handleNewConversation}>
                New Conversation
              </Button>
              <Button size="sm" variant="outline" onClick={handleClearChat} aria-label="Clear current chat">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            <div>
              <h2 className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                History
              </h2>
              <ul className="mt-2 space-y-1.5">
                {conversations.map((conv) => (
                  <li key={conv.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveId(conv.id);
                        setMode(conv.mode);
                      }}
                      className={`w-full rounded-xl px-3 py-2.5 text-left text-xs cursor-pointer ${
                        conv.id === activeConv.id
                          ? 'bg-[var(--accent-gold-bg)] border border-[#EAAA00]/45 font-semibold'
                          : 'hover:bg-[var(--bg-elevated)]'
                      }`}
                    >
                      <p className="truncate">{conv.title}</p>
                      <span className="text-[10px] text-[var(--text-muted)]">
                        {conv.mode === 'mentor' ? 'Programming Mentor' : 'General Doubt'} · {conv.updatedAt}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                Suggested Prompts
              </h2>
              <div className="mt-2 space-y-1.5">
                {SUGGESTED_PROMPTS[mode].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="block w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-left text-xs text-[var(--text-secondary)] hover:border-[#EAAA00] cursor-pointer"
                  >
                    <Sparkles className="mr-1.5 inline h-3 w-3 text-[#EAAA00]" aria-hidden="true" />
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 border-t border-[var(--border-subtle)] pt-3 text-xs">
            <label className="flex items-center gap-2 text-[var(--text-muted)] cursor-pointer">
              <input
                type="checkbox"
                checked={simulateError}
                onChange={(e) => setSimulateError(e.target.checked)}
              />
              <span>Simulate API error state</span>
            </label>
          </div>
        </aside>

        {/* Chat Area */}
        <section className="budiq-card flex h-[600px] flex-col rounded-2xl lg:col-span-8">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3 text-xs">
            <span className="font-semibold">
              {mode === 'mentor' ? 'Mode A: Programming Mentor' : 'Mode B: General Doubt Assistant'}
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
              <Info className="h-3.5 w-3.5 text-[#EAAA00]" aria-hidden="true" />
              Demo AI Service
            </span>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {activeConv.messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#3A0F34] text-[#EAAA00]">
                      <Bot className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}

                  <div
                    className={`max-w-[85%] space-y-2.5 rounded-2xl px-4 py-3 text-sm ${
                      isUser
                        ? 'bg-[#3A0F34] text-[#DDE3E8]'
                        : 'border border-[var(--border-subtle)] bg-[var(--bg-primary)]'
                    }`}
                  >
                    <p className="whitespace-pre-line leading-relaxed">{msg.content}</p>
                    {msg.codeBlock && (
                      <CodeBlock code={msg.codeBlock.code} language={msg.codeBlock.language} />
                    )}
                    <div className="flex items-center justify-between gap-4 text-[10px] opacity-65">
                      <span>{msg.timestamp}</span>
                      {msg.isDemo && <span>Demo Output</span>}
                    </div>
                  </div>

                  {isUser && (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-elevated)]">
                      <User className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                </div>
              );
            })}

            {isTyping && (
              <div role="status" className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <Bot className="h-4 w-4 animate-pulse text-[#EAAA00]" aria-hidden="true" />
                <span>BUDIQ Assistant is thinking…</span>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-500"
              >
                <span className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  {errorMsg}
                </span>
                <Button size="sm" variant="outline" onClick={() => setErrorMsg('')}>
                  Dismiss
                </Button>
              </div>
            )}

            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="border-t border-[var(--border-subtle)] p-4"
          >
            <div className="flex items-end gap-2.5">
              <div className="flex-1">
                <label htmlFor="assistant-prompt-input" className="visually-hidden">
                  Ask BUDIQ Assistant
                </label>
                <textarea
                  id="assistant-prompt-input"
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder={
                    mode === 'mentor'
                      ? 'Ask a coding, debugging, or DSA question (Enter to send)...'
                      : 'Ask any technology or study question (Enter to send)...'
                  }
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] p-3 text-sm"
                />
              </div>
              <Button type="submit" disabled={!input.trim() || isTyping} icon={<Send className="h-4 w-4" />}>
                Send
              </Button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
