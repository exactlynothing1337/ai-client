import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ApiTokenProvider } from './context/ApiTokenContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ChatterBlast from './pages/ChatterBlast';
import DreamWeaver from './pages/DreamWeaver';
import MindReader from './pages/MindReader';

export default function App() {
  return (
    <ApiTokenProvider>
      <BrowserRouter>
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/chatterblast" element={<ChatterBlast />} />
            <Route path="/dreamweaver" element={<DreamWeaver />} />
            <Route path="/mindreader" element={<MindReader />} />
          </Routes>
        </main>
      </BrowserRouter>
    </ApiTokenProvider>
  );
}
