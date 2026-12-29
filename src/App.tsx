import { Route, Routes } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Scan from './pages/Scan';
import Setup from './pages/Setup';
import Play from './pages/Play';
import Account from './pages/Account';
import NotFound from './pages/NotFound';

export default function App() {
  return <Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/login" element={<Login />} />
    <Route path="/app" element={<Scan />} />
    <Route path="/app/scan" element={<Scan />} />
    <Route path="/app/setup" element={<Setup />} />
    <Route path="/app/play" element={<Play />} />
    <Route path="/account" element={<Account />} />
    <Route path="*" element={<NotFound />} />
  </Routes>;
}
