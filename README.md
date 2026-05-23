# 🧪 Browser-Based Coding Sandbox

A full-stack, browser-based developer environment for writing, executing, and previewing code in real-time — no local setup required. Built on the MERN stack with an isolated, folder-aware in-browser execution sandbox.

---

## 🏗️ Architecture Overview

This application uses a hybrid architecture to balance robust state management with fast code execution.

**1. Frontend — React + Vite**
- 3-panel split layout (`react-split`) with a File Explorer, Code Editor (`@monaco-editor/react`), and Live Preview
- Handles file state management and debounced auto-saving to the backend

**2. Backend — Node.js + Express + MongoDB**
- RESTful API (`GET`, `POST`, `PUT`, `DELETE`) to persist project state across sessions
- Files stored hierarchically using relative paths, allowing full file tree reconstruction on the client

**3. Execution Sandbox — Client-Side Compiler**
- User code is compiled entirely in the browser for near real-time updates
- HTML, CSS, and JS are combined in memory and injected into a sandboxed `<iframe>` via `srcDoc`, enabling fully functional real-time live previews

---

## 🤖 AI Workflow Strategy

A multi-model AI strategy was used to accelerate delivery while maintaining code quality:

| Model | Role |
|---|---|
| **Gemini 2.5 Pro** | Designed core MERN architecture, database schema, and folder-isolated client-side compiler logic using extended reasoning |
| **Claude Sonnet** | Generated the polished IDE layout using `react-split` and custom SVGs, implemented multi-level folder structure, and added layout stretch fixes |

**Prompt Engineering Approach:** Constraint-based prompting with exact API endpoints and database schemas provided to the AI, ensuring generated frontend code integrated seamlessly with the existing backend.

---

## ⚖️ Technical Tradeoffs

**In-Browser Execution vs. Containerized Backend**
Running code in an `iframe` is fast but limits execution to browser-compatible JavaScript. Chosen over Docker containers because real-time updates provide a vastly superior developer workflow for a browser-first assessment environment.

**ES Modules via CDN vs. Webpack Bundling**
Compiling NPM packages natively in the browser is complex. Instead, regular expressions dynamically rewrite bare imports to fetch from `esm.sh`, allowing users to use external npm packages instantly without a bundler.

---

## 🚧 Known Limitations

- **Security:** The `iframe` uses the `sandbox` attribute, but executing user-generated code still carries XSS risks.
- **Module Resolution:** Supports single-file script execution and CDN imports, but not deeply nested internal path resolution (e.g. importing `FileB.js` into `FileA.js`).
- **Single Session:** The current schema saves one global project state. To scale, the schema would need `userId` or `sessionId` relations to support multiple concurrent users.

---

## 🚀 Setup & Installation

**Prerequisites:** MongoDB running locally on port `27017`

**1. Start the Backend**

```bash
cd server
npm install
npm run dev
# Runs on http://localhost:5000
```

**2. Start the Frontend**

```bash
cd client
npm install react-split @monaco-editor/react axios
npm run dev
# Runs on http://localhost:5173
```
