
import { ArrowRight, Heart, MapPin, Leaf, Utensils } from 'lucide-react';
import './Hero.css';

export default function Hero({ onDonate }) {
  return (
    <section className="hero-section">
      <div className="hero-background-shape hero-shape-one" />
      <div className="hero-background-shape hero-shape-two" />

      <div className="hero-container">
        <div className="hero-content">
          <div className="hero-label">
            <Heart size={15} />
            <span>Together Against Food Waste</span>
          </div>

          <h1 className="hero-title">
            Good Food.
            <br />
            Better Future.
            <br />
            <span>Second Chances.</span>
          </h1>

          <p className="hero-description">
            Every meal matters. Connect surplus food with people who need it.
            Together, we can make every meal count and build a world with
            less food waste.
          </p>

          <div className="hero-buttons">
            <a href="#browse" className="hero-primary-button">
              Explore Food
              <ArrowRight size={19} />
            </a>

            <button
              type="button"
              onClick={onDonate}
              className="hero-secondary-button"
            >
              Donate Food
            </button>
          </div>

          <div className="hero-highlights">
            <div className="hero-highlight">
              <div className="hero-highlight-icon">
                <Utensils size={19} />
              </div>
              <div>
                <strong>Share Food</strong>
                <span>Reduce surplus waste</span>
              </div>
            </div>

            <div className="hero-highlight">
              <div className="hero-highlight-icon">
                <MapPin size={19} />
              </div>
              <div>
                <strong>Help Nearby</strong>
                <span>Support your community</span>
              </div>
            </div>

            <div className="hero-highlight">
              <div className="hero-highlight-icon">
                <Leaf size={19} />
              </div>
              <div>
                <strong>Save Resources</strong>
                <span>Build a better future</span>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-image-frame">
            <img
              src="https://images.unsplash.com/photo-1547592180-85f173990554?w=1200&auto=format&fit=crop&q=85"
              alt="Fresh, colorful meal ready to be shared"
              className="hero-image"
            />

            <div className="hero-image-overlay" />

            <div className="hero-image-caption">
              <div className="hero-caption-icon">
                <Utensils size={22} />
              </div>
              <div>
                <strong>Share More. Waste Less.</strong>
                <p>One donation can make a difference.</p>
              </div>
            </div>
          </div>

          <div className="hero-floating-note">
            <span className="hero-floating-icon">
              <Heart size={17} fill="currentColor" />
            </span>
            <div>
              <strong>Small acts, big impact</strong>
              <p>Good food deserves a second chance.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
