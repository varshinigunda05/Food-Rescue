
import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function Signup() {
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    password: "",
    accountType: "individual",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const accountTypes = [
    { value: "individual", label: "Individual", icon: "👤" },
    { value: "restaurant", label: "Restaurant", icon: "🍽️" },
    { value: "grocery_store", label: "Grocery Store", icon: "🛒" },
    { value: "ngo", label: "NGO", icon: "💚" },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    const fullName = form.fullName.trim();
    const email = form.email.trim().toLowerCase();
    const accountType = form.accountType.toLowerCase();

    const allowedTypes = [
      "individual",
      "restaurant",
      "grocery_store",
      "ngo",
    ];

    if (!fullName) {
      setMessage("Please enter your full name.");
      setMessageType("error");
      return;
    }

    if (!allowedTypes.includes(accountType)) {
      setMessage("Please select a valid account type.");
      setMessageType("error");
      return;
    }

    if (form.password.length < 6) {
      setMessage("Password must contain at least 6 characters.");
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: form.password,

        options: {
          data: {
            full_name: fullName,
            phone: form.phone.trim() || null,

            // Both values must match database constraints.
            role: accountType,
            account_type: accountType,
          },
        },
      });

      if (error) throw error;

      if (!data.user) {
        throw new Error("Account creation could not be confirmed.");
      }

      if (data.session) {
        setMessage(
          "Account created successfully! Welcome to FoodRescue."
        );
      } else {
        setMessage(
          "Account created! Please check your email and verify your account before logging in."
        );
      }

      setMessageType("success");

      setForm({
        fullName: "",
        phone: "",
        email: "",
        password: "",
        accountType: "individual",
      });

    } catch (error) {
      console.error("Signup error:", error);

      setMessage(error.message || "Unable to create your account.");
      setMessageType("error");

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f8f4] flex items-center justify-center p-5">

      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl overflow-hidden grid md:grid-cols-2">

        {/* Left Section */}
        <div className="bg-green-900 text-white p-10 flex flex-col justify-center">

          <div className="text-4xl mb-6">🌱</div>

          <h1 className="text-4xl font-bold mb-5">
            Join FoodRescue
          </h1>

          <p className="text-green-100 text-lg leading-relaxed">
            Good food deserves a second chance.
            Connect with your community, share surplus
            food and help reduce food waste.
          </p>

          <div className="mt-10 space-y-4 text-green-100">
            <p>✓ Reduce food waste</p>
            <p>✓ Support local communities</p>
            <p>✓ Make every meal count</p>
          </div>

        </div>

        {/* Right Section */}
        <div className="p-8 md:p-12">

          <h2 className="text-3xl font-bold text-gray-900">
            Create Account
          </h2>

          <p className="text-gray-500 mt-2 mb-8">
            Become a part of our food-saving community.
          </p>

          <form onSubmit={handleSignup} className="space-y-5">

            {/* Full Name */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Full Name
              </label>

              <input
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                autoComplete="name"
                required
                className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-green-600"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Phone Number
              </label>

              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
                autoComplete="tel"
                className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-green-600"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email"
                autoComplete="email"
                required
                className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-green-600"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                Password
              </label>

              <div className="flex border border-gray-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-green-600">

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimum 6 characters"
                  autoComplete="new-password"
                  minLength={6}
                  required
                  className="w-full p-3 outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="px-4 text-green-800 font-medium"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>

              </div>
            </div>

            {/* Account Type */}
            <div>
              <label className="block text-sm font-semibold mb-3">
                Select Account Type
              </label>

              <div className="grid grid-cols-2 gap-3">

                {accountTypes.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    aria-pressed={form.accountType === type.value}
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        accountType: type.value,
                      }))
                    }
                    className={`p-4 rounded-xl border text-left transition ${
                      form.accountType === type.value
                        ? "border-green-700 bg-green-50 text-green-900 ring-2 ring-green-600"
                        : "border-gray-200 hover:border-green-500"
                    }`}
                  >
                    <span className="text-2xl block mb-2">
                      {type.icon}
                    </span>

                    <span className="font-semibold text-sm">
                      {type.label}
                    </span>
                  </button>
                ))}

              </div>
            </div>

            {/* Message */}
            {message && (
              <div
                role="status"
                aria-live="polite"
                className={`text-sm p-3 rounded-lg break-words ${
                  messageType === "success"
                    ? "text-green-800 bg-green-50"
                    : "text-red-700 bg-red-50"
                }`}
              >
                {message}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-800 hover:bg-green-900 text-white font-bold p-4 rounded-xl transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{" "}
            <a
              href="/login"
              className="text-green-800 font-bold hover:underline"
            >
              Login
            </a>
          </p>

        </div>

      </div>

    </div>
  );
}
