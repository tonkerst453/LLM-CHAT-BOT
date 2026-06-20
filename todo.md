# AI Chat Application - Project TODO

## Phase 1: Design System & Database Schema
- [x] Define elegant color palette and typography system in index.css
- [x] Create database schema for conversations, messages, and system prompts
- [x] Generate and apply database migrations
- [x] Create database query helpers in server/db.ts

## Phase 2: Backend API - LLM Integration & Session Management
- [x] Create tRPC procedure for creating new conversations
- [x] Create tRPC procedure for listing user's conversations
- [x] Create tRPC procedure for fetching conversation with full message history
- [x] Create tRPC procedure for sending messages with LLM (basic implementation)
- [x] Implement context window management (heuristic token counting and trimming)
- [x] Create tRPC procedure for updating system prompt and context settings
- [x] Create tRPC procedure for renaming conversations
- [x] Create tRPC procedure for deleting conversations
- [ ] Implement true streaming endpoint for real-time message responses
- [ ] Replace heuristic token counting with production-grade tokenizer
- [ ] Write comprehensive vitest tests for all backend procedures (partial - basic tests created)

## Phase 3: Frontend Chat UI - Streaming & Markdown
- [x] Create elegant chat interface component with message display
- [ ] Implement real-time message streaming from backend
- [x] Add markdown rendering with Streamdown (basic code block support)
- [x] Create message input area with send button and loading states
- [x] Implement optimistic UI updates for send and delete operations
- [x] Add empty state and loading indicators
- [ ] Add proper code-block syntax highlighting
- [ ] Write vitest tests for chat UI components

## Phase 4: Conversation Management & Configuration
- [x] Create sidebar with conversation list and navigation
- [x] Implement conversation creation and deletion UI
- [x] Finish conversation rename/edit with save mutation
- [x] Create system prompt configuration panel
- [x] Add context window size settings
- [x] Display dynamic context window info in header
- [x] Implement conversation switching with state preservation
- [x] Add visual feedback for active conversation
- [ ] Write vitest tests for conversation management

## Phase 5: Polish & Delivery
- [ ] Implement elegant animations and micro-interactions
- [x] Add comprehensive error handling with user-facing toasts and error states
- [x] Add loading states for all async operations (conversations, messages, settings)
- [ ] Test responsive design on mobile and tablet
- [ ] Verify accessibility (keyboard navigation, focus states)
- [ ] Optimize performance (lazy loading, memoization)
- [x] Create checkpoint for current implementation
