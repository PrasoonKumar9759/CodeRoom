
import { useEffect, useRef } from "react";
import Editor from "@monaco-editor/react";

import * as Y from "yjs";
import { WebsocketProvider } from "y-websocket";
import { MonacoBinding } from "y-monaco";

const CodeEditor = ({ roomId, language }) => {

    const editorRef = useRef(null);
    const modelRef = useRef(null);

    const ydocRef = useRef(null);
    const providerRef = useRef(null);
    const bindingRef = useRef(null);

    const attachBinding = () => {

        if (
            !editorRef.current ||
            !modelRef.current ||
            !ydocRef.current ||
            !providerRef.current ||
            bindingRef.current
        ) {
            return;
        }

        const ytext = ydocRef.current.getText("monaco");

        bindingRef.current = new MonacoBinding(
            ytext,
            modelRef.current,
            new Set([editorRef.current]),
            providerRef.current.awareness
        );
    };

    useEffect(() => {

        const ydoc = new Y.Doc();

        const provider = new WebsocketProvider(
            "ws://localhost:1234",
            `coderoom-${roomId}`,
            ydoc
        );

        ydocRef.current = ydoc;
        providerRef.current = provider;

        provider.on("status", ({ status }) => {
            console.log("Yjs connection:", status);
        });

        attachBinding();

        return () => {

            bindingRef.current?.destroy();
            bindingRef.current = null;

            provider.destroy();
            ydoc.destroy();

            providerRef.current = null;
            ydocRef.current = null;
        };

    }, [roomId]);

    const handleEditorMount = (editor) => {

        editorRef.current = editor;
        modelRef.current = editor.getModel();

        attachBinding();
    };

    return (
        <div className="w-full">

            <Editor
                height="70vh"
                language={language === "c++" ? "cpp" : language}
                theme="vs-dark"
                onMount={handleEditorMount}
                options={{
                    fontSize: 15,
                    minimap: {
                        enabled: false
                    },
                    automaticLayout: true,
                    scrollBeyondLastLine: false,
                    wordWrap: "on"
                }}
            />

        </div>
    );
};

export default CodeEditor;
