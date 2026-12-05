
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Leaf, Mail, Lock, User, Phone } from 'lucide-react';

export default function Auth({ onSuccess, onCancel }) {
  const [isLogin, setIsLogin] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [accountType, setAccountType] = useState('individual');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const accountTypes = [
    { value: 'individual', label: 'Individual' },
    { value: 'restaurant', label: 'Restaurant' },
    { value: 'grocery_store', label: 'Grocery Store' },
    { value: 'ngo', label: 'NGO' }
  ];

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password
        });

        if (error) throw error;

        onSuccess?.(data.user);
      } else {
        if (!fullName.trim()) {
          throw new Error('Please enter your full name.');
        }

        const { data, error } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              phone: phone.trim() || null,
              account_type: accountType,
              role: accountType
            }
          }
        });

        if (error) throw error;

        if (data.session) {
          onSuccess?.(data.user);
        } else {
          setMessage(
            'Registration successful! Please verify your email before logging in.'
          );
        }
      }
    } catch (err) {
      console.error('Authentication error:', err);
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F8F4] flex items-center justify-center p-5">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-xl p-8">

        <div className="text-center mb-7">
          <div className="bg-green-800 p-3 rounded-2xl inline-block">
            <Leaf className="text-white" size={30} />
          </div>

          <h1 className="text-3xl font-bold text-green-950 mt-4">
            FoodRescue
          </h1>

          <p className="text-gray-500 mt-2">
            {isLogin
              ? 'Welcome back! Sign in to continue.'
              : 'Join us in reducing food waste.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          {!isLogin && (
            <>
              <div>
                <label className="text-sm font-medium">Full Name</label>
                <div className="flex items-center border rounded-xl px-3 mt-1">
                  <User size={18} className="text-gray-400" />
                  <input
                    required
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full p-3 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Phone Number</label>
                <div className="flex items-center border rounded-xl px-3 mt-1">
                  <Phone size={18} className="text-gray-400" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="Enter phone number"
                    className="w-full p-3 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Account Type</label>
                <select
                  value={accountType}
                  onChange={e => setAccountType(e.target.value)}
                  className="w-full border rounded-xl p-3 mt-1 bg-white"
                >
                  {accountTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div>
            <label className="text-sm font-medium">Email Address</label>
            <div className="flex items-center border rounded-xl px-3 mt-1">
              <Mail size={18} className="text-gray-400" />
              <input
                required
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full p-3 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Password</label>
            <div className="flex items-center border rounded-xl px-3 mt-1">
              <Lock size={18} className="text-gray-400" />
              <input
                required
                type="password"
                minLength={6}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full p-3 outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="text-red-600 text-sm">{error}</p>
          )}

          {message && (
            <p className="text-green-700 text-sm">{message}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-800 text-white py-3 rounded-xl font-semibold hover:bg-green-900 disabled:opacity-50"
          >
            {loading
              ? 'Please wait...'
              : isLogin ? 'Login' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          {isLogin
            ? "Don't have an account?"
            : 'Already have an account?'}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
              setMessage('');
            }}
            className="text-green-800 font-bold ml-2"
          >
            {isLogin ? 'Sign Up' : 'Login'}
          </button>
        </p>

        <button
          type="button"
          onClick={onCancel}
          className="w-full text-gray-500 text-sm mt-4 hover:text-green-800"
        >
          Back to Home
        </button>

      </div>
    </div>
  );
}
