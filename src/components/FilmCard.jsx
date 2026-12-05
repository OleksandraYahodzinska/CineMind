import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Paper } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';

export default function FilmCard({ movie, onToggle }) {
  const navigate = useNavigate();
  
  // Локальний стан для миттєвої анімації ДО видалення картки
  const [localWatched, setLocalWatched] = useState(movie.status === 'watched');
  const [isAnimating, setIsAnimating] = useState(false);

  const handleToggleClick = (e) => {
    e.stopPropagation(); // Щоб не спрацював клік по самій картці (не переходило на сторінку фільму)
    if (isAnimating) return; // Захист від подвійного швидкого кліку

    setIsAnimating(true);
    setLocalWatched(!localWatched); // Запускаємо локальну анімацію повзунка

    // Чекаємо 350 мілісекунд (поки закінчиться CSS-анімація), потім викликаємо глобальний перемикач
    setTimeout(() => {
      onToggle();
    }, 350); 
  };

  return (
    <Paper 
      elevation={0}
      onClick={() => navigate(`/movie/${movie.id}`)}
      sx={{ 
        backgroundColor: '#1E1E1E', 
        borderRadius: '12px', 
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'transform 0.2s',
        '&:hover': { transform: 'scale(1.02)' },
        display: 'flex',
        flexDirection: 'column',
        height: '100%', 
        width: '100%',
        minHeight: '260px',
        opacity: isAnimating ? 0.8 : 1 // Легке згасання всієї картки під час переходу (додатковий ефект)
      }}
    >
      <Box sx={{ width: '100%', paddingTop: '150%', position: 'relative', flexShrink: 0 }}>
        <Box sx={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: `url(${movie.poster})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }} />
        
        <Box sx={{ 
          position: 'absolute', top: 8, right: 8, 
          backgroundColor: '#1E1E1E', 
          borderRadius: '6px', px: 1, py: 0.3,
          display: 'flex', alignItems: 'center', gap: 0.5,
          zIndex: 1
        }}>
          <StarIcon sx={{ color: '#D53500', fontSize: 14 }} />
          <Typography variant="caption" sx={{ fontWeight: 700, color: '#fff' }}>{movie.rating}</Typography>
        </Box>
      </Box>

      <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', flexGrow: 1, justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.2, lineHeight: 1.2 }}>{movie.title}</Typography>
          <Typography variant="caption" sx={{ color: '#888', display: 'block', mb: 1 }}>{movie.year} • {movie.type}</Typography>
        </Box>

        {/* ПЕРЕМИКАЧ (Використовуємо localWatched) */}
        <Box 
          onClick={handleToggleClick} 
          sx={{ 
            backgroundColor: '#2A201A', 
            borderRadius: '20px', 
            p: '4px 6px 4px 10px', 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            mt: 'auto',
            cursor: 'pointer' 
          }}
        >
          <Typography variant="caption" sx={{ fontWeight: 600, color: localWatched ? '#D53500' : '#ccc' }}>
            {localWatched ? 'Watched' : 'Unwatched'}
          </Typography>
          
          <Box sx={{ 
            backgroundColor: 'rgba(255, 151, 116, 0.4)', 
            borderRadius: '16px',
            width: '42px',
            height: '24px',
            display: 'flex',
            alignItems: 'center',
            p: '2px',
            position: 'relative'
          }}>
            <Box sx={{ 
              width: 20, height: 20, 
              borderRadius: '50%', 
              backgroundColor: '#fff', 
              display: 'flex', justifyContent: 'center', alignItems: 'center',
              position: 'absolute',
              left: '2px',
              transform: localWatched ? 'translateX(18px)' : 'translateX(0)', 
              transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)' // Ті самі 0.3 сек анімації
            }}>
              {localWatched ? <CheckIcon sx={{ color: '#FF9774', fontSize: 14, fontWeight: 'bold' }} /> : <CloseIcon sx={{ color: '#FF9774', fontSize: 14, fontWeight: 'bold' }} />}
            </Box>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
}