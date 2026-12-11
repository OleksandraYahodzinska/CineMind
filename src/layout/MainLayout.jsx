import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { 
  Box, AppBar, Toolbar, Typography, Avatar, 
  BottomNavigation, BottomNavigationAction, Paper, CircularProgress 
} from '@mui/material';

import MovieIcon from '@mui/icons-material/MovieCreationOutlined';
import BookIcon from '@mui/icons-material/MenuBookOutlined';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesomeOutlined';
import PersonIcon from '@mui/icons-material/Person'; 
import { translations } from '../translations';
import { supabase } from '../utils/supabaseClient';

const DEFAULT_PREFS = {
  favoriteGenres: ['Sci-Fi', 'Mystery'],
  autoSpeak: false,
  hideSpoilers: true,
};

export default function MainLayout({ session }) {
  const navigate = useNavigate();
  const location = useLocation();
  const userId = session.user.id;

  const [movies, setMovies] = useState([]);
  const [profile, setProfile] = useState({
    name: session.user.user_metadata?.full_name || 'Movie Lover',
    handle: '@cinemind_user',
    avatar_url: '',
  });
  const [prefs, setPrefs] = useState(DEFAULT_PREFS);
  const [loadingData, setLoadingData] = useState(true);

  const [lang, setLang] = useState('en');
  const t = translations[lang];

  useEffect(() => {
    let cancelled = false;

    const loadUserData = async () => {
      setLoadingData(true);
      try {
        const [{ data: profileData }, { data: moviesData }] = await Promise.all([
          supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
          supabase.from('user_movies').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
        ]);

        if (cancelled) return;

        if (profileData) {
          setProfile({
            name: profileData.name || 'Movie Lover',
            handle: profileData.handle || '@cinemind_user',
            avatar_url: profileData.avatar_url || '',
          });
          const loadedPrefs = profileData.preferences || DEFAULT_PREFS;
          setPrefs(loadedPrefs);
          localStorage.setItem('cinemind_prefs', JSON.stringify(loadedPrefs));
        }

        if (moviesData) {
          const formattedMovies = moviesData.map((row) => ({
            ...row.movie_data,
            id: row.movie_id,
            status: row.status,
            watchedAt: row.watched_at,
            aiReflection: row.ai_reflection || '',
            moments: row.moments || [],
          }));
          setMovies(formattedMovies);
        }
      } catch (err) {
        console.error('Error loading user data from Supabase:', err);
      } finally {
        if (!cancelled) setLoadingData(false);
      }
    };

    loadUserData();
    return () => { cancelled = true; };
  }, [userId]);

  const syncMovieToDb = async (movie) => {
    const { error } = await supabase.from('user_movies').upsert({
      user_id: userId,
      movie_id: movie.id,
      status: movie.status,
      watched_at: movie.watchedAt || null,
      ai_reflection: movie.aiReflection || '',
      movie_data: movie,
      moments: movie.moments || [],
    });
    if (error) console.error('Supabase syncMovie error:', error);
  };

  const toggleMovieStatus = (id) => {
    setMovies(prevMovies => prevMovies.map(movie => {
      if (movie.id !== id) return movie;
      const nextStatus = movie.status === 'watched' ? 'plan_to_watch' : 'watched';
      const updated = {
        ...movie,
        status: nextStatus,
        watchedAt: nextStatus === 'watched' ? new Date().toISOString() : null,
      };
      syncMovieToDb(updated);
      return updated;
    }));
  };

  const addMovie = (newMovie) => {
    setMovies(prev => {
      if (prev.some(m => m.id === newMovie.id)) return prev;
      syncMovieToDb(newMovie);
      return [newMovie, ...prev];
    });
  };

  const removeMovie = async (id) => {
    setMovies(prev => prev.filter(m => m.id !== id));
    const { error } = await supabase
      .from('user_movies')
      .delete()
      .eq('user_id', userId)
      .eq('movie_id', id);
    if (error) console.error('Supabase deleteMovie error:', error);
  };

  const addMoment = (movieId, newMoment) => {
    setMovies(prev => prev.map(m => {
      if (m.id === movieId) {
        const updated = { ...m, moments: [...(m.moments || []), newMoment] };
        syncMovieToDb(updated);
        return updated;
      }
      return m;
    }));
  };

  const editMoment = (movieId, updatedMoment) => {
    setMovies(prev => prev.map(m => {
      if (m.id === movieId) {
        const updated = {
          ...m,
          moments: (m.moments || []).map(mom => mom.id === updatedMoment.id ? updatedMoment : mom),
        };
        syncMovieToDb(updated);
        return updated;
      }
      return m;
    }));
  };

  const deleteMoment = (movieId, momentId) => {
    setMovies(prev => prev.map(m => {
      if (m.id === movieId) {
        const updated = {
          ...m,
          moments: (m.moments || []).filter(mom => mom.id !== momentId),
        };
        syncMovieToDb(updated);
        return updated;
      }
      return m;
    }));
  };

  const updateProfile = async (updatedFields) => {
    const nextProfile = { ...profile, ...updatedFields };
    setProfile(nextProfile);
    const { error } = await supabase.from('profiles').upsert({
      id: userId,
      name: nextProfile.name,
      handle: nextProfile.handle,
      avatar_url: nextProfile.avatar_url,
      preferences: prefs,
      updated_at: new Date().toISOString(),
    });
    if (error) console.error('Supabase updateProfile error:', error);
  };

  const updatePreferences = async (nextPrefs) => {
    setPrefs(nextPrefs);
    localStorage.setItem('cinemind_prefs', JSON.stringify(nextPrefs));
    const { error } = await supabase.from('profiles').upsert({
      id: userId,
      name: profile.name,
      handle: profile.handle,
      avatar_url: profile.avatar_url,
      preferences: nextPrefs,
      updated_at: new Date().toISOString(),
    });
    if (error) console.error('Supabase updatePreferences error:', error);
  };

  const uploadAvatar = async (file) => {
    const fileExt = file.name.split('.').pop();
    const filePath = `${userId}/avatar_${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      console.error('Avatar upload error:', uploadError);
      throw uploadError;
    }

    const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
    const publicUrl = data.publicUrl;
    await updateProfile({ avatar_url: publicUrl });
    return publicUrl;
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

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
                alt={profile.name} 
                src={profile.avatar_url || undefined}
                sx={{ 
                  width: 34, 
                  height: 34, 
                  cursor: 'pointer',
                  backgroundColor: '#D53500',
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  '&:hover': { opacity: 0.8 } 
                }} 
                onClick={() => navigate('/profile')} 
              >
                {!profile.avatar_url && (profile.name?.[0]?.toUpperCase() || 'U')}
              </Avatar>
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
          {loadingData ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
              <CircularProgress sx={{ color: '#D53500' }} />
            </Box>
          ) : (
            <Box sx={{ width: '100%' }}> 
              <Outlet context={{
                movies,
                toggleMovieStatus,
                addMovie,
                removeMovie,
                addMoment,
                editMoment,
                deleteMoment,
                profile,
                prefs,
                updateProfile,
                updatePreferences,
                uploadAvatar,
                handleLogout,
                lang,
                t,
              }} />
            </Box>
          )}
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