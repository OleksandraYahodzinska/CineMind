import { useOutletContext } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import JournalCard from '../components/JournalCard';

export default function Journal() {
  const { movies, toggleMovieStatus, lang, t } = useOutletContext();

  // Фільтруємо лише переглянуті та сортуємо так, щоб найновіші були зверху
  const watchedMovies = movies
    .filter(m => m.status === 'watched')
    .sort((a, b) => {
      const dateA = a.watchedAt ? new Date(a.watchedAt).getTime() : 0;
      const dateB = b.watchedAt ? new Date(b.watchedAt).getTime() : 0;
      return dateB - dateA;
    });

  const formatWatchDate = (isoDate) => {
    const date = isoDate ? new Date(isoDate) : new Date();
    return date.toLocaleDateString(lang === 'ua' ? 'uk-UA' : 'en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <Box sx={{ pb: 4, width: '100%', maxWidth: '800px', margin: '0 auto' }}>
      <Typography variant="h5" align="center" sx={{ fontWeight: 700, mb: 0.5 }}>
        {t.journal.title}
      </Typography>

      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
        <Box sx={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', px: 1.5, py: 0.5 }}>
          <Typography variant="caption" sx={{ color: '#aaa', fontWeight: 600 }}>
            {watchedMovies.length} {t.journal.titlesCount}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        {watchedMovies.map((movie) => {
          const localizedMovie = {
            ...movie,
            title: lang === 'ua' && movie.titleUa ? movie.titleUa : movie.title,
          };
          return (
            <JournalCard
              key={movie.id}
              movie={localizedMovie}
              watchDate={formatWatchDate(movie.watchedAt)}
              onToggle={() => toggleMovieStatus(movie.id)}
            />
          );
        })}

        {watchedMovies.length === 0 && (
          <Typography align="center" sx={{ color: '#888', mt: 4 }}>
            {t.journal.empty}
          </Typography>
        )}
      </Box>
    </Box>
  );
}