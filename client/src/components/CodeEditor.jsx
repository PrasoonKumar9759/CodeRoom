import { useCallback, useEffect, useRef } from "react";
import Editor from "@monaco-editor/react";
import { MonacoBinding } from "y-monaco";

function configureEditorThemes(monaco) {
    monaco.editor.defineTheme("coderoom-dark", {
        base: "vs-dark",
        inherit: true,
        rules: [
            { token: "comment", foreground: "879287", fontStyle: "italic" },
            { token: "keyword", foreground: "B9A6CF" },
            { token: "string", foreground: "A9C89E" },
            { token: "number", foreground: "D0B68A" },
            { token: "type.identifier", foreground: "91B9B0" },
            { token: "entity.name.function", foreground: "A6C0CB" },
            { token: "delimiter", foreground: "B7C0B7" },
        ],
        colors: {
            "editor.background": "#202421",
            "editor.foreground": "#D2D9D2",
            "editorCursor.foreground": "#B5C9A6",
            "editorLineNumber.foreground": "#778078",
            "editorLineNumber.activeForeground": "#C0C9C0",
            "editor.selectionBackground": "#465147",
            "editor.inactiveSelectionBackground": "#384139",
            "editor.lineHighlightBackground": "#272D28",
            "editorWhitespace.foreground": "#363D37",
            "editorIndentGuide.background1": "#343B35",
            "editorIndentGuide.activeBackground1": "#4A544B",
            "editorWidget.background": "#292F2A",
            "editorWidget.border": "#3B443C",
            "editorSuggestWidget.background": "#292F2A",
            "editorSuggestWidget.border": "#3B443C",
            "editorSuggestWidget.selectedBackground": "#394239",
            "editorBracketMatch.background": "#3A443B",
            "editorBracketMatch.border": "#687767",
            "editorOverviewRuler.border": "#202421",
        },
    });
}

function CodeEditor({ doc, provider, language, theme }) {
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
                theme={theme}
                beforeMount={configureEditorThemes}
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