import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Login from './pages/Login';
import Register from './pages/Register';
import Watchlist from './pages/Watchlist';
import Journal from './pages/Journal';
import MovieDetails from './pages/MovieDetails';
import AIDetective from './pages/AIDetective';
import Profile from './pages/Profile';

import MainLayout from './layout/MainLayout';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/" element={<MainLayout />}>
          <Route index element={<Watchlist />} /> 
          <Route path="journal" element={<Journal />} />
          <Route path="movie/:id" element={<MovieDetails />} />
          <Route path="ai-detective" element={<AIDetective />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;