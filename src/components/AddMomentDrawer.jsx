import { useState, useRef } from 'react';
import { 
  Box, Typography, Modal, IconButton, TextField, Button, 
  InputAdornment 
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import MicOutlinedIcon from '@mui/icons-material/MicOutlined';
import DeleteIcon from '@mui/icons-material/Delete';

export default function AddMomentDrawer({ open, onClose, isSeries, movieId, initialData, addMoment, editMoment }) {
  const [seasonEp, setSeasonEp] = useState(initialData?.seasonEp || '');
  const [timing, setTiming] = useState(initialData?.time || '');
  const [thoughts, setThoughts] = useState(initialData?.text || '');
  const [image, setImage] = useState(initialData?.image || '');

  const fileInputRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert('File is too large. Maximum size is 10 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = (e) => {
    e.stopPropagation();
    setImage('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSave = () => {
    if (!timing.trim() && !thoughts.trim()) {
      alert("Please enter timing or some thoughts.");
      return;
    }

    const momentData = {
      id: initialData ? initialData.id : `m_${Date.now()}`,
      seasonEp: seasonEp,
      time: timing,
      text: thoughts,
      image: image
    };

    if (initialData) {
      editMoment(movieId, momentData);
    } else {
      addMoment(movieId, momentData);
    }

    onClose(); 
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      sx={{
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
    >
      <Box sx={{ 
        backgroundColor: '#1A1A1C', 
        borderTopLeftRadius: '24px', 
        borderTopRightRadius: '24px',
        p: 3, pb: 5,
        width: '100%', 
        maxWidth: '800px', 
        boxShadow: '0 -4px 24px rgba(0,0,0,0.5)',
        outline: 'none'
      }}>
        <Box sx={{ width: 40, height: 4, backgroundColor: '#333', borderRadius: 2, mx: 'auto', mb: 3 }} />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {initialData ? "Edit moment" : "Add a moment"}
          </Typography>
          <IconButton onClick={onClose} sx={{ backgroundColor: 'rgba(255,255,255,0.05)', color: '#D53500' }}>
            <CloseIcon />
          </IconButton>
        </Box>

        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          {isSeries && (
            <TextField 
              label="Season/Ep" variant="outlined" fullWidth
              value={seasonEp} onChange={(e) => setSeasonEp(e.target.value)}
              placeholder="S3 / Ep11"
              InputLabelProps={{ shrink: true, sx: { color: '#D53500' } }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px', backgroundColor: '#121212' } }}
            />
          )}
          <TextField 
            label="Timing" variant="outlined" fullWidth
            value={timing} onChange={(e) => setTiming(e.target.value)}
            placeholder="12:45"
            InputLabelProps={{ shrink: true, sx: { color: '#D53500' } }}
            InputProps={{ endAdornment: <InputAdornment position="end"><AccessTimeIcon sx={{ color: '#888' }} /></InputAdornment> }}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px', backgroundColor: '#121212' } }}
          />
        </Box>

        <input
          type="file"
          accept="image/png, image/jpeg, image/webp"
          ref={fileInputRef}
          onChange={handleImageUpload}
          style={{ display: 'none' }}
        />

        <Box 
          onClick={() => fileInputRef.current?.click()}
          sx={{ 
            border: '1px dashed rgba(213, 53, 0, 0.5)', 
            borderRadius: '16px', 
            p: image ? 1 : 3, 
            mb: 3, 
            textAlign: 'center', 
            backgroundColor: 'rgba(213, 53, 0, 0.05)', 
            cursor: 'pointer',
            position: 'relative',
            overflow: 'hidden',
            '&:hover': { backgroundColor: 'rgba(213, 53, 0, 0.09)' }
          }}
        >
          {image ? (
            <Box sx={{ position: 'relative' }}>
              <Box
                component="img"
                src={image}
                alt="Moment preview"
                sx={{
                  width: '100%',
                  maxHeight: '200px',
                  objectFit: 'cover',
                  borderRadius: '12px',
                  display: 'block'
                }}
              />
              <IconButton
                size="small"
                onClick={handleRemoveImage}
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  backgroundColor: 'rgba(18, 18, 18, 0.8)',
                  color: '#D53500',
                  '&:hover': { backgroundColor: 'rgba(18, 18, 18, 0.95)' }
                }}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Box>
          ) : (
            <>
              <ImageOutlinedIcon sx={{ color: '#D53500', fontSize: 32, mb: 1 }} />
              <Typography variant="subtitle2" sx={{ color: '#D53500', fontWeight: 600 }}>
                Upload screenshot
              </Typography>
              <Typography variant="caption" sx={{ color: '#888' }}>
                PNG or JPG - up to 10 MB
              </Typography>
            </>
          )}
        </Box>

        <TextField 
          multiline rows={4} variant="outlined" fullWidth placeholder="Your thoughts..."
          value={thoughts} onChange={(e) => setThoughts(e.target.value)}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end" sx={{ position: 'absolute', bottom: 16, right: 16 }}>
                <IconButton sx={{ backgroundColor: 'rgba(213, 53, 0, 0.1)', color: '#D53500' }}>
                  <MicOutlinedIcon />
                </IconButton>
              </InputAdornment>
            ),
          }}
          sx={{ mb: 4, '& .MuiOutlinedInput-root': { borderRadius: '16px', backgroundColor: '#121212' } }}
        />

        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button fullWidth variant="outlined" onClick={onClose} sx={{ py: 1.5, borderRadius: '12px', color: '#ccc', borderColor: '#333' }}>
            Cancel
          </Button>
          <Button 
            fullWidth variant="contained" 
            onClick={handleSave} 
            sx={{ py: 1.5, borderRadius: '12px', fontWeight: 700 }}
          >
            {initialData ? "Save Changes" : "Save Moment"}
          </Button>
        </Box>
      </Box>
    </Modal>
  );
}