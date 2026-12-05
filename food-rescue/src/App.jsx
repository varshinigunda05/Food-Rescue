
import './App.css';
import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import LocationPicker from './components/LocationPicker';
import Auth from './components/Auth';
import DonateFood from './components/DonateFood';
import Portal from './components/Portal';

function App() {
  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession();

      if (mounted) {
        if (error) {
          console.error('Session error:', error.message);
        }

        setUser(data?.session?.user ?? null);
        setCheckingSession(false);
      }
    }

    checkSession();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    setUser(null);
    setShowAuth(false);
  }

  function scrollToSection(sectionId) {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  function handleDonate() {
    if (!user) {
      setShowAuth(true);
      return;
    }

    scrollToSection('donate-form');
  }

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center text-green-800">
        Loading FoodRescue...
      </div>
    );
  }

  if (showAuth && !user) {
    return (
      <Auth
        onSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          setShowAuth(false);
        }}
        onCancel={() => setShowAuth(false)}
      />
    );
  }

  // Kept only for backwards-compatible markup below; the active UI is Portal.
  const dashboard = { title: '', description: '', actions: [] };

  return (
    <>
      <Navbar
        user={user}
        onLogin={() => setShowAuth(true)}
        onLogout={handleLogout}
        onDonate={handleDonate}
      />

      <Hero onDonate={handleDonate} />

      {user && (
        <Portal user={user} selectedLocation={selectedLocation} />
      )}
      {false && (
        <section className="dashboard-section">
          <div className="dashboard-container">
            <p className="dashboard-welcome">
              Welcome, {user.user_metadata?.full_name || user.email}!
            </p>

            <h2 className="dashboard-title">
              {dashboard.title}
            </h2>

            <p className="dashboard-description">
              {dashboard.description}
            </p>

            <div
              id="dashboard-actions"
              className="dashboard-actions"
            >
              {dashboard.actions.map((action) => (
                <button
                  key={action}
                  type="button"
                  className="dashboard-action-card"
                  onClick={() => {
                    const lowerAction = action.toLowerCase();

                    if (
                      lowerAction.includes('browse') ||
                      lowerAction.includes('donations')
                    ) {
                      scrollToSection('browse');
                    } else if (lowerAction.includes('request')) {
                      alert('Food request feature is coming next!');
                    } else {
                      handleDonate();
                    }
                  }}
                >
                  <h3>{action}</h3>
                  <p>Explore this section of FoodRescue.</p>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="location" className="location-section">
        <div className="location-container">
          <div className="location-heading">
            <h2>Find Food Around You</h2>
            <p>
              Choose your location to discover or donate food nearby.
            </p>
          </div>

          <LocationPicker
  onLocationChange={setSelectedLocation}
/>
        </div>
      </section>

      <section id="browse" className="browse-section">
        <div className="browse-container">
          <h2 className="browse-title">
            Available Food Donations
          </h2>

          <p className="browse-description">
            Discover surplus food shared by your community.
          </p>

          <div className="empty-food-card">
            <div className="empty-food-icon">🥗</div>

            <h3>No food donations available yet</h3>

            <p>
              Be the first to share surplus food with your community!
            </p>
          </div>
        </div>
      </section>

      {user && (
  <DonateFood
    user={user}
    location={selectedLocation}
  />
)}
    </>
  );
}

export default App;
