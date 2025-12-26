import { useEffect, useState } from 'react';
import { ThemeProvider } from './components/ThemeProvider';
import { HomeMapScreen } from './components/screens/HomeMapScreen';
import { SocialFeedScreen } from './components/screens/SocialFeedScreen';
import { ProfileScreen } from './components/screens/ProfileScreen';
import { RestaurantDetailsScreen } from './components/screens/RestaurantDetailsScreen';
import { SearchFilterScreen } from './components/screens/SearchFilterScreen';
import { RecommendationsScreen } from './components/screens/RecommendationsScreen';
import { LoginScreen } from './components/screens/LoginScreen';
import { SignupScreen } from './components/screens/SignupScreen';

export type Screen = 

  | 'login'
  | 'signup'
  | 'home' 
  | 'social' 
  | 'profile' 
  | 'restaurant-details' 
  | 'search' 
  | 'recommendations';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('login');
const [selectedRestaurantId, setSelectedRestaurantId] = useState<number | null>(null);

  const navigateToScreen = (screen: Screen, data?: any) => {
    if (screen === "restaurant-details" && data?.restaurantId) {
    setSelectedRestaurantId(data.restaurantId);
  }
    setCurrentScreen(screen);
  };

  useEffect(() => {
  const token = localStorage.getItem("token");
  if (token) setCurrentScreen("home");
}, []);



  const renderScreen = () => {
    switch (currentScreen) {
        case 'login':
        return <LoginScreen onNavigate={navigateToScreen} />;
      case 'signup':
        return <SignupScreen onNavigate={navigateToScreen} />;
      case 'home':
        return <HomeMapScreen onNavigate={navigateToScreen} />;
      case 'social':
        return <SocialFeedScreen onNavigate={navigateToScreen} />;
      case 'profile':
        return <ProfileScreen onNavigate={navigateToScreen} />;
      case 'restaurant-details':
        return <RestaurantDetailsScreen 
        onNavigate={navigateToScreen} 
        restaurantId={selectedRestaurantId ?? 1}
        />;
      case 'search':
        return <SearchFilterScreen onNavigate={navigateToScreen} />;
      case 'recommendations':
        return <RecommendationsScreen onNavigate={navigateToScreen} />;
      default:
        return <HomeMapScreen onNavigate={navigateToScreen} />;
    }
  };

  return (
    <ThemeProvider defaultTheme="dark" storageKey="dishcovery-theme">
      <div className="min-h-screen bg-background">
        {renderScreen()}
      </div>
    </ThemeProvider>
  );
}