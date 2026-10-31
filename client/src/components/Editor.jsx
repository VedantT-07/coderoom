import Editor from "@monaco-editor/react";

function CodeEditor({ code, onChange, language }) {
  return (
    <Editor
      height="80vh"
      theme="vs-dark"
      language={language}
      value={code}
      onChange={(value) => onChange(value ?? "")}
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
