import { useState, useEffect } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { Box, Typography, IconButton, Button, Paper, Fab, CircularProgress } from '@mui/material';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import StarIcon from '@mui/icons-material/Star';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import StopIcon from '@mui/icons-material/Stop';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';
import AddMomentDrawer from '../components/AddMomentDrawer';
import { askGemini } from '../utils/geminiApi';

export default function MovieDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { movies, toggleMovieStatus, addMoment, editMoment, deleteMoment, lang, t } = useOutletContext();

  const movie = movies.find(m => m.id === id) || movies[0];
  const isWatched = movie.status === 'watched';
  const isSeries = movie.type === 'TV series';

  // Локалізовані дані фільму (якщо в mockData додані поля з суфіксом Ua)
  const displayTitle = lang === 'ua' && movie.titleUa ? movie.titleUa : movie.title;
  const displayCreator = lang === 'ua' && movie.creatorUa ? movie.creatorUa : movie.creator;
  const displayGenres = lang === 'ua' && movie.genresUa ? movie.genresUa : movie.genres;
  const displaySynopsis = lang === 'ua' && movie.synopsisUa ? movie.synopsisUa : movie.synopsis;

  // Стан для шторки та редагування
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [momentToEdit, setMomentToEdit] = useState(null);

  // Стан для AI-рефлексії та озвучки
  const [reflection, setReflection] = useState(movie.aiReflection || '');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Зупиняємо озвучку при виході зі сторінки або зміні мови
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, [id, lang]);

  const handleOpenDrawer = (moment = null) => {
    setMomentToEdit(moment);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setMomentToEdit(null);
    setDrawerOpen(false);
  };

  const handleDelete = (momentId) => {
    const confirmText = t?.details?.deleteConfirm ||
      (lang === 'ua' ? 'Ти впевнена, що хочеш видалити цей момент?' : 'Are you sure you want to delete this moment?');

    if (window.confirm(confirmText)) {
      deleteMoment(movie.id, momentId);
    }
  };

  const handleGenerateReflection = async () => {
    const moments = movie?.moments || [];
    if (moments.length === 0) {
      setReflection(t?.reflection?.noMoments || 'Add at least one moment with your thoughts first.');
      return;
    }

    setIsGenerating(true);
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);

    const notesText = moments
      .map((m, i) => `${i + 1}. [${m.seasonEp || ''} ${m.time || ''}]: ${m.text}`)
      .join('\n');

    const prompt = `Analyze these movie notes from "${displayTitle}" and write 2 short warm self-discovery sentences in ${lang === 'ua' ? 'Ukrainian' : 'English'}. Return plain text only:\n${notesText}`;

    try {
      const text = await askGemini(prompt, { maxOutputTokens: 160 });
      if (text) {
        setReflection(text);
      }
    } catch (err) {
      console.error('Reflection error:', err);
      setReflection(
        lang === 'ua'
          ? `Помилка AI: ${err.message}`
          : `AI Error: ${err.message}`
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSpeakReflection = () => {
    if (!window.speechSynthesis) {
      alert(lang === 'ua' ? 'Твій браузер не підтримує озвучку.' : 'Speech synthesis is not supported.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const textToRead = reflection || t?.reflection?.defaultText || 'Based on your notes, you resonate with family sacrifice...';
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = lang === 'ua' ? 'uk-UA' : 'en-US';
    utterance.rate = 0.98;

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.cancel();
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <Box sx={{ pb: 10, width: '100%', position: 'relative' }}>
      
      {/* Кнопка "Назад" */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate(-1)} sx={{ color: '#D53500', p: 0, mr: 1 }}>
          <ArrowBackIosNewIcon sx={{ fontSize: 16 }} />
        </IconButton>
        <Typography variant="body2" sx={{ color: '#D53500', fontWeight: 600, cursor: 'pointer' }} onClick={() => navigate(-1)}>
          {isWatched ? (t?.nav?.journal || 'Journal') : (t?.nav?.watchlist || 'Watchlist')}
        </Typography>
      </Box>

      {/* Верхній блок: Постер + Інфа */}
      <Box sx={{ display: 'flex', gap: 3, mb: 4 }}>
        <Box sx={{ 
          width: '140px', height: '210px', borderRadius: '16px', flexShrink: 0,
          backgroundImage: `url(${movie.poster})`, backgroundSize: 'cover', backgroundPosition: 'center',
          boxShadow: '0 8px 24px rgba(0,0,0,0.5)'
        }} />
        
        <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, pt: 1 }}>
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5 }}>{displayTitle}</Typography>
          <Typography variant="caption" sx={{ color: '#888', mb: 1 }}>
            {t?.details?.createdBy || (lang === 'ua' ? 'Створив(ла)' : 'Created by')} {displayCreator}
          </Typography>
          <Typography variant="caption" sx={{ color: '#888', mb: 1.5 }}>
            {movie.year} • {displayGenres.slice(0, 2).join(', ')}
          </Typography>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 'auto' }}>
            <StarIcon sx={{ color: '#F5C518', fontSize: 18 }} />
            <Typography variant="body2" sx={{ fontWeight: 700 }}>{movie.rating}</Typography>
            <Typography variant="caption" sx={{ color: '#888' }}>TMDB</Typography>
          </Box>

          {/* Перемикач Watched / Unwatched */}
          <Box 
            onClick={() => toggleMovieStatus(movie.id)}
            sx={{ 
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 'auto',
              backgroundColor: '#2A201A', borderRadius: '20px', p: '4px 6px 4px 12px',
              width: 'fit-content', gap: 2, cursor: 'pointer'
            }}
          >
            <Typography variant="body2" sx={{ fontWeight: 600, color: isWatched ? '#D53500' : '#888' }}>
              {isWatched
                ? (t?.details?.watched || (lang === 'ua' ? 'Переглянуто' : 'Watched'))
                : (t?.details?.unwatched || (lang === 'ua' ? 'Не переглянуто' : 'Unwatched'))}
            </Typography>
            <Box 
              sx={{ 
                backgroundColor: isWatched ? 'rgba(255, 151, 116, 0.4)' : '#332924', 
                borderRadius: '16px', width: '42px', height: '24px', 
                display: 'flex', alignItems: 'center', p: '2px', position: 'relative'
              }}>
              <Box sx={{ 
                width: 20, height: 20, borderRadius: '50%', backgroundColor: '#fff', 
                display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'absolute',
                left: '2px', transform: isWatched ? 'translateX(18px)' : 'translateX(0)', 
                transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
              }}>
                {isWatched 
                  ? <CheckIcon sx={{ color: '#FF9774', fontSize: 14, fontWeight: 'bold' }} /> 
                  : <CloseIcon sx={{ color: '#FF9774', fontSize: 14, fontWeight: 'bold' }} />}
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* ДИНАМІЧНИЙ БЛОК */}
      {!isWatched ? (
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
            {t?.details?.genres || (lang === 'ua' ? 'Жанри' : 'Genres')}
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 4 }}>
            {displayGenres.map(genre => (
              <Box key={genre} sx={{ border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', px: 2, py: 0.5 }}>
                <Typography variant="caption" sx={{ color: '#D53500' }}>{genre}</Typography>
              </Box>
            ))}
          </Box>
          <Typography variant="h5" align="center" sx={{ fontWeight: 700, mb: 2 }}>
            {t?.details?.synopsis || (lang === 'ua' ? 'Сюжет' : 'Synopsis')}
          </Typography>
          <Paper elevation={0} sx={{ backgroundColor: '#1A1A1C', borderRadius: '16px', p: 3, minHeight: '200px' }}>
            <Typography variant="body2" sx={{ color: '#ccc', lineHeight: 1.6 }}>{displaySynopsis || "Info...."}</Typography>
          </Paper>
        </Box>
      ) : (
        <Box sx={{ position: 'relative' }}>
          {/* Блок AI Reflection + Озвучка */}
          <Paper elevation={0} sx={{ backgroundColor: '#31261E', borderRadius: '16px', p: 3, mb: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <AutoAwesomeIcon sx={{ color: '#D53500', fontSize: 20 }} />
              <Typography variant="subtitle2" sx={{ color: '#D53500', fontWeight: 600 }}>
                {t?.reflection?.title || 'A little more self-discovery'}
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: '#eee', mb: 3, lineHeight: 1.5 }}>
              {reflection || t?.reflection?.defaultText || "Based on your notes, you resonate with family sacrifice..."}
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button 
                variant="contained" 
                fullWidth 
                disabled={isGenerating}
                onClick={handleGenerateReflection}
                startIcon={isGenerating ? <CircularProgress size={18} color="inherit" /> : <AutoAwesomeIcon />} 
                sx={{ borderRadius: '12px', fontWeight: 600 }}
              >
                {isGenerating 
                  ? (t?.reflection?.loading || 'Analyzing...') 
                  : (t?.reflection?.btn || 'Generate AI Reflection')}
              </Button>
              <Button 
                variant="contained" 
                onClick={handleSpeakReflection}
                sx={{ 
                  minWidth: '56px', 
                  borderRadius: '12px', 
                  backgroundColor: isSpeaking ? '#D53500' : '#fff', 
                  color: isSpeaking ? '#fff' : '#31261E', 
                  '&:hover': { backgroundColor: isSpeaking ? '#b52d00' : '#eee' } 
                }}
              >
                {isSpeaking ? <StopIcon /> : <VolumeUpIcon />}
              </Button>
            </Box>
          </Paper>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 2 }}>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {t?.details?.myMoments || (lang === 'ua' ? 'Мої моменти' : 'My moments')}
            </Typography>
            <Typography variant="caption" sx={{ color: '#888' }}>
              {movie.moments ? movie.moments.length : 0} {t?.details?.saved || (lang === 'ua' ? 'збережено' : 'saved')}
            </Typography>
          </Box>

          <Box sx={{ position: 'relative', pl: 2, borderLeft: '2px solid rgba(213, 53, 0, 0.3)' }}>
            {movie.moments && movie.moments.map(moment => (
              <Box key={moment.id} sx={{ position: 'relative', mb: 4 }}>
                <Box sx={{ position: 'absolute', left: -21, top: 4, width: 10, height: 10, borderRadius: '50%', backgroundColor: '#D53500' }} />
                
                <Paper elevation={0} sx={{ backgroundColor: '#1A1A1C', borderRadius: '16px', p: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="caption" sx={{ color: '#aaa', fontWeight: 600 }}>
                      {moment.seasonEp ? `${moment.seasonEp} — ${moment.time}` : moment.time}
                    </Typography>
                    <Box>
                      <IconButton size="small" sx={{ color: '#D53500' }} onClick={() => handleOpenDrawer(moment)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" sx={{ color: '#D53500' }} onClick={() => handleDelete(moment.id)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                  
                  {moment.image && (
                    <Box sx={{ width: '100%', height: '160px', borderRadius: '8px', backgroundImage: `url(${moment.image})`, backgroundSize: 'cover', backgroundPosition: 'center', mb: 2 }} />
                  )}
                  <Typography variant="body2" sx={{ color: '#ccc' }}>{moment.text}</Typography>
                </Paper>
              </Box>
            ))}
          </Box>

          <Fab 
            color="primary" 
            aria-label="add" 
            onClick={() => handleOpenDrawer(null)}
            sx={{ position: 'absolute', bottom: -20, right: 16, zIndex: 100 }} 
          >
            <AddIcon />
          </Fab>
        </Box>
      )}

      <AddMomentDrawer 
        key={momentToEdit ? momentToEdit.id : 'new'} 
        open={drawerOpen} 
        onClose={handleCloseDrawer} 
        isSeries={isSeries}
        movieId={movie.id}
        initialData={momentToEdit}
        addMoment={addMoment}
        editMoment={editMoment}
      />
    </Box>
  );
}