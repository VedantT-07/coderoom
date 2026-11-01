import { useState } from "react";

function Home({ onJoin }) {
  const [username, setUsername] = useState("");
  const [roomId, setRoomId] = useState("");

  const handleJoin = (id) => {
    const name = username.trim();

    if (!name) {
      alert("Please enter your name");
      return;
    }

    onJoin(id, name);
  };

  const createRoom = () => {
    const newRoomId = Math.random()
      .toString(36)
      .substring(2, 9);

    handleJoin(newRoomId);
  };

  return (
    <div className="home">
      <h1>CodeRoom</h1>
      <p>A shared space to code together.</p>

      <input
        type="text"
        placeholder="Enter your name"
        value={username}
        maxLength={24}
        onChange={(e) => setUsername(e.target.value)}
      />

      <button onClick={createRoom}>
        Create a Room
      </button>

      <div className="join-section">
        <input
          type="text"
          placeholder="Enter Room ID"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
        />

        <button onClick={() => handleJoin(roomId)}>
          Join Room
        </button>
      </div>
    </div>
  );
}

export default Home;
