import { useEffect, useMemo, useState } from 'react';
import { Check, Mail, Phone, RefreshCw, Send, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

const emptyState = 'No records found yet.';

function roleOf(user) {
  return user?.user_metadata?.account_type || user?.user_metadata?.role || 'individual';
}

function formatDate(value) {
  if (!value) return 'Not specified';
  return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

function StatusBadge({ status }) {
  return <span className={`portal-status portal-status-${status}`}>{status}</span>;
}

export default function Portal({ user, selectedLocation }) {
  const isNgo = roleOf(user) === 'ngo';
  const [listings, setListings] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadPortal() {
    setLoading(true);
    setError('');

    try {
      if (isNgo) {
        const { data, error: requestError } = await supabase
          .from('food_requests')
          .select('id, listing_id, requester_id, quantity_requested, message, status, created_at')
          .order('created_at', { ascending: false });

        if (requestError) throw requestError;

        const requestRows = data || [];
        const listingIds = [...new Set(requestRows.map((item) => item.listing_id))];
        const requesterIds = [...new Set(requestRows.map((item) => item.requester_id))];
        const [listingResult, profileResult] = await Promise.all([
          listingIds.length
            ? supabase.from('food_listings').select('id, food_name, category, quantity, quantity_unit, expiry_at').in('id', listingIds)
            : Promise.resolve({ data: [], error: null }),
          requesterIds.length
            ? supabase.from('profiles').select('id, full_name, email, phone').in('id', requesterIds)
            : Promise.resolve({ data: [], error: null }),
        ]);

        if (listingResult.error) throw listingResult.error;
        if (profileResult.error) throw profileResult.error;

        const listingsById = Object.fromEntries((listingResult.data || []).map((item) => [item.id, item]));
        const profilesById = Object.fromEntries((profileResult.data || []).map((item) => [item.id, item]));
        setRequests(requestRows.map((item) => ({
          ...item,
          listing: listingsById[item.listing_id],
          requester: profilesById[item.requester_id],
        })));
      } else {
        const { data, error: listingError } = await supabase
          .from('food_listings')
          .select('id, food_name, category, description, quantity, quantity_unit, expiry_at, donor_id')
          .eq('status', 'available')
          .gt('expiry_at', new Date().toISOString())
          .order('expiry_at', { ascending: true });

        if (listingError) throw listingError;
        const rows = data || [];
        const listingIds = rows.map((item) => item.id);
        const { data: locations, error: locationError } = listingIds.length
          ? await supabase.from('food_pickup_locations').select('listing_id, pickup_address, latitude, longitude').in('listing_id', listingIds)
          : { data: [], error: null };
        if (locationError) throw locationError;
        const locationsById = Object.fromEntries((locations || []).map((item) => [item.listing_id, item]));
        setListings(rows.map((item) => ({ ...item, location: locationsById[item.id] })));
      }
    } catch (loadError) {
      setError(loadError.message || 'Could not load the portal data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadPortal(); }, [user.id, isNgo]);

  async function requestDonation(listing) {
    setMessage('');
    setError('');
    if (!selectedLocation?.address) {
      setError('Select your location above before requesting a donation.');
      return;
    }

    const { error: requestError } = await supabase.from('food_requests').insert({
      listing_id: listing.id,
      requester_id: user.id,
      pickup_address: selectedLocation.address,
      latitude: selectedLocation.latitude,
      longitude: selectedLocation.longitude,
      message: 'I would like to request this donation.',
    });

    if (requestError) setError(requestError.message || 'Could not send the request.');
    else setMessage('Donation request sent. The NGO will contact you for confirmation.');
  }

  async function updateRequest(requestId, status) {
    const changes = status === 'accepted' ? { status, ngo_id: user.id } : { status };
    const { error: updateError } = await supabase.from('food_requests').update(changes).eq('id', requestId);
    if (updateError) setError(updateError.message || 'Could not update this request.');
    else loadPortal();
  }

  const title = useMemo(() => (isNgo ? 'NGO Coordination Portal' : 'Community User Portal'), [isNgo]);

  return (
    <section id="portal" className="portal-section">
      <div className="portal-container">
        <div className="portal-heading">
          <div>
            <span className="portal-eyebrow">{isNgo ? 'NGO PORTAL' : 'USER PORTAL'}</span>
            <h2>{title}</h2>
            <p>{isNgo ? 'Review donation requests and contact people who need support.' : 'Find nearby surplus food and request a donation from the community.'}</p>
          </div>
          <button className="portal-refresh" type="button" onClick={loadPortal} disabled={loading}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {message && <div className="portal-message success">{message}</div>}
        {error && <div className="portal-message error">{error}</div>}
        {loading && <p className="portal-empty">Loading portal data...</p>}

        {!loading && isNgo && (
          <div className="portal-grid">
            {requests.length === 0 && <p className="portal-empty">{emptyState} New user requests will appear here.</p>}
            {requests.map((request) => (
              <article className="portal-card" key={request.id}>
                <div className="portal-card-top"><StatusBadge status={request.status} /><span>{formatDate(request.created_at)}</span></div>
                <h3>{request.listing?.food_name || 'Food listing unavailable'}</h3>
                <p>{request.listing?.quantity} {request.listing?.quantity_unit} · Expires {formatDate(request.listing?.expiry_at)}</p>
                <div className="requester-panel">
                  <strong>Requested by</strong>
                  <span>{request.requester?.full_name || 'User'}</span>
                  <small>{request.requester?.email || 'Email unavailable'}</small>
                  {request.requester?.phone && <small>{request.requester.phone}</small>}
                </div>
                <p className="portal-request-message">{request.message || 'No additional message.'}</p>
                <div className="portal-actions">
                  {request.requester?.phone && <a className="portal-contact" href={`tel:${request.requester.phone}`}><Phone size={15} /> Call</a>}
                  {request.requester?.email && <a className="portal-contact" href={`mailto:${request.requester.email}`}><Mail size={15} /> Email</a>}
                  {request.status === 'pending' && <button type="button" onClick={() => updateRequest(request.id, 'accepted')}><Check size={15} /> Accept</button>}
                  {request.status === 'pending' && <button type="button" className="portal-danger" onClick={() => updateRequest(request.id, 'rejected')}><X size={15} /> Reject</button>}
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && !isNgo && (
          <div className="portal-grid">
            {listings.length === 0 && <p className="portal-empty">{emptyState} Available donations will appear here.</p>}
            {listings.map((listing) => (
              <article className="portal-card" key={listing.id}>
                <div className="portal-card-top"><span className="portal-category">{listing.category}</span><span>Expires {formatDate(listing.expiry_at)}</span></div>
                <h3>{listing.food_name}</h3>
                <p>{listing.description || 'Surplus food shared by a community donor.'}</p>
                <strong>{listing.quantity} {listing.quantity_unit}</strong>
                <p className="portal-location">Pickup: {listing.location?.pickup_address || 'Address unavailable'}</p>
                <button type="button" onClick={() => requestDonation(listing)}><Send size={15} /> Request this donation</button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
