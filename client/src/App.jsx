import { useState, useEffect, useRef, useCallback } from "react";
import Split from "react-split";
import Editor from "@monaco-editor/react";
import {
  getFiles,
  createFile,
  updateFile,
  deleteFile,
} from "./api";
import "./App.css";

// ─── Icons (inline SVGs) ──────────────────────────────────────────────────────
const Icon = {
  File: () => (
    <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="icon">
      <path d="M9 1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V5L9 1z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/>
      <path d="M9 1v4h4" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/>
    </svg>
  ),
  Folder: ({ open }) => (
    <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="icon">
      <path d={open
        ? "M1 4a1 1 0 0 1 1-1h4l2 2h6a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V4z"
        : "M1 4a1 1 0 0 1 1-1h4l2 2h6a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V4z"
      } stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" fill={open ? "rgba(250,189,47,0.15)" : "none"}/>
    </svg>
  ),
  Plus: () => (
    <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="icon">
      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  FolderPlus: () => (
    <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="icon">
      <path d="M1 4a1 1 0 0 1 1-1h4l2 2h6a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V4z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/>
      <path d="M8 7v4M6 9h4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
    </svg>
  ),
  Trash: () => (
    <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="icon">
      <path d="M2 4h12M5 4V2h6v2M6 7v5M10 7v5M3 4l1 9a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1l1-9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  ChevronRight: () => (
    <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="icon-xs">
      <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  ChevronDown: () => (
    <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="icon-xs">
      <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  Close: () => (
    <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="icon-xs">
      <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  Globe: () => (
    <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="icon">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.2"/>
      <path d="M2 8h12M8 2c-2 2-2 8 0 12M8 2c2 2 2 8 0 12" stroke="currentColor" strokeWidth="1.2"/>
    </svg>
  ),
};

const getLang = (filename = "") => {
  const ext = filename.split(".").pop()?.toLowerCase();
  const map = { js: "javascript", jsx: "javascript", ts: "typescript", tsx: "typescript", css: "css", html: "html", json: "json" };
  return map[ext] || "plaintext";
};

// ─── FileTree Component ───────────────────────────────────────────────────────
function FileTree({ files, activeFile, onSelect, onDelete, onStartCreate, creating, newName, setNewName, handleCreate, inputRef, parentPath = "" }) {
  const [collapsed, setCollapsed] = useState({});

  const folders = files.filter(f => f.type === "folder" && f.path.split("/").slice(0, -1).join("/") === parentPath);
  const fileItems = files.filter(f => f.type === "file" && f.path.split("/").slice(0, -1).join("/") === parentPath);

  const toggle = (path) => setCollapsed(c => ({ ...c, [path]: !c[path] }));

  return (
    <ul className="file-tree">
      {folders.map(folder => {
        const isOpen = !collapsed[folder.path];
        const isCreatingHere = creating && creating.parentPath === folder.path;
        return (
          <li key={folder.path} className="tree-item">
            <div className="tree-row tree-folder" onClick={() => toggle(folder.path)}>
              <span className="tree-arrow">{isOpen ? <Icon.ChevronDown /> : <Icon.ChevronRight />}</span>
              <Icon.Folder open={isOpen} />
              <span className="tree-label">{folder.name}</span>
              
              <div className="panel-actions context-actions">
                <button title="New File" onClick={e => { e.stopPropagation(); onStartCreate("file", folder.path); }}>
                  <Icon.Plus />
                </button>
                <button title="New Folder" onClick={e => { e.stopPropagation(); onStartCreate("folder", folder.path); }}>
                  <Icon.FolderPlus />
                </button>
                <button className="danger" onClick={e => { e.stopPropagation(); onDelete(folder); }} title="Delete folder">
                  <Icon.Trash />
                </button>
              </div>
            </div>
            
            {isOpen && (
              <div className="tree-children">
                {isCreatingHere && (
                  <div className="new-item-row">
                    {creating.type === "file" ? <Icon.File /> : <Icon.Folder open={false} />}
                    <input
                      ref={inputRef}
                      className="new-item-input"
                      value={newName}
                      placeholder={creating.type === "file" ? "filename.js" : "folder-name"}
                      onChange={e => setNewName(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter") handleCreate(); if (e.key === "Escape") onStartCreate(null); }}
                      onBlur={() => { if (!newName) onStartCreate(null); }}
                    />
                  </div>
                )}
                <FileTree 
                  files={files} 
                  activeFile={activeFile} 
                  onSelect={onSelect} 
                  onDelete={onDelete} 
                  onStartCreate={onStartCreate}
                  creating={creating}
                  newName={newName}
                  setNewName={setNewName}
                  handleCreate={handleCreate}
                  inputRef={inputRef}
                  parentPath={folder.path} 
                />
              </div>
            )}
          </li>
        );
      })}
      {fileItems.map(file => (
        <li key={file.path} className={`tree-item ${activeFile?.path === file.path ? "active" : ""}`}>
          <div className="tree-row tree-file" onClick={() => onSelect(file)}>
            <span className="tree-spacer" />
            <Icon.File />
            <span className="tree-label">{file.name}</span>
            <button className="tree-action danger" onClick={e => { e.stopPropagation(); onDelete(file); }} title="Delete file">
              <Icon.Trash />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

// ─── Main App Component ────────────────────────────────────────────────────────
export default function App() {
  const [files, setFiles] = useState([]);
  const [activeFile, setActiveFile] = useState(null);
  const [openTabs, setOpenTabs] = useState([]);
  const [outputDoc, setOutputDoc] = useState("");
  const [autoRun, setAutoRun] = useState(true);
  const [status, setStatus] = useState("");
  const [creating, setCreating] = useState(null);
  const [newName, setNewName] = useState("");
  const saveTimer = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    getFiles()
      .then(res => {
        setFiles(res.data);
        setStatus("Loaded from database");
      })
      .catch(() => setStatus("Could not connect to backend"));
  }, []);

  // ─── FOLDER-ISOLATED LIVE COMPILER ───
  // ─── FOLDER-ISOLATED LIVE COMPILER ───
  const buildIsolatedOutput = useCallback((allFiles, currentActiveFile) => {
    if (!currentActiveFile) return `<!DOCTYPE html><html><body style="background:#0d1117;color:#7d8590;font-family:sans-serif;padding:2rem;text-align:center;"><h3>Select a file to run preview</h3></body></html>`;

    // Extract the active file directory path
    const pathParts = currentActiveFile.path.split("/");
    pathParts.pop(); 
    const currentDirectory = pathParts.join("/");

    // Filter files that belong exclusively to this active directory path
    const scopedFiles = allFiles.filter(f => {
      const parts = f.path.split("/");
      parts.pop();
      return parts.join("/") === currentDirectory;
    });

    const htmlFile = scopedFiles.find(f => f.type === "file" && f.name.toLowerCase().endsWith(".html"));
    const cssFiles = scopedFiles.filter(f => f.type === "file" && f.name.toLowerCase().endsWith(".css"));
    const jsFiles = scopedFiles.filter(f => f.type === "file" && (f.name.toLowerCase().endsWith(".js") || f.name.toLowerCase().endsWith(".jsx")));

    // Helper to rewrite bare imports to esm.sh CDN packages
    const processJsContent = (jsContent) => {
      if (!jsContent) return "";
      return jsContent.replace(
        /import\s+(.*?)\s+from\s+['"](.*?)['"]/g,
        (match, imports, pkg) => {
          if (pkg.startsWith(".") || pkg.startsWith("/") || pkg.startsWith("http")) return match;
          return `import ${imports} from 'https://esm.sh/${pkg}'`;
        }
      );
    };

    const css = cssFiles.map(f => f.content || "").join("\n");
    // Process all JS files through our CDN rewriter
    const js = jsFiles.map(f => processJsContent(f.content)).join("\n");

    const compiledScript = `
      <script type="module">
        ${js}
      </script>
    `;

    if (!htmlFile) {
      return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{font-family:sans-serif;padding:1rem;background:#0d1117;color:#e6edf3;}${css}</style></head><body><div id="root"></div>${compiledScript}</body></html>`;
    }

    let html = htmlFile.content || "";
    const cssTag = `<style>${css}</style>`;

    if (html.includes("</head>")) html = html.replace("</head>", `${cssTag}</head>`);
    else html = cssTag + html;
    
    if (html.includes("</body>")) html = html.replace("</body>", `${compiledScript}</body>`);
    else html = html + compiledScript;

    return html;
  }, []);

  // Trigger output generation whenever files or active selection changes
  useEffect(() => {
    if (autoRun) {
      setOutputDoc(buildIsolatedOutput(files, activeFile));
    }
  }, [files, activeFile, autoRun, buildIsolatedOutput]);

  useEffect(() => {
    if (creating && inputRef.current) inputRef.current.focus();
  }, [creating]);

  const openFile = (file) => {
    setActiveFile(file);
    setOpenTabs(prev => prev.find(t => t.path === file.path) ? prev : [...prev, file]);
  };

  const closeTab = (e, file) => {
    e.stopPropagation();
    const next = openTabs.filter(t => t.path !== file.path);
    setOpenTabs(next);
    if (activeFile?.path === file.path) setActiveFile(next[next.length - 1] || null);
  };

  const handleEditorChange = useCallback((value) => {
    if (!activeFile) return;
    const updated = { ...activeFile, content: value };
    setActiveFile(updated);
    setFiles(prev => prev.map(f => f.path === updated.path ? updated : f));
    setOpenTabs(prev => prev.map(t => t.path === updated.path ? updated : t));

    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      try {
        await updateFile({ path: updated.path, content: value });
        setStatus("Saved ✓");
        setTimeout(() => setStatus(""), 2000);
      } catch {
        setStatus("Save failed");
      }
    }, 800);
  }, [activeFile]);

  const onStartCreate = (type, parentPath = "") => {
    if (!type) {
      setCreating(null);
      setNewName("");
    } else {
      setCreating({ type, parentPath });
      setNewName("");
    }
  };

  const handleCreate = async () => {
    if (!newName.trim() || !creating) return;
    const parentPath = creating.parentPath || "";
    const path = parentPath ? `${parentPath}/${newName.trim()}` : newName.trim();
    
    let defaultContent = "";
    if (creating.type === "file") {
      if (newName.toLowerCase().endsWith(".html")) defaultContent = '<div id="root"></div>';
      else if (newName.toLowerCase().endsWith(".css")) defaultContent = "/* Style here */";
      else defaultContent = "// Write script here\n";
    }

    const data = { name: newName.trim(), path, type: creating.type, content: defaultContent };
    try {
      const res = await createFile(data);
      setFiles(prev => [...prev, res.data]);
      setCreating(null);
      setNewName("");
      if (data.type === "file") openFile(res.data);
    } catch {
      setStatus("Error creating item");
    }
  };

  const handleDelete = async (file) => {
    if (!confirm(`Delete "${file.name}" and all contents?`)) return;
    try {
      await deleteFile(file.path);
      setFiles(prev => prev.filter(f => !f.path.startsWith(file.path)));
      setOpenTabs(prev => prev.filter(t => !t.path.startsWith(file.path)));
      if (activeFile?.path.startsWith(file.path)) setActiveFile(null);
    } catch {
      setStatus("Delete failed");
    }
  };

  const runOutput = () => setOutputDoc(buildIsolatedOutput(files, activeFile));

  return (
    <div className="ide-root">
      <header className="title-bar">
        <div className="title-logo">
          <span className="logo-bracket">{`</>`}</span>
          <span className="logo-text">CODEBOX</span>
        </div>
        <div className="title-status">{status}</div>
        <div className="title-actions">
          <label className="auto-run-toggle">
            <input type="checkbox" checked={autoRun} onChange={e => setAutoRun(e.target.checked)} />
            <span>Auto-run</span>
          </label>
          <button className="btn-run" onClick={runOutput}>Run</button>
        </div>
      </header>

      <div className="ide-body">
        <Split className="split-horizontal" sizes={[18, 45, 37]} minSize={[140, 200, 200]} gutterSize={4} direction="horizontal">
          {/* ── Explorer ── */}
          <aside className="panel panel-explorer">
            <div className="panel-header">
              <span className="panel-title">EXPLORER</span>
              <div className="panel-actions">
                <button title="New File at Root" onClick={() => onStartCreate("file", "")}>
                  <Icon.Plus />
                </button>
                <button title="New Folder at Root" onClick={() => onStartCreate("folder", "")}>
                  <Icon.FolderPlus />
                </button>
              </div>
            </div>
            <div className="explorer-body">
              {creating && creating.parentPath === "" && (
                <div className="new-item-row">
                  {creating.type === "file" ? <Icon.File /> : <Icon.Folder open={false} />}
                  <input
                    ref={inputRef}
                    className="new-item-input"
                    value={newName}
                    placeholder={creating.type === "file" ? "filename.js" : "folder-name"}
                    onChange={e => setNewName(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter") handleCreate(); if (e.key === "Escape") onStartCreate(null); }}
                    onBlur={() => { if (!newName) onStartCreate(null); }}
                  />
                </div>
              )}
              <FileTree
                files={files}
                activeFile={activeFile}
                onSelect={openFile}
                onDelete={handleDelete}
                onStartCreate={onStartCreate}
                creating={creating}
                newName={newName}
                setNewName={setNewName}
                handleCreate={handleCreate}
                inputRef={inputRef}
                parentPath=""
              />
              {files.length === 0 && !creating && (
                <p className="empty-hint">No files yet.<br />Click + to create one.</p>
              )}
            </div>
          </aside>

          {/* ── Editor ── */}
          <section className="panel panel-editor">
            <div className="panel-header tabs-header">
              {openTabs.map(tab => (
                <button key={tab.path} className={`tab ${activeFile?.path === tab.path ? "tab-active" : ""}`} onClick={() => setActiveFile(tab)}>
                  <span className="tab-lang-dot" data-lang={getLang(tab.name)} />
                  <span>{tab.name}</span>
                  <span className="tab-close" onClick={e => closeTab(e, tab)}><Icon.Close /></span>
                </button>
              ))}
              {openTabs.length === 0 && <span className="panel-title" style={{ marginLeft: "1rem" }}>EDITOR</span>}
            </div>
            <div className="editor-wrap">
              {activeFile ? (
                <Editor
                  key={activeFile.path}
                  height="100%"
                  language={getLang(activeFile.name)}
                  value={activeFile.content || ""}
                  onChange={handleEditorChange}
                  theme="vs-dark"
                  options={{
                    wordWrap: "on",
                    fontSize: 13.5,
                    fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
                    fontLigatures: true,
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    lineNumbers: "on",
                    renderLineHighlight: "line",
                    smoothScrolling: true,
                    cursorBlinking: "expand",
                    cursorSmoothCaretAnimation: "on",
                    tabSize: 2,
                    padding: { top: 12 },
                    overviewRulerLanes: 0,
                  }}
                />
              ) : (
                <div className="editor-placeholder">
                  <div className="placeholder-icon">{`</>`}</div>
                  <p>Select a file to start editing</p>
                </div>
              )}
            </div>
          </section>

          {/* ── Preview ── */}
          <section className="panel panel-preview">
            <div className="panel-header">
              <Icon.Globe />
              <span className="panel-title">LIVE OUTPUT</span>
            </div>
            <div className="preview-wrap">
              <iframe title="live-output" srcDoc={outputDoc} sandbox="allow-scripts allow-same-origin" className="preview-iframe" />
            </div>
          </section>
        </Split>
      </div>
    </div>
  );
}