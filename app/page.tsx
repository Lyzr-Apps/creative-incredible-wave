'use client'

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Textarea } from '@/components/ui/textarea'
import {
  Menu,
  X,
  Plus,
  Send,
  Trash2,
  Bot,
  Clock,
  Loader2,
  ChevronDown,
} from 'lucide-react'
import { cn } from '@/lib/utils'

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

interface Message {
  id: string
  type: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface Conversation {
  id: string
  title: string
  messages: Message[]
  createdAt: Date
  updatedAt: Date
}

// ============================================================================
// STORAGE UTILITIES
// ============================================================================

function getStorageKey(key: string): string {
  return `chatbot_${key}`
}

function loadConversations(): Conversation[] {
  if (typeof window === 'undefined') return []
  try {
    const stored = localStorage.getItem(getStorageKey('conversations'))
    return stored ? JSON.parse(stored) : []
  } catch (e) {
    console.error('Error loading conversations:', e)
    return []
  }
}

function saveConversations(conversations: Conversation[]): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(getStorageKey('conversations'), JSON.stringify(conversations))
  } catch (e) {
    console.error('Error saving conversations:', e)
  }
}

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

// ============================================================================
// DEMO DATA
// ============================================================================

function createDemoConversations(): Conversation[] {
  const now = new Date()
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000)
  const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000)

  return [
    {
      id: generateId(),
      title: 'React Hooks Explained',
      createdAt: now,
      updatedAt: now,
      messages: [
        {
          id: generateId(),
          type: 'user',
          content: 'Can you explain React hooks and how they work?',
          timestamp: new Date(now.getTime() - 5 * 60 * 1000),
        },
        {
          id: generateId(),
          type: 'assistant',
          content:
            'React Hooks are functions that let you "hook into" React features. They allow you to use state and other React features without writing a class component. The most common hooks are:\n\n1. **useState** - Lets you add state to function components\n2. **useEffect** - Performs side effects in function components\n3. **useContext** - Lets you subscribe to React context\n4. **useReducer** - For complex state logic\n5. **useCallback** - For memoized callbacks\n\nThey follow two important rules:\n- Only call hooks at the top level of your function\n- Only call hooks from React functions or custom hooks',
          timestamp: new Date(now.getTime() - 4 * 60 * 1000),
        },
        {
          id: generateId(),
          type: 'user',
          content: 'What about useCallback vs useMemo?',
          timestamp: new Date(now.getTime() - 3 * 60 * 1000),
        },
        {
          id: generateId(),
          type: 'assistant',
          content:
            '**useCallback** vs **useMemo** - great question!\n\n**useCallback**: Returns a memoized callback function\n- Use when passing callbacks to optimized child components\n- Prevents unnecessary re-renders of children\n- Example: onClick handlers, event callbacks\n\n**useMemo**: Returns a memoized value\n- Use for expensive computations\n- Prevents recalculating on every render\n- Example: filtering large lists, heavy calculations\n\nBoth have dependency arrays - when dependencies change, they recalculate.',
          timestamp: new Date(now.getTime() - 2 * 60 * 1000),
        },
      ],
    },
    {
      id: generateId(),
      title: 'Web Performance Tips',
      createdAt: yesterday,
      updatedAt: yesterday,
      messages: [
        {
          id: generateId(),
          type: 'user',
          content: 'How can I improve my website performance?',
          timestamp: new Date(yesterday.getTime() - 10 * 60 * 1000),
        },
        {
          id: generateId(),
          type: 'assistant',
          content:
            'Here are key strategies to improve web performance:\n\n1. **Image Optimization**: Use WebP, compress, lazy load\n2. **Code Splitting**: Load only what users need\n3. **Caching**: Browser cache, CDN, service workers\n4. **Minification**: Reduce file sizes\n5. **Critical CSS**: Inline above-the-fold styles\n6. **Defer JavaScript**: Load non-critical JS later\n7. **Tree Shaking**: Remove unused code\n8. **Monitoring**: Use Lighthouse, Web Vitals\n\nFocus on Core Web Vitals: LCP, FID, CLS',
          timestamp: new Date(yesterday.getTime() - 9 * 60 * 1000),
        },
      ],
    },
    {
      id: generateId(),
      title: 'JavaScript Async Patterns',
      createdAt: threeDaysAgo,
      updatedAt: threeDaysAgo,
      messages: [
        {
          id: generateId(),
          type: 'user',
          content: 'What are the different ways to handle async operations in JavaScript?',
          timestamp: new Date(threeDaysAgo.getTime() - 15 * 60 * 1000),
        },
        {
          id: generateId(),
          type: 'assistant',
          content:
            'JavaScript offers several patterns for async operations:\n\n1. **Callbacks**: Traditional, can lead to callback hell\n2. **Promises**: Better syntax, chainable with .then()\n3. **Async/Await**: Cleanest syntax, looks like synchronous code\n4. **RxJS**: For reactive programming and complex flows\n\n**Best Practice**: Use async/await with try/catch for modern code:\n\n```javascript\nasync function fetchData() {\n  try {\n    const response = await fetch(url);\n    const data = await response.json();\n    return data;\n  } catch (error) {\n    console.error(error);\n  }\n}\n```',
          timestamp: new Date(threeDaysAgo.getTime() - 14 * 60 * 1000),
        },
      ],
    },
  ]
}

// ============================================================================
// MESSAGE BUBBLE COMPONENT
// ============================================================================

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.type === 'user'

  return (
    <div className={cn('flex mb-4', isUser ? 'justify-end' : 'justify-start')}>
      {!isUser && (
        <div className="flex-shrink-0 mr-3 mt-1">
          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
            <Bot className="w-5 h-5 text-indigo-600" />
          </div>
        </div>
      )}
      <div
        className={cn(
          'max-w-xs lg:max-w-2xl px-4 py-2 rounded-lg',
          isUser
            ? 'bg-indigo-600 text-white'
            : 'bg-gray-100 text-gray-800 border border-gray-200'
        )}
      >
        <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
          {message.content}
        </p>
      </div>
    </div>
  )
}

// ============================================================================
// TYPING INDICATOR COMPONENT
// ============================================================================

function TypingIndicator() {
  return (
    <div className="flex items-center space-x-2 mb-4">
      <div className="flex-shrink-0">
        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
          <Bot className="w-5 h-5 text-indigo-600" />
        </div>
      </div>
      <div className="flex items-center space-x-1">
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
      </div>
    </div>
  )
}

// ============================================================================
// CONVERSATION ITEM COMPONENT
// ============================================================================

function ConversationItem({
  conversation,
  isActive,
  onSelect,
  onDelete,
}: {
  conversation: Conversation
  isActive: boolean
  onSelect: () => void
  onDelete: () => void
}) {
  const [showDelete, setShowDelete] = useState(false)

  return (
    <div
      onMouseEnter={() => setShowDelete(true)}
      onMouseLeave={() => setShowDelete(false)}
      className={cn(
        'p-3 rounded-lg cursor-pointer transition-colors group relative',
        isActive
          ? 'bg-indigo-100 text-indigo-900'
          : 'hover:bg-gray-100 text-gray-800'
      )}
      onClick={onSelect}
    >
      <p className="text-sm font-medium truncate pr-8">{conversation.title}</p>
      <p className="text-xs text-gray-500 mt-1">
        {formatTime(conversation.updatedAt)}
      </p>
      {showDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation()
            onDelete()
          }}
          className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-red-600 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </div>
  )
}

// ============================================================================
// SIDEBAR COMPONENT
// ============================================================================

function Sidebar({
  conversations,
  activeConversationId,
  onSelectConversation,
  onDeleteConversation,
  onNewChat,
  isOpen,
  onToggle,
}: {
  conversations: Conversation[]
  activeConversationId: string | null
  onSelectConversation: (id: string) => void
  onDeleteConversation: (id: string) => void
  onNewChat: () => void
  isOpen: boolean
  onToggle: () => void
}) {
  const groupedConversations = useMemo(() => {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    const sevenDaysAgo = new Date(today)
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const groups = {
      today: [] as Conversation[],
      yesterday: [] as Conversation[],
      previous7days: [] as Conversation[],
      older: [] as Conversation[],
    }

    conversations.forEach((conv) => {
      const convDate = new Date(conv.updatedAt.getFullYear(), conv.updatedAt.getMonth(), conv.updatedAt.getDate())
      if (convDate.getTime() === today.getTime()) {
        groups.today.push(conv)
      } else if (convDate.getTime() === yesterday.getTime()) {
        groups.yesterday.push(conv)
      } else if (convDate.getTime() >= sevenDaysAgo.getTime()) {
        groups.previous7days.push(conv)
      } else {
        groups.older.push(conv)
      }
    })

    return groups
  }, [conversations])

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 lg:hidden z-30"
          onClick={onToggle}
        />
      )}

      <div
        className={cn(
          'fixed lg:relative lg:flex w-64 bg-white border-r border-gray-200 h-full flex-col transition-transform duration-300 z-40',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h1 className="text-lg font-bold text-gray-900">Chat History</h1>
          <button
            onClick={onToggle}
            className="lg:hidden text-gray-500 hover:text-gray-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <Button
          onClick={onNewChat}
          className="m-4 bg-indigo-600 hover:bg-indigo-700 text-white w-[calc(100%-2rem)]"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Chat
        </Button>

        <ScrollArea className="flex-1">
          <div className="px-4 space-y-4 py-4">
            {groupedConversations.today.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
                  Today
                </p>
                <div className="space-y-2">
                  {groupedConversations.today.map((conv) => (
                    <ConversationItem
                      key={conv.id}
                      conversation={conv}
                      isActive={conv.id === activeConversationId}
                      onSelect={() => onSelectConversation(conv.id)}
                      onDelete={() => onDeleteConversation(conv.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {groupedConversations.yesterday.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
                  Yesterday
                </p>
                <div className="space-y-2">
                  {groupedConversations.yesterday.map((conv) => (
                    <ConversationItem
                      key={conv.id}
                      conversation={conv}
                      isActive={conv.id === activeConversationId}
                      onSelect={() => onSelectConversation(conv.id)}
                      onDelete={() => onDeleteConversation(conv.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {groupedConversations.previous7days.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
                  Previous 7 Days
                </p>
                <div className="space-y-2">
                  {groupedConversations.previous7days.map((conv) => (
                    <ConversationItem
                      key={conv.id}
                      conversation={conv}
                      isActive={conv.id === activeConversationId}
                      onSelect={() => onSelectConversation(conv.id)}
                      onDelete={() => onDeleteConversation(conv.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {groupedConversations.older.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
                  Older
                </p>
                <div className="space-y-2">
                  {groupedConversations.older.map((conv) => (
                    <ConversationItem
                      key={conv.id}
                      conversation={conv}
                      isActive={conv.id === activeConversationId}
                      onSelect={() => onSelectConversation(conv.id)}
                      onDelete={() => onDeleteConversation(conv.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {conversations.length === 0 && (
              <div className="text-center py-8">
                <p className="text-sm text-gray-500">No conversations yet</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </>
  )
}

// ============================================================================
// EMPTY STATE COMPONENT
// ============================================================================

function EmptyState({ onSuggestedPrompt }: { onSuggestedPrompt: (prompt: string) => void }) {
  const suggestions = [
    'What can you help me with?',
    'Tell me a fun fact',
    'Help me brainstorm ideas',
    'Explain a concept',
  ]

  return (
    <div className="flex flex-col items-center justify-center h-full text-center py-16 px-4">
      <Bot className="w-16 h-16 text-indigo-600 mb-4" />
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Start a Conversation</h2>
      <p className="text-gray-600 mb-8 max-w-md">
        Ask me anything! I'm here to help with questions, brainstorming, explanations, and more.
      </p>

      <div className="space-y-3 w-full max-w-sm">
        {suggestions.map((suggestion, idx) => (
          <button
            key={idx}
            onClick={() => onSuggestedPrompt(suggestion)}
            className="w-full p-3 text-left rounded-lg border border-gray-300 hover:border-indigo-400 hover:bg-indigo-50 transition-colors group"
          >
            <p className="text-sm text-gray-700 group-hover:text-indigo-600 font-medium">
              {suggestion}
            </p>
          </button>
        ))}
      </div>
    </div>
  )
}

// ============================================================================
// HEADER COMPONENT
// ============================================================================

function Header({
  onNewChat,
  isSidebarOpen,
  onToggleSidebar,
}: {
  onNewChat: () => void
  isSidebarOpen: boolean
  onToggleSidebar: () => void
}) {
  return (
    <div className="bg-white border-b border-gray-200 px-4 lg:px-6 py-3 flex items-center justify-between">
      <div className="flex items-center space-x-3">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden text-gray-600 hover:text-gray-900"
        >
          <Menu className="w-6 h-6" />
        </button>
        <div className="flex items-center space-x-2">
          <Bot className="w-6 h-6 text-indigo-600" />
          <h1 className="text-xl font-bold text-gray-900">Chat Assistant</h1>
        </div>
      </div>

      <Button
        onClick={onNewChat}
        variant="outline"
        className="hidden lg:flex text-gray-700 border-gray-300 hover:bg-gray-50"
      >
        <Plus className="w-4 h-4 mr-2" />
        New Chat
      </Button>
    </div>
  )
}

// ============================================================================
// INPUT BAR COMPONENT
// ============================================================================

function InputBar({
  value,
  onChange,
  onSubmit,
  isLoading,
  placeholder = 'Type your message...',
}: {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  isLoading: boolean
  placeholder?: string
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        onSubmit()
      }
    },
    [onSubmit]
  )

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      const scrollHeight = Math.min(textareaRef.current.scrollHeight, 96)
      textareaRef.current.style.height = `${scrollHeight}px`
    }
  }, [value])

  return (
    <div className="bg-white border-t border-gray-200 p-4">
      <div className="flex gap-3 items-end">
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={isLoading}
          maxLength={500}
          className="flex-1 resize-none min-h-12 max-h-24 text-sm"
        />
        <Button
          onClick={onSubmit}
          disabled={!value.trim() || isLoading}
          size="icon"
          className="bg-indigo-600 hover:bg-indigo-700 text-white disabled:bg-gray-300 flex-shrink-0 h-12 w-12"
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Send className="w-5 h-5" />
          )}
        </Button>
      </div>
      {value.length > 400 && (
        <p className="text-xs text-gray-500 mt-2">{value.length}/500 characters</p>
      )}
    </div>
  )
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function formatTime(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`

  return date.toLocaleDateString()
}

function generateConversationTitle(message: string): string {
  const words = message.split(' ').slice(0, 5).join(' ')
  return words.length > 30 ? words.substring(0, 30) + '...' : words
}

// ============================================================================
// MAIN CHATBOT COMPONENT
// ============================================================================

export default function ChatbotPage() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null)
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Initialize conversations from localStorage
  useEffect(() => {
    const stored = loadConversations()
    if (stored.length === 0) {
      const demoConversations = createDemoConversations()
      setConversations(demoConversations)
      saveConversations(demoConversations)
      setActiveConversationId(demoConversations[0].id)
    } else {
      setConversations(stored)
      if (stored.length > 0) {
        setActiveConversationId(stored[0].id)
      }
    }
    setIsInitialized(true)
  }, [])

  // Save conversations to localStorage when they change
  useEffect(() => {
    if (isInitialized) {
      saveConversations(conversations)
    }
  }, [conversations, isInitialized])

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeConversationId, conversations])

  const activeConversation = conversations.find(
    (conv) => conv.id === activeConversationId
  )

  const handleSendMessage = useCallback(
    async (messageContent: string) => {
      if (!messageContent.trim()) return

      let currentConvId = activeConversationId

      // Create new conversation if none exists
      if (!currentConvId) {
        const newConversation: Conversation = {
          id: generateId(),
          title: generateConversationTitle(messageContent),
          messages: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        }
        setConversations((prev) => [newConversation, ...prev])
        currentConvId = newConversation.id
        setActiveConversationId(currentConvId)
      }

      // Add user message
      const userMessage: Message = {
        id: generateId(),
        type: 'user',
        content: messageContent,
        timestamp: new Date(),
      }

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === currentConvId
            ? {
                ...conv,
                messages: [...conv.messages, userMessage],
                updatedAt: new Date(),
              }
            : conv
        )
      )

      setInputValue('')
      setIsLoading(true)

      try {
        // Call the chat API
        const response = await fetch('/api/agent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: messageContent,
            agent_id: '6941401bf82f2b2d3f77f94d',
          }),
        })

        const data = await response.json()

        // Extract response text
        let assistantContent = ''
        if (data.success && data.response) {
          if (typeof data.response === 'string') {
            assistantContent = data.response
          } else if (typeof data.response === 'object') {
            assistantContent = data.response.result || data.response.response || JSON.stringify(data.response, null, 2)
          }
        } else if (data.raw_response) {
          assistantContent = data.raw_response
        } else {
          assistantContent = 'Sorry, I encountered an error. Please try again.'
        }

        // Add assistant message
        const assistantMessage: Message = {
          id: generateId(),
          type: 'assistant',
          content: assistantContent,
          timestamp: new Date(),
        }

        setConversations((prev) =>
          prev.map((conv) =>
            conv.id === currentConvId
              ? {
                  ...conv,
                  messages: [...conv.messages, assistantMessage],
                  updatedAt: new Date(),
                }
              : conv
          )
        )
      } catch (error) {
        console.error('Error sending message:', error)
        const errorMessage: Message = {
          id: generateId(),
          type: 'assistant',
          content: 'Sorry, there was an error communicating with the server. Please try again.',
          timestamp: new Date(),
        }

        setConversations((prev) =>
          prev.map((conv) =>
            conv.id === currentConvId
              ? {
                  ...conv,
                  messages: [...conv.messages, errorMessage],
                  updatedAt: new Date(),
                }
              : conv
          )
        )
      } finally {
        setIsLoading(false)
      }
    },
    [activeConversationId]
  )

  const handleNewChat = () => {
    setActiveConversationId(null)
    setInputValue('')
    setIsSidebarOpen(false)
  }

  const handleDeleteConversation = (id: string) => {
    setConversations((prev) => prev.filter((conv) => conv.id !== id))
    if (activeConversationId === id) {
      setActiveConversationId(null)
    }
  }

  if (!isInitialized) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto mb-3" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full h-screen flex flex-col lg:flex-row bg-gray-50">
      {/* Sidebar */}
      <Sidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={setActiveConversationId}
        onDeleteConversation={handleDeleteConversation}
        onNewChat={handleNewChat}
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <Header
          onNewChat={handleNewChat}
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        />

        {/* Messages Area */}
        <ScrollArea className="flex-1">
          <div className="w-full h-full p-4 lg:p-6">
            {activeConversation && activeConversation.messages.length > 0 ? (
              <div className="max-w-4xl mx-auto">
                {activeConversation.messages.map((message) => (
                  <MessageBubble key={message.id} message={message} />
                ))}
                {isLoading && <TypingIndicator />}
                <div ref={messagesEndRef} />
              </div>
            ) : (
              <EmptyState onSuggestedPrompt={handleSendMessage} />
            )}
          </div>
        </ScrollArea>

        {/* Input Bar */}
        <InputBar
          value={inputValue}
          onChange={setInputValue}
          onSubmit={() => handleSendMessage(inputValue)}
          isLoading={isLoading}
        />
      </div>
    </div>
  )
}
