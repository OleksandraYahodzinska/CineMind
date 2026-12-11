import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Box, Typography, TextField, Button, InputAdornment, IconButton, Paper, Alert, CircularProgress
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import MovieIcon from '@mui/icons-material/MovieCreationOutlined';
import { supabase } from '../utils/supabaseClient';

export default function Register() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !email.trim() || password.length < 6) {
      setError('Fill in all fields. Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (data.user) {
        const cleanHandle = '@' + fullName.trim().toLowerCase().replace(/[^a-z0-9]/g, '_') || '@cinemind_user';
        await supabase.from('profiles').upsert({
          id: data.user.id,
          name: fullName.trim(),
          handle: cleanHandle,
          avatar_url: '',
          preferences: {
            favoriteGenres: ['Sci-Fi', 'Mystery'],
            autoSpeak: false,
            hideSpoilers: true,
          },
        });
      }

      navigate('/');
    } catch (err) {
      setError('Registration failed. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      justifyContent: 'center', alignItems: 'center',
      backgroundImage: 'url(/film-bg.jpg)', backgroundSize: 'cover', backgroundPosition: 'center',
      position: 'relative', p: 2
    }}>
      <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(10, 10, 10, 0.75)', backdropFilter: 'blur(10px)', zIndex: 0 }} />

      <Paper elevation={0} sx={{
        position: 'relative', zIndex: 1, width: '100%', maxWidth: '400px',
        backgroundColor: 'rgba(30, 30, 30, 0.6)', backdropFilter: 'blur(20px)',
        borderRadius: '24px', border: '1px solid rgba(255, 255, 255, 0.1)',
        p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center'
      }}>
        <Box sx={{ backgroundColor: 'primary.main', p: 1, borderRadius: '12px', mb: 1 }}>
          <MovieIcon sx={{ color: '#fff', fontSize: 28 }} />
        </Box>
        <Typography variant="subtitle1" sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: 1, mb: 1 }}>
          CineMind
        </Typography>

        <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>
          Welcome
        </Typography>

        {error && (
          <Alert severity="error" sx={{ width: '100%', mb: 2, borderRadius: '12px' }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleRegister} sx={{ width: '100%' }}>
          <Typography variant="caption" sx={{ color: '#888', ml: 1 }}>Full name</Typography>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Enter your full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: '12px', backgroundColor: '#1A1A1C' } }}
          />

          <Typography variant="caption" sx={{ color: '#888', ml: 1 }}>Email</Typography>
          <TextField
            fullWidth
            variant="outlined"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: '12px', backgroundColor: '#1A1A1C' } }}
          />

          <Typography variant="caption" sx={{ color: '#888', ml: 1 }}>Password</Typography>
          <TextField
            fullWidth
            variant="outlined"
            type={showPassword ? 'text' : 'password'}
            placeholder="Min 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" sx={{ color: '#888' }}>
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{ mb: 4, '& .MuiOutlinedInput-root': { borderRadius: '12px', backgroundColor: '#1A1A1C' } }}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={loading}
            sx={{ py: 1.5, borderRadius: '12px', fontWeight: 700, fontSize: '1rem', mb: 3 }}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign up'}
          </Button>

          <Typography variant="body2" align="center" sx={{ color: '#888' }}>
            Already have an account? <Link to="/login" style={{ color: '#D53500', textDecoration: 'none', fontWeight: 600 }}>Log in</Link>
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}