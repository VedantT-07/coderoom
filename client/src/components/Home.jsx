import { useState } from "react";

function Home({ onJoin }) {
  const [roomId, setRoomId] = useState("");

  const createRoom = () => {
    const newRoomId = Math.random()
      .toString(36)
      .substring(2, 9);

    onJoin(newRoomId);
  };

  const joinRoom = () => {
    if (!roomId.trim()) return;
    onJoin(roomId.trim());
  };

  return (
    <div className="home">
      <h1>CodeRoom</h1>

      <p>
        A shared space to code together.
      </p>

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

        <button onClick={joinRoom}>
          Join Room
        </button>
      </div>
    </div>
  );
}

export default Home;
