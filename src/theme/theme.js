import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#D53500', // Червоно-помаранчевий
    },
    secondary: {
      main: '#FF9774', // Світліший персиковий
    },
    background: {
      default: '#121212', 
      paper: '#1E1E1E',
    },
    custom: {
      brownBg: '#31261E', // Коричневий для активної іконки у футері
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
          color: '#888888', // Сірі неактивні іконки
          '&.Mui-selected': {
            color: '#D53500 !important', // Примусово червоно-помаранчевий для активних
          },
        },
      },
    },
  },
});