import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useNavigate, useParams } from "react-router-dom";
import Home from "./components/Home";
import Room from "./components/Room";

function HomePage() {
  const navigate = useNavigate();

  return (
    <Home
      onJoin={(roomId) => navigate(`/room/${roomId}`)}
    />
  );
}

function RoomPage() {
  const { roomId } = useParams();

  return <Room roomId={roomId} />;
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
