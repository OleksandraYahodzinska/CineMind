import { useState, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Box, Typography, Avatar, Paper, List, ListItem, ListItemButton,
  ListItemIcon, ListItemText, Divider, Button, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Switch, FormControlLabel, Chip,
  IconButton, CircularProgress
} from '@mui/material';

import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import CloseIcon from '@mui/icons-material/Close';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';

const ALL_GENRES = [
  { en: 'Action', ua: 'Бойовик' },
  { en: 'Adventure', ua: 'Пригоди' },
  { en: 'Animation', ua: 'Анімація' },
  { en: 'Comedy', ua: 'Комедія' },
  { en: 'Crime', ua: 'Кримінал' },
  { en: 'Documentary', ua: 'Документальний' },
  { en: 'Drama', ua: 'Драма' },
  { en: 'Family', ua: 'Сімейний' },
  { en: 'Fantasy', ua: 'Фентезі' },
  { en: 'History', ua: 'Історичний' },
  { en: 'Horror', ua: 'Жахи' },
  { en: 'Mystery', ua: 'Детектив' },
  { en: 'Romance', ua: 'Мелодрама' },
  { en: 'Sci-Fi', ua: 'Фантастика' },
  { en: 'Thriller', ua: 'Трилер' },
  { en: 'War', ua: 'Військовий' },
];

export default function Profile() {
  const {
    movies,
    profile,
    prefs,
    updateProfile,
    updatePreferences,
    uploadAvatar,
    handleLogout,
    lang,
    t,
  } = useOutletContext();

  const fileInputRef = useRef(null);
  const [activeModal, setActiveModal] = useState(null);
  const [draftProfile, setDraftProfile] = useState(profile);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const watchedCount = movies.filter((m) => m.status === 'watched').length;
  const momentsCount = movies.reduce((acc, m) => acc + (m.moments ? m.moments.length : 0), 0);
  const reflectionsCount = movies.filter((m) => Boolean(m.aiReflection)).length;

  const handleOpenSettings = () => {
    setDraftProfile(profile);
    setActiveModal('settings');
  };

  const handleSaveSettings = async () => {
    await updateProfile({
      name: draftProfile.name.trim() || 'Movie Lover',
      handle: draftProfile.handle.trim() || '@cinemind_user',
    });
    setActiveModal(null);
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(true);
    try {
      await uploadAvatar(file);
    } catch (err) {
      console.error('Failed to upload avatar:', err);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleToggleGenre = (genreEn) => {
    const currentGenres = prefs.favoriteGenres || [];
    const exists = currentGenres.includes(genreEn);
    const updatedGenres = exists
      ? currentGenres.filter((g) => g !== genreEn)
      : [...currentGenres, genreEn];

    updatePreferences({ ...prefs, favoriteGenres: updatedGenres });
  };

  const handleTogglePref = (key) => {
    updatePreferences({ ...prefs, [key]: !prefs[key] });
  };

  const dialogPaperSx = {
    backgroundColor: '#1E1E1E',
    color: '#fff',
    borderRadius: '20px',
    border: '1px solid rgba(255,255,255,0.08)',
    width: '100%',
    maxWidth: '460px',
  };

  return (
    <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', pt: 4 }}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handlePhotoChange}
      />

      <Box sx={{ position: 'relative', mb: 2 }}>
        <Avatar
          src={profile.avatar_url || undefined}
          sx={{
            width: 100,
            height: 100,
            border: '2px solid #333',
            backgroundColor: '#D53500',
            fontSize: '2.2rem',
            fontWeight: 700,
          }}
        >
          {!profile.avatar_url && (profile.name?.[0]?.toUpperCase() || 'U')}
        </Avatar>

        <IconButton
          onClick={() => fileInputRef.current?.click()}
          disabled={uploadingPhoto}
          title={lang === 'ua' ? 'Змінити фото' : 'Change photo'}
          sx={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            backgroundColor: '#D53500',
            color: '#fff',
            width: 34,
            height: 34,
            border: '2px solid #121212',
            '&:hover': { backgroundColor: '#b52d00' },
          }}
        >
          {uploadingPhoto ? (
            <CircularProgress size={16} color="inherit" />
          ) : (
            <PhotoCameraIcon sx={{ fontSize: 17 }} />
          )}
        </IconButton>
      </Box>

      <Typography variant="h5" sx={{ fontWeight: 700 }}>
        {profile.name}
      </Typography>
      <Typography variant="body2" sx={{ color: '#888', mb: 4 }}>
        {profile.handle}
      </Typography>

      <Paper elevation={0} sx={{
        width: '100%',
        display: 'flex',
        justifyContent: 'space-around',
        backgroundColor: '#1E1E1E',
        borderRadius: '16px',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        py: 2, mb: 4
      }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>{watchedCount}</Typography>
          <Typography variant="caption" sx={{ color: '#888' }}>{t.profile.watched}</Typography>
        </Box>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>{momentsCount}</Typography>
          <Typography variant="caption" sx={{ color: '#888' }}>{t.profile.moments}</Typography>
        </Box>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>{reflectionsCount}</Typography>
          <Typography variant="caption" sx={{ color: '#888' }}>{t.profile.aiReflections}</Typography>
        </Box>
      </Paper>

      <Paper elevation={0} sx={{
        width: '100%',
        backgroundColor: '#1E1E1E',
        borderRadius: '16px',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        mb: 4, overflow: 'hidden'
      }}>
        <List disablePadding>
          <ListItem disablePadding>
            <ListItemButton sx={{ py: 2 }} onClick={handleOpenSettings}>
              <ListItemIcon sx={{ minWidth: 40, color: '#888' }}><SettingsOutlinedIcon /></ListItemIcon>
              <ListItemText primary={t.profile.settings} primaryTypographyProps={{ fontWeight: 500 }} />
            </ListItemButton>
          </ListItem>
          <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)' }} />

          <ListItem disablePadding>
            <ListItemButton sx={{ py: 2 }} onClick={() => setActiveModal('preferences')}>
              <ListItemIcon sx={{ minWidth: 40, color: '#888' }}><TuneOutlinedIcon /></ListItemIcon>
              <ListItemText primary={t.profile.preferences} primaryTypographyProps={{ fontWeight: 500 }} />
            </ListItemButton>
          </ListItem>
          <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)' }} />

          <ListItem disablePadding>
            <ListItemButton sx={{ py: 2 }} onClick={() => setActiveModal('about')}>
              <ListItemIcon sx={{ minWidth: 40, color: '#888' }}><InfoOutlinedIcon /></ListItemIcon>
              <ListItemText primary={t.profile.about} primaryTypographyProps={{ fontWeight: 500 }} />
            </ListItemButton>
          </ListItem>
        </List>
      </Paper>

      <Button
        fullWidth
        variant="outlined"
        color="primary"
        onClick={handleLogout}
        startIcon={<LogoutOutlinedIcon />}
        sx={{
          py: 1.5,
          borderRadius: '16px',
          borderColor: 'rgba(213, 53, 0, 0.3)',
          color: 'primary.main',
          fontWeight: 600,
          backgroundColor: 'rgba(213, 53, 0, 0.05)',
          '&:hover': { backgroundColor: 'rgba(213, 53, 0, 0.1)' }
        }}
      >
        {t.profile.logout}
      </Button>

      <Dialog open={activeModal === 'settings'} onClose={() => setActiveModal(null)} PaperProps={{ sx: dialogPaperSx }}>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700 }}>
          {t.profile.settings}
          <IconButton onClick={() => setActiveModal(null)} sx={{ color: '#888' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: '12px !important' }}>
          <TextField
            label={lang === 'ua' ? "Ім'я" : 'Display Name'}
            fullWidth
            value={draftProfile.name}
            onChange={(e) => setDraftProfile({ ...draftProfile, name: e.target.value })}
            InputLabelProps={{ sx: { color: '#888' } }}
            InputProps={{ sx: { color: '#fff', borderRadius: '12px' } }}
          />
          <TextField
            label={lang === 'ua' ? 'Нікнейм' : 'Username'}
            fullWidth
            value={draftProfile.handle}
            onChange={(e) => setDraftProfile({ ...draftProfile, handle: e.target.value })}
            InputLabelProps={{ sx: { color: '#888' } }}
            InputProps={{ sx: { color: '#fff', borderRadius: '12px' } }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button onClick={() => setActiveModal(null)} sx={{ color: '#888', textTransform: 'none' }}>
            {lang === 'ua' ? 'Скасувати' : 'Cancel'}
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveSettings}
            sx={{ backgroundColor: '#D53500', borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}
          >
            {lang === 'ua' ? 'Зберегти' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={activeModal === 'preferences'} onClose={() => setActiveModal(null)} PaperProps={{ sx: dialogPaperSx }}>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700 }}>
          {t.profile.preferences}
          <IconButton onClick={() => setActiveModal(null)} sx={{ color: '#888' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Typography variant="caption" sx={{ color: '#888', fontWeight: 700, display: 'block', mb: 1.5 }}>
            {lang === 'ua' ? 'УЛЮБЛЕНІ ЖАНРИ' : 'FAVORITE GENRES'}
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
            {ALL_GENRES.map((g) => {
              const selected = (prefs.favoriteGenres || []).includes(g.en);
              return (
                <Chip
                  key={g.en}
                  label={lang === 'ua' ? g.ua : g.en}
                  onClick={() => handleToggleGenre(g.en)}
                  sx={{
                    backgroundColor: selected ? '#D53500' : '#2A201A',
                    color: selected ? '#fff' : '#ccc',
                    fontWeight: 600,
                    '&:hover': { backgroundColor: selected ? '#b52d00' : '#3A2B22' },
                  }}
                />
              );
            })}
          </Box>

          <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', mb: 2 }} />

          <FormControlLabel
            control={
              <Switch
                checked={Boolean(prefs.hideSpoilers)}
                onChange={() => handleTogglePref('hideSpoilers')}
                sx={{
                  '& .MuiSwitch-switchBase.Mui-checked': { color: '#D53500' },
                  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: '#D53500' }
                }}
              />
            }
            label={lang === 'ua' ? 'Приховувати спойлери в описах' : 'Hide spoilers in descriptions'}
            sx={{ display: 'flex', justifyContent: 'space-between', ml: 0, mb: 1 }}
            labelPlacement="start"
          />
          <FormControlLabel
            control={
              <Switch
                checked={Boolean(prefs.autoSpeak)}
                onChange={() => handleTogglePref('autoSpeak')}
                sx={{
                  '& .MuiSwitch-switchBase.Mui-checked': { color: '#D53500' },
                  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: '#D53500' }
                }}
              />
            }
            label={lang === 'ua' ? 'Автоозвучка AI-рефлексій' : 'Auto-read AI reflections'}
            sx={{ display: 'flex', justifyContent: 'space-between', ml: 0 }}
            labelPlacement="start"
          />
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button
            fullWidth
            variant="contained"
            onClick={() => setActiveModal(null)}
            sx={{ backgroundColor: '#D53500', borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}
          >
            {lang === 'ua' ? 'Готово' : 'Done'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={activeModal === 'about'} onClose={() => setActiveModal(null)} PaperProps={{ sx: dialogPaperSx }}>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700 }}>
          {t.profile.about}
          <IconButton onClick={() => setActiveModal(null)} sx={{ color: '#888' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
            <Box sx={{ width: 42, height: 42, borderRadius: '12px', backgroundColor: '#2A201A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <AutoAwesomeIcon sx={{ color: '#D53500' }} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: '#D53500', lineHeight: 1.1 }}>
                CineMind
              </Typography>
              <Typography variant="caption" sx={{ color: '#888' }}>
                v2.0.0 • Powered by Gemini AI & Supabase
              </Typography>
            </Box>
          </Box>
          <Typography variant="body2" sx={{ color: '#ccc', lineHeight: 1.6 }}>
            {lang === 'ua'
              ? 'CineMind — твій особистий кінощоденник із підтримкою ШІ та хмарною синхронізацією. Зберігай улюблені моменти, знаходь забуті сцени голосом через AI Детектив та отримуй персональні рефлексії на основі своїх нотаток.'
              : 'CineMind is your personal AI-powered cinema journal with cloud sync. Save favorite moments, find forgotten episodes by voice with AI Detective, and get personal self-discovery reflections based on your notes.'}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button
            fullWidth
            onClick={() => setActiveModal(null)}
            sx={{ color: '#FF9774', backgroundColor: '#2A201A', borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}
          >
            {lang === 'ua' ? 'Закрити' : 'Close'}
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
}