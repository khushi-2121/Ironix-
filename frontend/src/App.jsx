import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { IntroProvider } from './context/IntroContext';
import { SettingsProvider } from './context/SettingsContext';
import CinematicIntro from './components/intro/CinematicIntro';
import AppRoutes from './routes/AppRoutes';

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SettingsProvider>
          <IntroProvider>
            <CinematicIntro />
            <AppRoutes />
          </IntroProvider>
        </SettingsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
