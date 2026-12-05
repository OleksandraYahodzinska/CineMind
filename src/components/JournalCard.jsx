import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Paper } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';

export default function JournalCard({ movie, watchDate, onToggle }) {
  const navigate = useNavigate();
  
  // Локальний стан для миттєвої анімації
  const [localWatched, setLocalWatched] = useState(movie.status === 'watched');
  const [isAnimating, setIsAnimating] = useState(false);

  const handleToggleClick = (e) => {
    e.stopPropagation();
    if (isAnimating) return;

    setIsAnimating(true);
    setLocalWatched(!localWatched);

    setTimeout(() => {
      onToggle();
    }, 350); 
  };

  return (
    <Box sx={{ mb: 3, opacity: isAnimating ? 0.8 : 1, transition: 'opacity 0.3s' }}>
      <Typography variant="body2" sx={{ color: '#aaa', mb: 1, fontWeight: 500 }}>{watchDate}</Typography>
      <Paper 
        elevation={0} onClick={() => navigate(`/movie/${movie.id}`)}
        sx={{ backgroundColor: '#1E1E1E', borderRadius: '16px', overflow: 'hidden', cursor: 'pointer', display: 'flex', p: 2, gap: 2, border: '1px solid rgba(255, 255, 255, 0.05)', transition: 'transform 0.2s', '&:hover': { transform: 'scale(1.01)' } }}
      >
        <Box sx={{ width: '100px', height: '150px', borderRadius: '8px', backgroundImage: `url(${movie.poster})`, backgroundSize: 'cover', backgroundPosition: 'center', flexShrink: 0 }} />

        <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.5 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>{movie.title}</Typography>
            <Box sx={{ backgroundColor: '#121212', borderRadius: '6px', px: 1, py: 0.3, display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <StarIcon sx={{ color: '#D53500', fontSize: 14 }} />
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#fff' }}>{movie.rating}</Typography>
            </Box>
          </Box>

          <Typography variant="caption" sx={{ color: '#888', mb: 1.5 }}>{movie.year} • {movie.type}</Typography>
          <Typography variant="body2" sx={{ color: '#ccc', mb: 'auto', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {movie.moments && movie.moments.length > 0 ? `${movie.moments.length} moments saved` : "Info...."}
          </Typography>

          <Box 
            onClick={handleToggleClick} 
            sx={{ backgroundColor: '#2A201A', borderRadius: '20px', p: '4px 6px 4px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2, cursor: 'pointer' }}
          >
            <Typography variant="caption" sx={{ fontWeight: 600, color: localWatched ? '#D53500' : '#ccc' }}>
              {localWatched ? 'Watched' : 'Unwatched'}
            </Typography>
            
            <Box sx={{ backgroundColor: 'rgba(255, 151, 116, 0.4)', borderRadius: '16px', width: '42px', height: '24px', display: 'flex', alignItems: 'center', p: '2px', position: 'relative' }}>
              <Box sx={{ 
                width: 20, height: 20, borderRadius: '50%', backgroundColor: '#fff', display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'absolute', left: '2px',
                transform: localWatched ? 'translateX(18px)' : 'translateX(0)', transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
              }}>
                {localWatched ? <CheckIcon sx={{ color: '#FF9774', fontSize: 14, fontWeight: 'bold' }} /> : <CloseIcon sx={{ color: '#FF9774', fontSize: 14, fontWeight: 'bold' }} />}
              </Box>
            </Box>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}