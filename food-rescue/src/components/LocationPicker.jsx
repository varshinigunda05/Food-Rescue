
import { useState } from 'react';
import { MapPin, LocateFixed, LoaderCircle, CheckCircle } from 'lucide-react';

export default function LocationPicker({ onLocationChange }) {
  const [location, setLocation] = useState(null);
  const [manualAddress, setManualAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function updateLocation(result) {
    setLocation(result);
    onLocationChange?.(result);
    setError('');
  }

  function detectLocation() {
    if (!navigator.geolocation) {
      setError('Your browser does not support location detection.');
      return;
    }

    setLoading(true);
    setError('');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;

        try {
          const params = new URLSearchParams({
            format: 'jsonv2',
            lat: latitude,
            lon: longitude,
          });

          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?${params}`
          );

          if (!response.ok) throw new Error('Address lookup failed');

          const data = await response.json();

          updateLocation({
            latitude,
            longitude,
            address: data.display_name || 'GPS location',
            accuracy,
            source: 'gps',
          });
        } catch {
          updateLocation({
            latitude,
            longitude,
            address: 'GPS coordinates selected',
            accuracy,
            source: 'gps',
          });
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        setLoading(false);

        if (err.code === 1) {
          setError('Location permission denied. You can enter an address manually.');
        } else if (err.code === 2) {
          setError('Your location could not be detected. Please try again.');
        } else {
          setError('Location request timed out. Please try again.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  }

  async function findManualAddress(e) {
    e.preventDefault();

    if (!manualAddress.trim()) {
      setError('Please enter your complete pickup address.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams({
        format: 'jsonv2',
        q: manualAddress.trim(),
        limit: '1',
      });

      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?${params}`
      );

      if (!response.ok) throw new Error('Address lookup failed');

      const results = await response.json();

      if (!results.length) {
        throw new Error('Address not found. Please enter a more complete address.');
      }

      const result = results[0];

      updateLocation({
        latitude: Number(result.lat),
        longitude: Number(result.lon),
        address: result.display_name,
        accuracy: null,
        source: 'manual',
      });
    } catch (err) {
      setError(err.message || 'Could not find this address. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="location-picker">
      <div className="location-picker-heading">
        <MapPin size={25} />
        <div>
          <h2>Your Pickup Location</h2>
          <p>Choose where people can collect your food donation.</p>
        </div>
      </div>

      <button
        type="button"
        onClick={detectLocation}
        disabled={loading}
        className="location-primary-button"
      >
        {loading ? <LoaderCircle className="animate-spin" /> : <LocateFixed />}
        {loading ? 'Finding location...' : 'Use My Current Location'}
      </button>

      <div className="location-divider">OR ENTER ADDRESS MANUALLY</div>

      <form onSubmit={findManualAddress}>
        <input
          type="text"
          value={manualAddress}
          onChange={(e) => setManualAddress(e.target.value)}
          placeholder="House / building, street, area, city, PIN code"
          className="location-input"
        />

        <button
          type="submit"
          disabled={loading}
          className="location-secondary-button"
        >
          Find This Address
        </button>
      </form>

      {error && <p className="location-error">{error}</p>}

      {location && (
        <div className="location-confirmation">
          <CheckCircle size={20} />
          <div>
            <strong>Pickup location selected</strong>
            <p>{location.address}</p>
            <small>
              {location.source === 'gps'
                ? 'Detected using your device location'
                : 'Coordinates found from your entered address'}
            </small>
          </div>
        </div>
      )}
    </div>
  );
}
