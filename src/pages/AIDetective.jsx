import { useState, useRef } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import {
  Box, Typography, TextField, Button, Paper, IconButton, CircularProgress, Alert
} from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import MicOutlinedIcon from '@mui/icons-material/MicOutlined';
import StopIcon from '@mui/icons-material/Stop';
import CheckIcon from '@mui/icons-material/Check';
import AddIcon from '@mui/icons-material/Add';
import { askGemini } from '../utils/geminiApi';

export default function AIDetective() {
  const { movies, addMoment, lang, t } = useOutletContext();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const recognitionRef = useRef(null);

  const handleToggleVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError(lang === 'ua'
        ? 'Твій браузер не підтримує голосовий ввід. Спробуй Chrome або Edge.'
        : 'Your browser does not support voice input. Try Chrome or Edge.');
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    // uk-UA розпізнає і українську, і англійську мови одночасно незалежно від мови інтерфейсу
    recognition.lang = 'uk-UA';
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onstart = () => {
      setError('');
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setQuery((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };

    recognition.onerror = (event) => {
      console.error('Speech error:', event.error);
      setIsListening(false);
      if (event.error === 'not-allowed') {
        setError(lang === 'ua' ? 'Доступ до мікрофона заблоковано.' : 'Microphone access denied.');
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleFindScene = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);
    setAddedSuccess(false);

    const langInstruction = lang === 'ua'
      ? 'Write the "summary" field in Ukrainian.'
      : 'Write the "summary" field in English.';

    const prompt = `Identify the movie or TV series from this scene: "${query}". ${langInstruction}
Return ONLY raw JSON without markdown code blocks, using these exact keys:
{"title":"","seasonEp":"","episodeTitle":"","year":"","timing":"","summary":""}`;

    try {
      const rawText = await askGemini(prompt, { maxOutputTokens: 220 });
      const cleanJson = rawText.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleanJson);

      const matchedMovie = movies.find(
        (m) => m.title.toLowerCase() === parsed.title?.toLowerCase()
      );

      setResult({
        ...parsed,
        matchedMovieId: matchedMovie ? matchedMovie.id : null,
        poster: matchedMovie ? matchedMovie.poster : null,
      });
    } catch (err) {
      console.error('Gemini API Error:', err);
      setError(err.name === 'AbortError' ? 'Час очікування вичерпано.' : `Помилка API: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToMoments = () => {
    if (!result) return;

    if (!result.matchedMovieId) {
      alert(`"${result.title}" ще немає у твоєму списку фільмів.`);
      return;
    }

    const newMoment = {
      id: `m_${Date.now()}`,
      seasonEp: result.seasonEp || '',
      time: result.timing || '00:00',
      text: result.summary || query,
      image: result.poster || '',
    };

    addMoment(result.matchedMovieId, newMoment);
    setAddedSuccess(true);

    setTimeout(() => {
      navigate(`/movie/${result.matchedMovieId}`);
    }, 600);
  };

  return (
    <Box sx={{ pb: 6, width: '100%', maxWidth: '600px', margin: '0 auto' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
        <Box
          sx={{
            width: 40, height: 40, borderRadius: '12px', backgroundColor: '#2A201A',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <AutoAwesomeIcon sx={{ color: '#FF9774', fontSize: 22 }} />
        </Box>
        <Typography variant="subtitle1" sx={{ color: '#FF9774', fontWeight: 800, letterSpacing: '0.8px' }}>
          {t.aiDetective.badge}
        </Typography>
      </Box>

      <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>
        {t.aiDetective.title}
      </Typography>
      <Typography variant="body2" sx={{ color: '#888', mb: 3 }}>
        {t.aiDetective.subtitle}
      </Typography>

      <Box
        sx={{
          backgroundColor: '#1A1A1C',
          borderRadius: '16px',
          border: isListening ? '1px solid #D53500' : '1px solid rgba(255,255,255,0.12)',
          p: 2,
          mb: 2.5,
          transition: 'border-color 0.2s',
        }}
      >
        <TextField
          multiline
          rows={4}
          fullWidth
          variant="standard"
          placeholder={t.aiDetective.placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          InputProps={{
            disableUnderline: true,
            sx: { color: '#fff', fontSize: '0.95rem' },
          }}
        />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
          <Typography variant="caption" sx={{ color: isListening ? '#FF9774' : '#666' }}>
            {isListening ? t.aiDetective.listening : t.aiDetective.hint}
          </Typography>
          <IconButton
            onClick={handleToggleVoice}
            sx={{
              backgroundColor: isListening ? '#D53500' : '#2A201A',
              color: isListening ? '#fff' : '#FF9774',
              '&:hover': { backgroundColor: isListening ? '#b52d00' : '#3A2B22' },
            }}
          >
            {isListening ? <StopIcon fontSize="small" /> : <MicOutlinedIcon fontSize="small" />}
          </IconButton>
        </Box>
      </Box>

      <Button
        fullWidth
        variant="contained"
        disabled={loading || !query.trim()}
        onClick={handleFindScene}
        endIcon={loading ? null : <AutoAwesomeIcon />}
        sx={{
          py: 1.6, borderRadius: '14px', fontWeight: 700, textTransform: 'none', fontSize: '1rem',
          backgroundColor: '#FF9774', color: '#fff', mb: 4,
          '&:hover': { backgroundColor: '#D53500' },
          '&.Mui-disabled': { backgroundColor: 'rgba(255, 151, 116, 0.3)', color: '#888' },
        }}
      >
        {loading ? <CircularProgress size={24} sx={{ color: '#fff' }} /> : t.aiDetective.findBtn}
      </Button>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: '12px', backgroundColor: '#2A1616', color: '#ff9999' }}>
          {error}
        </Alert>
      )}

      {result && (
        <Box>
          <Typography
            variant="caption"
            sx={{ color: '#888', fontWeight: 700, letterSpacing: '0.8px', display: 'block', mb: 1.5 }}
          >
            {t.aiDetective.matchLabel}
          </Typography>

          <Paper
            elevation={0}
            sx={{
              backgroundColor: '#1A1A1C', borderRadius: '16px', overflow: 'hidden',
              border: '1px solid rgba(255,255,255,0.06)',
            }}
          >
            <Box
              sx={{
                height: '180px', position: 'relative',
                backgroundImage: result.poster
                  ? `url(${result.poster})`
                  : 'linear-gradient(135deg, #31261E 0%, #1A1A1C 100%)',
                backgroundSize: 'cover', backgroundPosition: 'center',
              }}
            >
              <Box
                sx={{
                  position: 'absolute', top: 12, left: 12,
                  backgroundColor: 'rgba(26, 20, 16, 0.85)', backdropFilter: 'blur(4px)',
                  borderRadius: '10px', px: 1.5, py: 0.5, display: 'flex', alignItems: 'center', gap: 0.5,
                }}
              >
                <CheckIcon sx={{ color: '#FF9774', fontSize: 16 }} />
                <Typography variant="caption" sx={{ color: '#FF9774', fontWeight: 700 }}>
                  {t.aiDetective.found}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ p: 2.5 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, mb: 0.5 }}>
                {t.aiDetective.found} {result.title}
                {result.seasonEp ? ` — ${result.seasonEp}` : ''}
              </Typography>

              <Typography variant="caption" sx={{ color: '#888', display: 'block', mb: 1.5 }}>
                {result.episodeTitle ? `"${result.episodeTitle}"` : ''}
                {result.year ? ` • ${result.year}` : ''}
              </Typography>

              {result.summary && (
                <Typography variant="body2" sx={{ color: '#ccc', mb: 2.5, lineHeight: 1.5 }}>
                  {result.summary}
                </Typography>
              )}

              <Button
                fullWidth
                startIcon={addedSuccess ? <CheckIcon /> : <AddIcon />}
                onClick={handleAddToMoments}
                disabled={addedSuccess}
                sx={{
                  py: 1.3, borderRadius: '12px', backgroundColor: '#2A201A', color: '#FF9774',
                  fontWeight: 700, textTransform: 'none', '&:hover': { backgroundColor: '#3A2B22' },
                }}
              >
                {addedSuccess ? t.aiDetective.addedBtn : t.aiDetective.addBtn}
              </Button>
            </Box>
          </Paper>
        </Box>
      )}
    </Box>
  );
}