import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useParams,
} from "react-router-dom";

import Home from "./components/Home";
import Room from "./components/Room";

function HomePage() {
  const navigate = useNavigate();

  const handleJoin = (roomId, username) => {
    sessionStorage.setItem("coderroom-username", username);
    navigate(`/room/${roomId}`);
  };

  return <Home onJoin={handleJoin} />;
}

function RoomPage() {
  const { roomId } = useParams();

  const [username, setUsername] = useState(
    () => sessionStorage.getItem("coderroom-username") || ""
  );

  const [nameInput, setNameInput] = useState("");

  const joinWithName = (e) => {
    e.preventDefault();

    const name = nameInput.trim();
    if (!name) return;

    sessionStorage.setItem("coderroom-username", name);
    setUsername(name);
  };

  if (!username) {
    return (
      <div className="home room-join-screen">
        <h1>Join CodeRoom</h1>
        <p>Enter your name to join room {roomId}</p>

        <form className="room-join-form" onSubmit={joinWithName}>
          <input
            placeholder="Your name"
            maxLength={24}
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
          />

          <button type="submit">Join Room</button>
        </form>
      </div>
    );
  }

  return <Room roomId={roomId} username={username} />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/room/:roomId" element={<RoomPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
