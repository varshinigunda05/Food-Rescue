
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import './DonateFood.css';

const initialForm = {
  food_name: '',
  category: '',
  description: '',
  quantity: '',
  quantity_unit: 'servings',
  expiry_at: '',
};

function DonateFood({ user, location }) {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  function handleChange(e) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');

    if (!user) {
      setIsError(true);
      setMessage('Please log in before donating food.');
      return;
    }

    if (!location || !Number.isFinite(location.latitude) ||
        !Number.isFinite(location.longitude) || !location.address) {
      setIsError(true);
      setMessage('Please select a valid GPS or manual pickup location first.');
      return;
    }

    if (!form.food_name.trim() || !form.category) {
      setIsError(true);
      setMessage('Please enter the food name and category.');
      return;
    }

    if (!Number.isFinite(Number(form.quantity)) ||
        Number(form.quantity) <= 0) {
      setIsError(true);
      setMessage('Please enter a quantity greater than zero.');
      return;
    }

    const expiryDate = new Date(form.expiry_at);

    if (!form.expiry_at || Number.isNaN(expiryDate.getTime()) ||
        expiryDate <= new Date()) {
      setIsError(true);
      setMessage('Please select a future expiry date and time.');
      return;
    }

    setLoading(true);

    try {
      // First save the food listing.
      const { data: listing, error: listingError } = await supabase
        .from('food_listings')
        .insert({
          donor_id: user.id,
          food_name: form.food_name.trim(),
          category: form.category,
          description: form.description.trim() || null,
          quantity: Number(form.quantity),
          quantity_unit: form.quantity_unit,
          expiry_at: expiryDate.toISOString(),
        })
        .select('id')
        .single();

      if (listingError) throw listingError;

      // Then save its pickup location using the new listing ID.
      const { error: locationError } = await supabase
        .from('food_pickup_locations')
        .insert({
          listing_id: listing.id,
          latitude: location.latitude,
          longitude: location.longitude,
          pickup_address: location.address,
        });

      if (locationError) {
        throw new Error(
          `Food listing was created, but its pickup location could not be saved: ${locationError.message}`
        );
      }

      setIsError(false);
      setMessage('Your food donation and pickup location were saved successfully!');
      setForm(initialForm);
    } catch (error) {
      setIsError(true);
      setMessage(error.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="donate-form" className="donate-section">
      <div className="donate-container">
        <div className="donate-heading">
          <span className="donate-eyebrow">MAKE A DIFFERENCE</span>
          <h2>Donate Surplus Food</h2>
          <p>
            Your extra food can make someone's day. Share it with your community.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="donate-card">
          <div className="donate-card-heading">
            <div className="donate-icon">🍃</div>
            <div>
              <h3>Food Donation Details</h3>
              <p>Enter the details of the food you want to share.</p>
            </div>
          </div>

          <div className="donate-field">
            <label htmlFor="food_name">Food name *</label>
            <input
              id="food_name"
              name="food_name"
              value={form.food_name}
              onChange={handleChange}
              placeholder="e.g. Vegetable rice"
              required
              maxLength={100}
            />
          </div>

          <div className="donate-field">
            <label htmlFor="category">Food category *</label>
            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              required
            >
              <option value="">Choose a category</option>
              <option value="Cooked Food">Cooked Food</option>
              <option value="Raw Food">Raw Food</option>
              <option value="Fruits">Fruits</option>
              <option value="Vegetables">Vegetables</option>
              <option value="Bakery">Bakery</option>
              <option value="Packaged Food">Packaged Food</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="donate-field">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the food, ingredients or important details..."
              rows={4}
            />
          </div>

          <div className="donate-grid">
            <div className="donate-field">
              <label htmlFor="quantity">Quantity *</label>
              <input
                id="quantity"
                type="number"
                name="quantity"
                value={form.quantity}
                onChange={handleChange}
                placeholder="Enter quantity"
                min="0.01"
                step="any"
                required
              />
            </div>

            <div className="donate-field">
              <label htmlFor="quantity_unit">Quantity unit *</label>
              <select
                id="quantity_unit"
                name="quantity_unit"
                value={form.quantity_unit}
                onChange={handleChange}
                required
              >
                <option value="servings">Servings</option>
                <option value="kg">Kilograms</option>
                <option value="packets">Packets</option>
                <option value="plates">Plates</option>
                <option value="boxes">Boxes</option>
              </select>
            </div>
          </div>

          <div className="donate-field">
            <label htmlFor="expiry_at">Food expiry date and time *</label>
            <input
              id="expiry_at"
              type="datetime-local"
              name="expiry_at"
              value={form.expiry_at}
              onChange={handleChange}
              min={new Date(
                Date.now() - new Date().getTimezoneOffset() * 60000
              ).toISOString().slice(0, 16)}
              required
            />
          </div>

          <div className="donate-location-status">
            {location ? (
              <>
                <strong>Pickup location selected</strong>
                <p>{location.address}</p>
                <small>
                  {location.source === 'gps' ? 'GPS location' : 'Manual address'}
                </small>
              </>
            ) : (
              <p>Please select your pickup location above before submitting.</p>
            )}
          </div>

          {message && (
            <div className={`donate-message ${isError ? 'error' : 'success'}`}>
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="donate-submit"
          >
            {loading ? 'Submitting donation...' : 'Submit Food Donation'}
          </button>

          <p className="donate-note">
            Thank you for helping reduce food waste!
          </p>
        </form>
      </div>
    </section>
  );
}

export default DonateFood;
