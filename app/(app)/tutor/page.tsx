'use client';

import { useState, useEffect, useRef } from 'react';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Bot, User, Sparkles, Key, Check, Info } from 'lucide-react';
import { useToast } from '@/hooks/useToast';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  message: string;
  createdAt: string;
}

/** Converts simple markdown to JSX-friendly HTML string for dangerouslySetInnerHTML */
function renderMarkdown(text: string): string {
  let html = text
    // Escape HTML entities first
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Code blocks (``` ... ```)
    .replace(/```[\w]*\n?([\s\S]*?)```/g, '<pre class="bg-slate-800 text-green-300 rounded-lg p-3 my-2 text-xs overflow-x-auto whitespace-pre-wrap">$1</pre>')
    // Inline code (`code`)
    .replace(/`([^`]+)`/g, '<code class="bg-slate-200 dark:bg-slate-700 text-pink-600 dark:text-pink-400 rounded px-1 py-0.5 text-xs font-mono">$1</code>')
    // Bold (**text**)
    .replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-slate-900 dark:text-white">$1</strong>')
    // Italic (*text*)
    .replace(/\*([^*]+)\*/g, '<em class="italic">$1</em>')
    // Links ([Text](URL))
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-blue-600 dark:text-blue-400 hover:underline font-medium">$1</a>')
    // Numbered list items (1. ...)
    .replace(/^\d+\.\s+(.+)$/gm, '<li class="ml-4 list-decimal">$1</li>')
    // Bullet list items (- ... or * ...)
    .replace(/^[-•]\s+(.+)$/gm, '<li class="ml-4 list-disc">$1</li>')
    // Wrap consecutive <li> items in <ul>
    .replace(/(<li[\s\S]*?<\/li>)(\n<li[\s\S]*?<\/li>)*/g, '<ul class="my-1 space-y-0.5">$&</ul>')
    // Line breaks (double newline = paragraph break)
    .replace(/\n\n/g, '</p><p class="mt-2">')
    // Single newline = <br>
    .replace(/\n/g, '<br/>');

  return `<p>${html}</p>`;
}

export default function TutorPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [showKeySettings, setShowKeySettings] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('user_openai_key') || '';
      setApiKey(saved);
    }

    const fetchHistory = async () => {
      try {
        const response = await fetch('/api/tutor');
        if (response.ok) {
          const data = await response.json();
          setMessages(data.data || []);
        }
      } catch (error) {
        console.error('Failed to load chat history:', error);
      }
    };
    fetchHistory();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const saveApiKey = (key: string) => {
    const trimmed = key.trim();
    setApiKey(trimmed);
    if (typeof window !== 'undefined') {
      if (trimmed) {
        localStorage.setItem('user_openai_key', trimmed);
      } else {
        localStorage.removeItem('user_openai_key');
      }
    }
    toast({
      title: 'Success',
      description: trimmed ? 'OpenAI key saved successfully!' : 'Reverted to default/Wikipedia search mode.',
    });
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsgText = input.trim();
    setInput('');
    setIsLoading(true);

    // Optimistically add user message to UI
    const tempUserMsg: ChatMessage = {
      id: `temp-${Date.now()}`,
      role: 'user',
      message: userMsgText,
      createdAt: new Date().toISOString(),
    };
    setMessages(prev => [...prev, tempUserMsg]);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (apiKey) {
        headers['x-openai-key'] = apiKey;
      }

      const response = await fetch('/api/tutor', {
        method: 'POST',
        headers,
        body: JSON.stringify({ message: userMsgText }),
      });

      if (!response.ok) throw new Error('Failed to send message');

      const data = await response.json();
      if (data.data?.aiMessage) {
        setMessages(prev => [
          ...prev.filter(m => m.id !== tempUserMsg.id),
          data.data.userMessage,
          data.data.aiMessage,
        ]);
      }
    } catch (error) {
      setMessages(prev => prev.filter(m => m.id !== tempUserMsg.id));
      toast({
        title: 'Error',
        description: 'Failed to send message. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(e as any);
    }
  };

  const suggestedQuestions = [
    'What is an array and how does it work?',
    'Explain recursion with a simple example',
    'Who invented Python?',
    'Help me create a study plan',
  ];

  return (
    <Container className="py-8 max-w-4xl h-[calc(100vh-5rem)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              AI Tutor Coach <Sparkles className="w-5 h-5 text-amber-400 fill-amber-400" />
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Ask any question — programming, math, science, history or concepts</p>
          </div>
        </div>

        <button
          onClick={() => setShowKeySettings(!showKeySettings)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
            apiKey
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400'
              : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'
          }`}
        >
          <Key className="w-3.5 h-3.5" />
          {apiKey ? 'OpenAI Key Active' : 'Configure OpenAI Key'}
        </button>
      </div>

      {/* Settings Card */}
      {showKeySettings && (
        <div className="mb-4 p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex-shrink-0 animate-in fade-in slide-in-from-top-2 duration-200">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Key className="w-4 h-4 text-blue-500" /> Configure OpenAI API Key
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            If the default server OpenAI key has exceeded its quota, you can paste your own valid OpenAI API Key (`sk-...`) here. It is saved securely in your browser's local storage.
          </p>
          <div className="flex gap-2 mt-3">
            <Input
              type="password"
              placeholder="sk-..."
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              className="h-9 text-xs flex-1 bg-white dark:bg-slate-800"
            />
            <Button size="sm" onClick={() => saveApiKey(apiKey)} className="h-9 text-xs">
              <Check className="w-3.5 h-3.5 mr-1" /> Save Key
            </Button>
            {apiKey && (
              <Button size="sm" variant="outline" onClick={() => saveApiKey('')} className="h-9 text-xs text-red-500 hover:text-red-600">
                Clear
              </Button>
            )}
          </div>
          <div className="flex items-start gap-1.5 mt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
            <Info className="w-3.5 h-3.5 text-blue-500 flex-shrink-0 mt-0.5" />
            <span>If no key is configured, the coach uses a free Wikipedia Search lookup to dynamically answer any concept query!</span>
          </div>
        </div>
      )}

      {/* Chat Messages */}
      <div className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 overflow-y-auto space-y-5 mb-4 shadow-sm">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <Bot className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-800 dark:text-white">Your Personal AI Tutor</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Ask me anything! I can explain concepts, answer doubts, help with problems, and guide your studies.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full mt-2">
              {suggestedQuestions.map(q => (
                <button
                  key={q}
                  onClick={() => setInput(q)}
                  className="text-left text-xs px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map(msg => {
            const isAI = msg.role === 'assistant';
            return (
              <div key={msg.id} className={`flex gap-3 ${isAI ? 'justify-start' : 'justify-end'}`}>
                {isAI && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm shadow-blue-500/30 mt-1">
                    <Bot className="w-4 h-4" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    isAI
                      ? 'bg-slate-100 dark:bg-slate-700/60 text-slate-900 dark:text-slate-100 rounded-tl-none'
                      : 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-tr-none shadow-md shadow-blue-500/20'
                  }`}
                >
                  {isAI ? (
                    <div
                      className="prose prose-sm dark:prose-invert max-w-none"
                      dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.message) }}
                    />
                  ) : (
                    <p className="whitespace-pre-wrap">{msg.message}</p>
                  )}
                </div>
                {!isAI && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-slate-600 to-slate-700 text-white flex items-center justify-center flex-shrink-0 shadow-sm mt-1">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* Typing indicator */}
        {isLoading && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm shadow-blue-500/30 mt-1">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-slate-100 dark:bg-slate-700/60 rounded-2xl rounded-tl-none px-4 py-3.5 flex items-center gap-1.5">
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="flex gap-3 flex-shrink-0">
        <Input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask your coach anything..."
          disabled={isLoading}
          className="flex-1 rounded-xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 h-12 px-4"
        />
        <Button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="rounded-xl px-5 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md shadow-blue-500/30"
        >
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </Container>
  );
}
