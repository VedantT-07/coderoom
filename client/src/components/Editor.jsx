import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import { MonacoBinding } from "y-monaco";

function CodeEditor({ language, ydoc, provider }) {
  const [editorInstance, setEditorInstance] = useState(null);

  useEffect(() => {
    if (!editorInstance || !ydoc || !provider) return;

    const model = editorInstance.getModel();

    if (!model) return;

    const yText = ydoc.getText("coderoom-code");

    const binding = new MonacoBinding(
      yText,
      model,
      new Set([editorInstance]),
      provider.awareness
    );

    return () => {
      binding.destroy();
    };
  }, [editorInstance, ydoc, provider]);

  return (
    <Editor
      height="80vh"
      theme="vs-dark"
      language={language}
      onMount={(editor) => setEditorInstance(editor)}
      options={{
        minimap: { enabled: false },
        fontSize: 15,
        automaticLayout: true,
        scrollBeyondLastLine: false,
      }}
    />
  );
}

export default CodeEditor;