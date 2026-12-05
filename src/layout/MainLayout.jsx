import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { 
  Box, AppBar, Toolbar, Typography, Avatar, 
  BottomNavigation, BottomNavigationAction, Paper 
} from '@mui/material';

import MovieIcon from '@mui/icons-material/MovieCreationOutlined';
import BookIcon from '@mui/icons-material/MenuBookOutlined';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesomeOutlined';
import PersonIcon from '@mui/icons-material/Person'; 
import { mockMovies } from '../mockData';
import { translations } from '../translations';

export default function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [movies, setMovies] = useState(mockMovies);
  const [lang, setLang] = useState('en');
  const t = translations[lang];

  const toggleMovieStatus = (id) => {
    setMovies(prevMovies => prevMovies.map(movie => {
      if (movie.id !== id) return movie;
      const nextStatus = movie.status === 'watched' ? 'plan_to_watch' : 'watched';
      return {
        ...movie,
        status: nextStatus,
        // Записуємо реальну дату перегляду в момент натискання Watched
        watchedAt: nextStatus === 'watched' ? new Date().toISOString() : null,
      };
    }));
  };

  const addMovie = (newMovie) => {
    setMovies(prev => {
      if (prev.some(m => m.id === newMovie.id)) return prev;
      return [newMovie, ...prev];
    });
  };

  const removeMovie = (id) => {
    setMovies(prev => prev.filter(m => m.id !== id));
  };

  const addMoment = (movieId, newMoment) => {
    setMovies(prev => prev.map(m => {
      if (m.id === movieId) {
        return { ...m, moments: [...(m.moments || []), newMoment] };
      }
      return m;
    }));
  };

  const editMoment = (movieId, updatedMoment) => {
    setMovies(prev => prev.map(m => {
      if (m.id === movieId) {
        return { ...m, moments: m.moments.map(mom => mom.id === updatedMoment.id ? updatedMoment : mom) };
      }
      return m;
    }));
  };

  const deleteMoment = (movieId, momentId) => {
    setMovies(prev => prev.map(m => {
      if (m.id === movieId) {
        return { ...m, moments: m.moments.filter(mom => mom.id !== momentId) };
      }
      return m;
    }));
  };

  // РОЗУМНЕ ВИЗНАЧЕННЯ АКТИВНОЇ ВКЛАДКИ
  let currentTab = 0; 
  
  if (location.pathname.includes('/journal')) currentTab = 1;
  else if (location.pathname.includes('/ai-detective')) currentTab = 2;
  else if (location.pathname.includes('/profile')) currentTab = 3;
  else if (location.pathname.includes('/movie/')) {
    const movieId = location.pathname.split('/movie/')[1];
    const currentMovie = movies.find(m => m.id === movieId);
    if (currentMovie && currentMovie.status === 'watched') {
      currentTab = 1; 
    } else {
      currentTab = 0; 
    }
  }

  return (
    <Box sx={{ 
      minHeight: '100vh',
      position: 'relative',
      backgroundColor: '#121212', 
      backgroundImage: 'url(/film-bg.jpg)', 
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed',
    }}>
      
      <Box sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(18, 18, 18, 0.85)', 
        backdropFilter: 'blur(8px)',
        zIndex: 0,
      }} />

      <Box sx={{ 
        position: 'relative',
        zIndex: 1,
        pb: 10, 
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column'
      }}>
        
        <AppBar position="sticky" elevation={0} sx={{ 
          backgroundColor: '#121212', 
          borderBottom: '1px solid #222',
          pt: 1, 
          pb: 1, 
          zIndex: 1100,
          width: '100%' 
        }}>
          <Toolbar sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            px: 2,
            maxWidth: '800px', 
            width: '100%',
            margin: '0 auto' 
          }}>
            
            {/* ПЕРЕМИКАЧ МОВ */}
            <Box sx={{ flex: 1, display: 'flex', justifyContent: 'flex-start' }}>
              <Box sx={{ 
                display: 'flex', 
                backgroundColor: '#1A1A1C', 
                borderRadius: '10px', 
                p: '3px', 
                alignItems: 'center',
                width: 'fit-content'
              }}>
                <Typography 
                  onClick={() => setLang('ua')}
                  sx={{ 
                    px: 1, 
                    py: 0.3, 
                    fontSize: '0.7rem', 
                    fontWeight: 700, 
                    cursor: 'pointer',
                    borderRadius: '8px',
                    backgroundColor: lang === 'ua' ? '#D53500' : 'transparent',
                    color: lang === 'ua' ? '#fff' : '#D53500',
                    transition: '0.2s'
                  }}
                >
                  UA
                </Typography>
                <Typography 
                  onClick={() => setLang('en')}
                  sx={{ 
                    px: 1, 
                    py: 0.3, 
                    fontSize: '0.7rem', 
                    fontWeight: 700, 
                    cursor: 'pointer',
                    borderRadius: '8px',
                    backgroundColor: lang === 'en' ? '#D53500' : 'transparent',
                    color: lang === 'en' ? '#fff' : '#D53500',
                    transition: '0.2s'
                  }}
                >
                  EN
                </Typography>
              </Box>
            </Box>
            
            <Typography variant="h6" sx={{ 
              color: '#D53500', 
              fontWeight: 700, 
              letterSpacing: '0.5px',
              flex: 1,
              textAlign: 'center' 
            }}>
              CineMind
            </Typography>

            <Box sx={{ flex: 1, display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
              <Avatar 
                alt="Profile" 
                src="https://i.pravatar.cc/150?img=47" 
                sx={{ 
                  width: 34, 
                  height: 34, 
                  cursor: 'pointer', 
                  '&:hover': { opacity: 0.8 } 
                }} 
                onClick={() => navigate('/profile')} 
              />
            </Box>
            
          </Toolbar>
        </AppBar>

        <Box component="main" sx={{ 
          p: 2, 
          flexGrow: 1, 
          maxWidth: '1000px', 
          width: '100%',
          margin: '0 auto',
          display: 'flex', 
          flexDirection: 'column',
          alignItems: 'center'
        }}>
          <Box sx={{ width: '100%' }}> 
            <Outlet context={{ movies, toggleMovieStatus, addMovie, removeMovie, addMoment, editMoment, deleteMoment, lang, t }} />
          </Box>
        </Box>

        <Paper sx={{ 
          position: 'fixed', 
          bottom: 0, 
          left: 0, 
          right: 0, 
          width: '100%', 
          backgroundColor: '#121212', 
          borderTop: '1px solid #222',
          borderRadius: 0, 
          zIndex: 1100
        }} elevation={0}>
          <BottomNavigation
            showLabels
            value={currentTab}
            onChange={(event, newValue) => {
              if (newValue === 0) navigate('/');
              if (newValue === 1) navigate('/journal');
              if (newValue === 2) navigate('/ai-detective');
              if (newValue === 3) navigate('/profile');
            }}
            sx={{ 
              backgroundColor: 'transparent', 
              height: '72px',
              maxWidth: '800px', 
              margin: '0 auto', 
              '& .MuiBottomNavigationAction-root': {
                minWidth: 'auto',
                padding: '6px 0',
              }
            }}
          >
            {[
              { label: t.nav.watchlist, icon: <MovieIcon /> },
              { label: t.nav.journal, icon: <BookIcon /> },
              { label: t.nav.aiDetective, icon: <AutoAwesomeIcon /> },
              { label: t.nav.profile, icon: <PersonIcon /> }
            ].map((item, index) => (
              <BottomNavigationAction 
                key={index}
                label={item.label} 
                icon={item.icon} 
                sx={{ 
                  '& .MuiBottomNavigationAction-label': { 
                    fontSize: '0.7rem', 
                    mt: 0.5,
                    opacity: currentTab === index ? 1 : 0.7 
                  },
                  ...(currentTab === index && {
                     '& .MuiSvgIcon-root': {
                        backgroundColor: '#31261E', 
                        borderRadius: '20px', 
                        padding: '4px 16px', 
                        width: '56px',
                        height: '32px',
                        boxSizing: 'border-box'
                     }
                  })
                }} 
              />
            ))}
          </BottomNavigation>
        </Paper>

      </Box>
    </Box>
  );
}