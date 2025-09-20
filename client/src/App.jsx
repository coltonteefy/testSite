import HomePage from '@/components/HomePage';
import { AppProvider } from '@/context/AppContext';

const App = () => (
  <AppProvider>
    <HomePage />
  </AppProvider>
);

export default App;
