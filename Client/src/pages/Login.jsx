import React, { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { FiMail, FiLock, FiArrowRight, FiArrowLeft } from "react-icons/fi";
import AuthLayout from "../components/AuthLayout";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showOTP, setShowOTP] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, verifyOTP } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      let data;

      if (!showOTP) {
        data = await login(email, password);
      } else {
        data = await verifyOTP(email, otp);
      }

      navigate(data.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      if (err?.needsVerification) {
        setShowOTP(true);
        setError(
          "Your account is not verified. A new OTP has been sent to your email."
        );
      } else {
        setError(
          typeof err === "string"
            ? err
            : err?.message || "Unable to sign in. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    setShowOTP(false);
    setOtp("");
    setError("");
  };

  return (
    <AuthLayout
      title={showOTP ? "Verify your account" : "Welcome back"}
      subtitle={showOTP ? `Enter the verification code for ${email}` : "Sign in to discover and book your next event."}
    >
      {error && (
        <div
          role="alert"
          aria-live="polite"
          className={`mb-4 break-words rounded-lg border px-3 py-2.5 text-sm leading-5 ${
            showOTP && error.includes("not verified")
              ? "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300"
              : "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
          }`}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="login-form">
        {!showOTP ? (
          <>
            {/* Email */}
            <div className="min-w-0">
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Email address
              </label>

              <div className="relative">
                <FiMail
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-gray-400 dark:text-gray-500"
                />

                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-h-11 w-full min-w-0 rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-base text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-gray-500 focus:ring-2 focus:ring-gray-200 dark:border-gray-600 dark:bg-[#15171C] dark:text-white dark:placeholder:text-gray-500 dark:focus:border-gray-400 dark:focus:ring-gray-700 sm:text-sm"
                />
              </div>
            </div>

            {/* Password */}
            <div className="min-w-0">
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Password
              </label>

              <div className="relative">
                <FiLock
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-gray-400 dark:text-gray-500"
                />

                <input
                  id="login-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-11 w-full min-w-0 rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-base text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-gray-500 focus:ring-2 focus:ring-gray-200 dark:border-gray-600 dark:bg-[#15171C] dark:text-white dark:placeholder:text-gray-500 dark:focus:border-gray-400 dark:focus:ring-gray-700 sm:text-sm"
                />
              </div>
            </div>
          </>
        ) : (
          <>
            {/* OTP */}
            <div className="min-w-0">
              <label
                htmlFor="login-otp"
                className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Verification code
              </label>

              <input
                id="login-otp"
                name="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                title="Enter the 6-digit verification code"
                placeholder="Enter 6-digit OTP"
                required
                maxLength={6}
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                className="min-h-14 w-full min-w-0 rounded-lg border border-gray-200 bg-white px-2 py-2.5 text-center text-lg font-semibold tracking-[0.3em] text-gray-900 outline-none transition placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-gray-400 focus:border-gray-500 focus:ring-2 focus:ring-gray-200 dark:border-gray-600 dark:bg-[#15171C] dark:text-white dark:placeholder:text-gray-500 dark:focus:border-gray-400 dark:focus:ring-gray-700 min-[400px]:tracking-[0.45em] sm:text-xl"
              />
            </div>

            <button
              type="button"
              onClick={handleBackToLogin}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-medium text-gray-500 transition hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 dark:text-gray-400 dark:hover:text-white"
            >
              <FiArrowLeft aria-hidden="true" className="text-xs" />
              Back to login
            </button>
          </>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-gray-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gray-300 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-gray-950 dark:hover:bg-gray-200 dark:focus-visible:ring-gray-700"
        >
          {loading
            ? "Please wait..."
            : showOTP
              ? "Verify and continue"
              : "Sign in"}

          {!loading && (
            <FiArrowRight aria-hidden="true" className="text-xs" />
          )}
        </button>
      </form>

      {/* Register link */}
      {!showOTP && (
        <p className="login-signup break-words text-center text-sm leading-6 text-gray-500 dark:text-gray-400">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-[#6943d5] hover:underline dark:text-[#bba6ff]"
          >
            Create account
          </Link>
        </p>
      )}
    </AuthLayout>
  );
};

export default Login;
