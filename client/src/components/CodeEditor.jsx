import { useCallback, useEffect, useRef } from "react";
import Editor from "@monaco-editor/react";
import { MonacoBinding } from "y-monaco";

function CodeEditor({ doc, provider, language }) {
    const bindingRef = useRef(null);

    const bindEditor = useCallback((editor) => {
        if (doc && provider && editor.getModel()) {
            bindingRef.current?.destroy();
            bindingRef.current = new MonacoBinding(
                doc.getText("monaco"),
                editor.getModel(),
                new Set([editor]),
                provider.awareness,
            );
        }
    }, [doc, provider]);

    useEffect(() => () => {
        bindingRef.current?.destroy();
        bindingRef.current = null;
    }, [doc, provider]);

    return (
        <div className="editor-frame">
            <Editor
                height="100%"
                defaultLanguage={language}
                language={language}
                theme="vs-dark"
                onMount={bindEditor}
                options={{
                    automaticLayout: true,
                    minimap: { enabled: false },
                    fontSize: 14,
                    fontFamily: "'JetBrains Mono', 'Cascadia Code', monospace",
                    lineNumbers: "on",
                    scrollBeyondLastLine: false,
                    padding: { top: 20, bottom: 20 },
                    wordWrap: "on",
                    renderLineHighlight: "gutter",
                    smoothScrolling: true,
                    cursorBlinking: "smooth",
                }}
            />
        </div>
    );
}

export default CodeEditor;