import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import * as Y from "yjs";
import { WebsocketProvider } from "y-websocket";
import CodeEditor from "./Editor";

const socket = io(`http://${window.location.hostname}:5000`, {
  autoConnect: false,
});

function Room({ roomId, username }) {
  const [language, setLanguage] = useState("javascript");
  const [participants, setParticipants] = useState([]);
  const [connected, setConnected] = useState(false);
  const [copied, setCopied] = useState(false);
  const [collaboration, setCollaboration] = useState(null);

  // Create a Yjs document and connect it to the WebSocket server.
  useEffect(() => {
    const ydoc = new Y.Doc();

    const provider = new WebsocketProvider(
      `ws://${window.location.hostname}:1234`,
      `coderoom-${roomId}`,
      ydoc
    );

    let initialized = false;

    const handleStatus = (event) => {
      console.log("Yjs status:", event.status, "Room:", roomId);
    };

    const handleSync = (isSynced) => {
      console.log("Yjs synced:", isSynced, "Room:", roomId);

      if (!isSynced || initialized) return;

      const yText = ydoc.getText("coderoom-code");

      if (yText.length === 0) {
        yText.insert(0, "// Start coding here...");
      }

      initialized = true;

      setCollaboration({ ydoc, provider });
    };

    provider.on("status", handleStatus);
    provider.on("sync", handleSync);

    return () => {
      provider.off("status", handleStatus);
      provider.off("sync", handleSync);

      provider.destroy();
      ydoc.destroy();
    };
  }, [roomId]); 

  // Keep Socket.IO for room membership and participant presence.
  useEffect(() => {
    socket.on("connect", () => {
      setConnected(true);
      socket.emit("join-room", { roomId, username });
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    socket.on("room-state", (data) => {
      setLanguage(data.language);
    });

    socket.on("language-update", (newLanguage) => {
      setLanguage(newLanguage);
    });

    socket.on("room-users", (users) => {
      setParticipants(users);
    });

    socket.connect();

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("room-state");
      socket.off("language-update");
      socket.off("room-users");
      socket.disconnect();
    };
  }, [roomId, username]);

  const handleLanguageChange = (e) => {
    const newLanguage = e.target.value;
    setLanguage(newLanguage);
    socket.emit("language-change", newLanguage);
  };

  const copyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Could not copy the invite link.");
    }
  };

  return (
    <div className="workspace">
      <header className="workspace-header">
        <div className="brand">
          <span className="brand-icon">&lt;/&gt;</span>
          <h2>CodeRoom</h2>
        </div>

        <div className="room-info">
          <span className="room-label">ROOM</span>
          <span className="room-id">{roomId}</span>
          <button className="copy-button" onClick={copyInviteLink}>
            {copied ? "Copied!" : "Copy invite link"}
          </button>
        </div>

        <div className="connection-status">
          <span className={`status-dot ${connected ? "online" : ""}`} />
          {connected ? "Connected" : "Connecting..."}
        </div>
      </header>

      <div className="workspace-body">
        <aside className="sidebar">
          <h3>Participants</h3>
          <p className="participant-count">
            {participants.length} in this room
          </p>

          <div className="participant-list">
            {participants.map((participant) => (
              <div key={participant.id} className="participant">
                <span className="avatar">
                  {participant.username.charAt(0).toUpperCase()}
                </span>

                <span className="participant-name">
                  {participant.username}
                  {participant.id === socket.id && (
                    <small> You</small>
                  )}
                </span>
              </div>
            ))}
          </div>
        </aside>

        <main className="editor-workspace">
          <div className="editor-toolbar">
            <span className="file-name">main.js</span>

            <select
              className="language-select"
              value={language}
              onChange={handleLanguageChange}
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
            </select>
          </div>

          <div className="editor-container">
            {collaboration ? (
              <CodeEditor
                language={language}
                ydoc={collaboration.ydoc}
                provider={collaboration.provider}
              />
            ) : (
              <p>Connecting collaborative editor...</p>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default Room;
