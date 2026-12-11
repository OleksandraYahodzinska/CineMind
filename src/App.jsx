import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { supabase } from './utils/supabaseClient';

import Login from './pages/Login';
import Register from './pages/Register';
import Watchlist from './pages/Watchlist';
import Journal from './pages/Journal';
import MovieDetails from './pages/MovieDetails';
import AIDetective from './pages/AIDetective';
import Profile from './pages/Profile';
import MainLayout from './layout/MainLayout';

function App() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setAuthLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (authLoading) {
    return (
      <Box sx={{
        minHeight: '100vh',
        backgroundColor: '#121212',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}>
        <CircularProgress sx={{ color: '#D53500' }} />
      </Box>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={session ? <Navigate to="/" replace /> : <Login />}
        />
        <Route
          path="/register"
          element={session ? <Navigate to="/" replace /> : <Register />}
        />

        <Route
          path="/"
          element={session ? <MainLayout session={session} /> : <Navigate to="/login" replace />}
        >
          <Route index element={<Watchlist />} />
          <Route path="journal" element={<Journal />} />
          <Route path="movie/:id" element={<MovieDetails />} />
          <Route path="ai-detective" element={<AIDetective />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<Navigate to={session ? '/' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;