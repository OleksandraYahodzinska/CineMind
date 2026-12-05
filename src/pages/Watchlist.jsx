import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Box, Typography, Tabs, Tab, TextField, InputAdornment, IconButton,
  Button, CircularProgress, Paper, Chip
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import CheckIcon from '@mui/icons-material/Check';
import StarIcon from '@mui/icons-material/Star';
import DeleteIcon from '@mui/icons-material/Delete';
import FilmCard from '../components/FilmCard';
import { searchTMDB, getTMDBDetails, getTMDBRecommendations } from '../utils/tmdbApi';

const VISIBLE_RECS_COUNT = 6;

export default function Watchlist() {
  const [tabValue, setTabValue] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  // Стани для глобального пошуку TMDB
  const [tmdbResults, setTmdbResults] = useState([]);
  const [isSearchingTmdb, setIsSearchingTmdb] = useState(false);
  const [addingId, setAddingId] = useState(null);
  const [showTmdbDropdown, setShowTmdbDropdown] = useState(false);

  // Стани для вкладки Recommended (пул рекомендацій + тимчасовий статус "In plan")
  const [recPool, setRecPool] = useState([]);
  const [justAddedIds, setJustAddedIds] = useState([]);
  const [isLoadingRecs, setIsLoadingRecs] = useState(false);

  const { movies, toggleMovieStatus, addMovie, removeMovie, lang, t } = useOutletContext();

  const planToWatch = movies.filter(m => m.status === 'plan_to_watch');

  // Фільтруємо локальний список за пошуковим запитом
  const filteredMovies = planToWatch.filter(movie => {
    const q = searchQuery.trim().toLowerCase();
    const titleEn = movie.title?.toLowerCase() || '';
    const titleUa = movie.titleUa?.toLowerCase() || '';
    return titleEn.includes(q) || titleUa.includes(q);
  });

  // Видимі рекомендації: показуємо ті, яких ще немає в списку, або які щойно додали (поки горить "In plan")
  const visibleRecs = recPool
    .filter((item) => {
      const inUserList = movies.some((m) => m.id === item.id);
      const isJustAdded = justAddedIds.includes(item.id);
      return !inUserList || isJustAdded;
    })
    .slice(0, VISIBLE_RECS_COUNT);

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    if (value.trim().length < 2) {
      setTmdbResults([]);
      setShowTmdbDropdown(false);
    } else {
      setShowTmdbDropdown(true);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setTmdbResults([]);
    setShowTmdbDropdown(false);
  };

  // Автоматичний пошук у TMDB із затримкою 500 мс після вводу
  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) return;

    const timer = setTimeout(async () => {
      setIsSearchingTmdb(true);
      try {
        const results = await searchTMDB(q, lang);
        setTmdbResults(results);
        setShowTmdbDropdown(true);
      } catch (err) {
        console.error('TMDB search error:', err);
      } finally {
        setIsSearchingTmdb(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, lang]);

  // Завантаження пулу рекомендацій на основі улюблених жанрів із Profile -> Preferences
  useEffect(() => {
    if (tabValue !== 1) return;

    let cancelled = false;

    const loadRecommendations = async () => {
      setIsLoadingRecs(true);
      try {
        const savedPrefs = localStorage.getItem('cinemind_prefs');
        const favoriteGenres = savedPrefs
          ? JSON.parse(savedPrefs).favoriteGenres
          : ['Sci-Fi', 'Mystery'];

        const recs = await getTMDBRecommendations(
          favoriteGenres?.length ? favoriteGenres : ['Sci-Fi', 'Mystery'],
          lang
        );

        if (!cancelled) {
          setRecPool(recs);
        }
      } catch (err) {
        console.error('Failed to load recommendations:', err);
      } finally {
        if (!cancelled) {
          setIsLoadingRecs(false);
        }
      }
    };

    loadRecommendations();

    return () => {
      cancelled = true;
    };
  }, [tabValue, lang]);

  // Додавання фільму з глобального пошуку TMDB
  const handleAddFromSearch = async (item) => {
    setAddingId(item.id);
    try {
      const fullMovie = await getTMDBDetails(item.tmdbId, item.mediaType);
      addMovie(fullMovie);
      handleClearSearch();
    } catch (err) {
      console.error('Failed to add movie:', err);
    } finally {
      setAddingId(null);
    }
  };

  // Додавання фільму з рекомендацій: показуємо "In plan" ~1.2 сек, потім прибираємо і підтягується новий
  const handleAddFromRec = async (item) => {
    setAddingId(item.id);
    try {
      const fullMovie = await getTMDBDetails(item.tmdbId, item.mediaType);
      addMovie(fullMovie);

      setJustAddedIds((prev) => [...prev, item.id]);

      setTimeout(() => {
        setJustAddedIds((prev) => prev.filter((id) => id !== item.id));
        setRecPool((prev) => prev.filter((r) => r.id !== item.id));
      }, 1200);
    } catch (err) {
      console.error('Failed to add recommended movie:', err);
    } finally {
      setAddingId(null);
    }
  };

  const pageTitle =
    tabValue === 1
      ? (lang === 'ua' ? 'Рекомендації' : 'Recommendation')
      : t.watchlist.title;

  const titlesCount =
    tabValue === 1 ? visibleRecs.length : filteredMovies.length;

  return (
    <Box sx={{ pb: 4, width: '100%' }}>
      <Typography variant="h5" align="center" sx={{ fontWeight: 700, mb: 0.5 }}>
        {pageTitle}
      </Typography>

      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
        <Box sx={{ backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', px: 1.5, py: 0.5 }}>
          <Typography variant="caption" sx={{ color: '#aaa', fontWeight: 600 }}>
            {titlesCount} {t.watchlist.titlesCount}
          </Typography>
        </Box>
      </Box>

      <TextField
        fullWidth
        variant="outlined"
        placeholder={t.watchlist.searchPlaceholder}
        value={searchQuery}
        onFocus={() => {
          if (searchQuery.trim().length >= 2) setShowTmdbDropdown(true);
        }}
        onChange={(e) => handleSearchChange(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ color: '#888' }} />
            </InputAdornment>
          ),
          endAdornment: searchQuery && (
            <InputAdornment position="end">
              <IconButton size="small" onClick={handleClearSearch} sx={{ color: '#888' }}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={{ mb: 3, '& .MuiOutlinedInput-root': { borderRadius: '16px', backgroundColor: '#1A1A1C' } }}
      />

      {/* РЕЗУЛЬТАТИ ГЛОБАЛЬНОГО ПОШУКУ TMDB */}
      {showTmdbDropdown && searchQuery.trim().length >= 2 && (
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <Typography
              variant="caption"
              sx={{ color: '#FF9774', fontWeight: 700, letterSpacing: '0.8px' }}
            >
              {lang === 'ua' ? 'ЗНАЙДЕНО В БАЗІ TMDB' : 'GLOBAL SEARCH (TMDB)'}
            </Typography>
            <IconButton
              size="small"
              onClick={handleClearSearch}
              sx={{ color: '#888', p: 0.3, '&:hover': { color: '#fff' } }}
              title={lang === 'ua' ? 'Очистити пошук' : 'Clear search'}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          {isSearchingTmdb ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
              <CircularProgress size={24} sx={{ color: '#D53500' }} />
            </Box>
          ) : tmdbResults.length === 0 ? (
            <Typography variant="body2" sx={{ color: '#777', mb: 2 }}>
              {lang === 'ua' ? 'Нічого не знайдено в TMDB.' : 'Nothing found in TMDB.'}
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {tmdbResults.map((item) => {
                const alreadyAdded = movies.some((m) => m.id === item.id);
                const isAdding = addingId === item.id;

                return (
                  <Paper
                    key={item.id}
                    elevation={0}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      p: 1.5,
                      backgroundColor: '#1A1A1C',
                      borderRadius: '14px',
                      border: '1px solid rgba(255,255,255,0.06)',
                    }}
                  >
                    <Box
                      sx={{
                        width: 48,
                        height: 70,
                        borderRadius: '8px',
                        flexShrink: 0,
                        backgroundColor: '#2A201A',
                        backgroundImage: item.poster ? `url(${item.poster})` : 'none',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }}
                    />

                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Typography variant="subtitle2" noWrap sx={{ fontWeight: 700 }}>
                        {item.title}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.3 }}>
                        <Typography variant="caption" sx={{ color: '#888' }}>
                          {item.year} • {item.type === 'TV series' ? (lang === 'ua' ? 'Серіал' : 'TV series') : (lang === 'ua' ? 'Фільм' : 'Movie')}
                        </Typography>
                        {item.rating > 0 && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
                            <StarIcon sx={{ color: '#F5C518', fontSize: 13 }} />
                            <Typography variant="caption" sx={{ color: '#ccc', fontWeight: 600 }}>
                              {item.rating}
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    </Box>

                    {alreadyAdded ? (
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => removeMovie(item.id)}
                        startIcon={<DeleteIcon />}
                        sx={{
                          borderRadius: '10px',
                          textTransform: 'none',
                          fontWeight: 600,
                          flexShrink: 0,
                          borderColor: 'rgba(213, 53, 0, 0.4)',
                          color: '#FF9774',
                          '&:hover': { backgroundColor: 'rgba(213, 53, 0, 0.12)', borderColor: '#D53500' },
                        }}
                      >
                        {lang === 'ua' ? 'Прибрати' : 'Remove'}
                      </Button>
                    ) : (
                      <Button
                        size="small"
                        variant="contained"
                        disabled={isAdding}
                        onClick={() => handleAddFromSearch(item)}
                        startIcon={isAdding ? <CircularProgress size={14} color="inherit" /> : <AddIcon />}
                        sx={{
                          borderRadius: '10px',
                          textTransform: 'none',
                          fontWeight: 600,
                          flexShrink: 0,
                          backgroundColor: '#D53500',
                          color: '#fff',
                          '&:hover': { backgroundColor: '#b52d00' },
                        }}
                      >
                        {lang === 'ua' ? 'Додати' : 'Add'}
                      </Button>
                    )}
                  </Paper>
                );
              })}
            </Box>
          )}
        </Box>
      )}

      <Tabs
        value={tabValue}
        onChange={(e, newVal) => setTabValue(newVal)}
        centered
        textColor="inherit"
        TabIndicatorProps={{ style: { backgroundColor: '#D53500' } }}
        sx={{ mb: 3, borderBottom: '1px solid #333' }}
      >
        <Tab
          label={t.watchlist.planToWatch}
          sx={{ textTransform: 'none', fontWeight: 600, '&.Mui-selected': { color: '#D53500' } }}
        />
        <Tab
          label={t.watchlist.recommended}
          sx={{ textTransform: 'none', fontWeight: 600, '&.Mui-selected': { color: '#D53500' } }}
        />
      </Tabs>

      {/* ВКЛАДКА 1: PLAN TO WATCH */}
      {tabValue === 0 && (
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 2,
            width: '100%',
            maxWidth: '1200px',
            margin: '0 auto',
          }}
        >
          {filteredMovies.map(movie => {
            const localizedMovie = {
              ...movie,
              title: lang === 'ua' && movie.titleUa ? movie.titleUa : movie.title,
            };
            return (
              <Box
                key={movie.id}
                sx={{
                  width: { xs: 'calc(50% - 8px)', sm: '200px' },
                  display: 'flex',
                  position: 'relative',
                }}
              >
                <FilmCard movie={localizedMovie} onToggle={() => toggleMovieStatus(movie.id)} />

                {/* Кнопка видалення фільму з плану */}
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeMovie(movie.id);
                  }}
                  title={lang === 'ua' ? 'Прибрати з плану' : 'Remove from plan'}
                  sx={{
                    position: 'absolute',
                    top: 8,
                    left: 8,
                    zIndex: 10,
                    backgroundColor: 'rgba(18, 18, 18, 0.78)',
                    backdropFilter: 'blur(4px)',
                    color: '#ccc',
                    width: 28,
                    height: 28,
                    '&:hover': {
                      backgroundColor: '#D53500',
                      color: '#fff',
                    },
                  }}
                >
                  <DeleteIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Box>
            );
          })}

          {filteredMovies.length === 0 && (
            <Box sx={{ width: '100%' }}>
              <Typography align="center" sx={{ color: '#888', mt: 4 }}>
                {searchQuery ? `${t.watchlist.notFound} "${searchQuery}"` : t.watchlist.empty}
              </Typography>
            </Box>
          )}
        </Box>
      )}

      {/* ВКЛАДКА 2: RECOMMENDED (ДИЗАЙН ЗА МАКЕТОМ + ЖАНРИ + ОПИС + АВТОЗАМІНА) */}
      {tabValue === 1 && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2.5,
            width: '100%',
            maxWidth: '520px',
            margin: '0 auto',
          }}
        >
          {isLoadingRecs ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
              <CircularProgress sx={{ color: '#D53500' }} />
            </Box>
          ) : visibleRecs.length === 0 ? (
            <Typography align="center" sx={{ color: '#888', mt: 4 }}>
              {t.watchlist.aiRecsPlaceholder}
            </Typography>
          ) : (
            visibleRecs.map((item) => {
              const isJustAdded = justAddedIds.includes(item.id);
              const isAdding = addingId === item.id;

              return (
                <Paper
                  key={item.id}
                  elevation={0}
                  sx={{
                    backgroundColor: '#1A1A1C',
                    borderRadius: '18px',
                    overflow: 'hidden',
                    border: '1px solid rgba(255,255,255,0.06)',
                    transition: 'opacity 0.3s ease',
                    opacity: isJustAdded ? 0.85 : 1,
                  }}
                >
                  {/* Горизонтальний кадр із рейтингом */}
                  <Box
                    sx={{
                      height: '185px',
                      position: 'relative',
                      backgroundColor: '#2A201A',
                      backgroundImage: item.backdrop ? `url(${item.backdrop})` : 'none',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  >
                    {item.rating > 0 && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 12,
                          right: 12,
                          backgroundColor: 'rgba(18, 18, 18, 0.85)',
                          backdropFilter: 'blur(4px)',
                          borderRadius: '8px',
                          px: 1.2,
                          py: 0.4,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.4,
                        }}
                      >
                        <StarIcon sx={{ color: '#F5C518', fontSize: 14 }} />
                        <Typography variant="caption" sx={{ fontWeight: 700, color: '#fff' }}>
                          {item.rating}
                        </Typography>
                      </Box>
                    )}
                  </Box>

                  {/* Назва, рік, жанри, опис і кнопка Add to plan to watch */}
                  <Box sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#fff', mb: 0.3 }}>
                      {item.title}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#888', display: 'block', mb: 1.2 }}>
                      {item.year} • {item.type === 'TV series' ? (lang === 'ua' ? 'Серіал' : 'TV series') : (lang === 'ua' ? 'Фільм' : 'Movie')}
                    </Typography>

                    {/* Жанри */}
                    {item.genres?.length > 0 && (
                      <Box sx={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 0.7, mb: 1.5 }}>
                        {item.genres.map((genre) => (
                          <Chip
                            key={genre}
                            label={genre}
                            size="small"
                            sx={{
                              height: '22px',
                              fontSize: '0.7rem',
                              fontWeight: 600,
                              backgroundColor: 'rgba(213, 53, 0, 0.14)',
                              color: '#FF9774',
                              border: '1px solid rgba(255, 151, 116, 0.25)',
                            }}
                          />
                        ))}
                      </Box>
                    )}

                    {/* Короткий опис */}
                    {item.synopsis && (
                      <Typography
                        variant="body2"
                        sx={{
                          color: '#aaa',
                          fontSize: '0.82rem',
                          lineHeight: 1.45,
                          mb: 2,
                          textAlign: 'left',
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {item.synopsis}
                      </Typography>
                    )}

                    <Button
                      fullWidth
                      disabled={isJustAdded || isAdding}
                      onClick={() => handleAddFromRec(item)}
                      startIcon={isAdding ? <CircularProgress size={16} color="inherit" /> : isJustAdded ? <CheckIcon /> : null}
                      sx={{
                        py: 1.1,
                        borderRadius: '10px',
                        textTransform: 'none',
                        fontWeight: 700,
                        fontSize: '0.9rem',
                        backgroundColor: isJustAdded ? '#2A201A' : '#FF9774',
                        color: isJustAdded ? '#FF9774' : '#1A1A1C',
                        '&:hover': {
                          backgroundColor: isJustAdded ? '#2A201A' : '#ff8259',
                        },
                        '&.Mui-disabled': {
                          backgroundColor: '#2A201A',
                          color: '#FF9774',
                        },
                      }}
                    >
                      {isJustAdded
                        ? (lang === 'ua' ? 'У плані' : 'In plan')
                        : (lang === 'ua' ? 'Додати до перегляду' : 'Add to plan to watch')}
                    </Button>
                  </Box>
                </Paper>
              );
            })
          )}
        </Box>
      )}
    </Box>
  );
}