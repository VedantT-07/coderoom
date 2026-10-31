import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import CodeEditor from "./Editor";

const socket = io("http://127.0.0.1:5000", {
  autoConnect: false,
});

function Room({ roomId }) {
  const [code, setCode] = useState("// Start coding here...");
  const [language, setLanguage] = useState("javascript");
  const [userCount, setUserCount] = useState(0);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    socket.connect();

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("join-room", roomId);
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    socket.on("room-state", (data) => {
      setCode(data.code);
      setLanguage(data.language);
    });

    socket.on("code-update", (newCode) => {
      setCode(newCode);
    });

    socket.on("user-count", (data) => {
      setUserCount(data.count);
    });
    socket.on("language-update", (newLanguage) => {
        setLanguage(newLanguage);
    });
    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("room-state");
      socket.off("code-update");
      socket.off("user-count");
      socket.off("language-update");
      socket.disconnect();
    };
  }, [roomId]);

  const handleCodeChange = (newCode) => {
    setCode(newCode);
    socket.emit("code-change", newCode);
  };

  return (
    <div>
      <h2>CodeRoom: {roomId}</h2>

      <p>
        {connected ? "Connected" : "Connecting..."}
        {" | "}
        Participants: {userCount}
      </p>

      <select
        value={language}
        onChange={(e) => {
            const newLanguage = e.target.value;
            setLanguage(newLanguage);
            socket.emit("language-change", newLanguage);
        }}
      >
        <option value="javascript">JavaScript</option>
        <option value="python">Python</option>
        <option value="java">Java</option>
        <option value="cpp">C++</option>
      </select>

      <CodeEditor
        code={code}
        onChange={handleCodeChange}
        language={language}
      />
    </div>
  );
}

export default Room;
