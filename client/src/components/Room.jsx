import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import CodeEditor from "./Editor";

const socket = io("http://127.0.0.1:5000", {
  autoConnect: false,
});

function Room({ roomId, username }) {
  const [code, setCode] = useState("// Start coding here...");
  const [language, setLanguage] = useState("javascript");
  const [participants, setParticipants] = useState([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    socket.connect();

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("join-room", { roomId, username });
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

    socket.on("room-users", (users) => {
      setParticipants(users);
    });
    socket.on("language-update", (newLanguage) => {
        setLanguage(newLanguage);
    });
    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("room-state");
      socket.off("code-update");
      socket.off("room-users");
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
      </p>

      <div className="participants">
        <h3>Participants ({participants.length})</h3>

        {participants.map((participant) => (
          <div key={participant.id} className="participant">
            <span className="avatar">
              {participant.username.charAt(0).toUpperCase()}
            </span>

            <span>{participant.username}</span>

            {participant.id === socket.id && (
              <small>(You)</small>
            )}
          </div>
        ))}
      </div>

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
