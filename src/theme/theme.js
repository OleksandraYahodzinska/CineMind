import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#D53500',
    },
    secondary: {
      main: '#FF9774',
    },
    background: {
      default: '#121212', 
      paper: '#1E1E1E',
    },
    custom: {
      brownBg: '#31261E',
    }
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h6: {
      fontWeight: 700,
    }
  },
  shape: {
    borderRadius: 16, 
  },
  components: {
    MuiBottomNavigationAction: {
      styleOverrides: {
        root: {
          color: '#888888',
          '&.Mui-selected': {
            color: '#D53500 !important',
          },
        },
      },
    },
  },
});