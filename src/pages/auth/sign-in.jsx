import {
  Card,
  Input,
  Checkbox,
  Button,
  Typography,
  Alert,
} from "@material-tailwind/react";

import { useState } from "react";
import { 
  Eye, 
  EyeOff, 
  Facebook, 
  Instagram, 
  Twitter, 
  Mail, 
  Lock, 
  AlertCircle,
  CheckCircle,
  Loader2
} from "lucide-react";
import { Link, useNavigate, NavLink } from "react-router-dom";

import EskomExpoLogoDiscover from "/src/assets/landingpageAssets/EskomExpoLogoDiscover.png";
import EskomExpoExplain from "/src/assets/landingpageAssets/ExpoExplain.png";

import { Footer} from "../../widgets/layout/footer"
import { SelectUserRegister} from "@/pages/auth";
import { socialLinks } from "@/pages/home/dataStructures";

// Toast Notification Component
const Toast = ({ message, type, onClose }) => {
  const bgColor = type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500';
  const Icon = type === 'success' ? CheckCircle : type === 'error' ? AlertCircle : AlertCircle;

  return (
    <div className={`fixed top-4 right-4 ${bgColor} text-white px-6 py-4 rounded-lg shadow-lg z-50 flex items-center gap-3 animate-slide-in`}>
      <Icon className="w-5 h-5" />
      <span className="font-medium">{message}</span>
      <button
        onClick={onClose}
        className="ml-4 text-white hover:text-gray-200 transition-colors"
      >
        ×
      </button>
    </div>
  );
};

export function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  // Input validation functions
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password) => {
    return password.length >= 6;
  };

  const validateForm = () => {
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else if (!validatePassword(password)) {
      newErrors.password = "Password must be at least 6 characters long";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Clear error when user starts typing
  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (errors.email) {
      setErrors(prev => ({ ...prev, email: null }));
    }
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (errors.password) {
      setErrors(prev => ({ ...prev, password: null }));
    }
  };

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  const handleSignIn = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/user/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });

      const data = await response.json();

      if (response.ok) {
        showToast("Login successful! Redirecting...", 'success');
        localStorage.setItem("userId", data.user.userid);
        // Store user data more securely (consider using httpOnly cookies in production)
        if (rememberMe) {
          //localStorage.setItem("userId", data.user.userid);
          localStorage.setItem("rememberMe", "true");
        } else {
          sessionStorage.setItem("userId", data.user.userid);
        }
        
        // Small delay to show success message
        setTimeout(() => {
          navigate("/dashboard", {
            state: { userData: data.user },
          });
        }, 1500);
      } else {
        showToast(data.message || "Failed to sign in. Please check your credentials.", 'error');
      }
    } catch (error) {
      console.error("Login Error:", error);
      showToast("Network error. Please check your connection and try again.", 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Enter key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !isLoading) {
      handleSignIn(e);
    }
  };

  // Colours for the social links
  const socialColorMap = {
    Facebook: "hover:text-blue-800",
    Instagram: "hover:text-pink-600",
    Twitter: "hover:text-blue-400",
    Youtube: "hover:text-red-600",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 overflow-hidden relative">
      {/* Toast Notifications */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Science Background Image - Right Side */}
      <div className="absolute top-1/2 right-20 transform -translate-y-1/2 w-80 h-80 opacity-15">
        <img 
          src={EskomExpoExplain}
          alt="Science Background"
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>

      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-20 h-20 bg-blue-500 rounded-full opacity-20 animate-pulse"></div>
        <div className="absolute top-40 right-20 w-16 h-16 bg-indigo-500 rounded-full opacity-30 animate-bounce"></div>
        <div className="absolute bottom-40 left-20 w-12 h-12 bg-blue-600 rounded-full opacity-25 animate-pulse"></div>
        <div className="absolute top-60 left-1/3 w-8 h-8 bg-indigo-400 rounded-full opacity-20 animate-bounce"></div>
        <div className="absolute bottom-20 right-1/3 w-14 h-14 bg-blue-700 rounded-full opacity-30 animate-pulse"></div>
      </div>

      {/* Header Section */}
      <header className="container mx-auto py-6 px-4 flex justify-between items-center relative z-10">
        <div className="flex items-center">
          <img 
            src={EskomExpoLogoDiscover}
            alt="EXPO Logo"
            className="w-18 h-12 rounded object-cover mr-3"
            loading="lazy"
          />
        </div>
        <nav className="flex space-x-8 items-center">
          <NavLink 
            to="/home/landingPage"
            className="text-gray-700 hover:text-blue-600 font-medium transition-colors cursor-pointer"
            aria-label="Go to Home page"
          >
            Home
          </NavLink>
          <a 
            href="/login" 
            className="text-gray-700 hover:text-blue-600 font-medium transition-colors cursor-pointer"
            aria-label="Go to Login page"
          >
            Login
          </a>
          <NavLink 
            to="/auth/select-user-register"
            className="text-gray-700 hover:text-blue-600 font-medium transition-colors cursor-pointer"
            aria-label="Go to Registration page"
          >
            Register
          </NavLink>
        </nav>
        <div className="flex gap-2">
          {socialLinks.map(({ name, href, icon: Icon }) => (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Visit our ${name} page`}
            >
              <Icon className={`w-6 h-6 text-gray-600 cursor-pointer transition-colors ${socialColorMap[name] || "hover:text-blue-600"}`} />
            </a>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 relative z-10">
        <div className="flex flex-col items-center">
          {/* Top Content */}
          <div className="w-full max-w-3xl text-center mb-6">
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-3">
              Expo for Young Scientists App
            </h1>
            <p className="text-base text-gray-600 mb-1.5">
              Project management built for you. Expo for Young Scientists is inspiring Young Scientists and Researchers 
            </p>
            <p className="text-base text-gray-600 mb-3">
              to interact with mentors, join schools and develop their science projects.
            </p>
          </div>

          {/* Login Form - Centered and Bigger */}
          <div className="w-full max-w-lg">
            <form 
              onSubmit={handleSignIn}
              className="p-5 rounded-3xl shadow-2xl w-full bg-gradient-to-br from-white/95 to-blue-50/95 backdrop-blur-sm border border-blue-200 relative"
              noValidate
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-indigo-600/5 rounded-3xl"></div>
              <div className="relative z-10">
                <div className="text-center mb-5">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-800 to-indigo-700 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg">
                    <Lock className="w-6 h-6 text-white" aria-hidden="true" />
                  </div>
                  <h2 className="text-xl font-bold bg-gradient-to-r from-blue-800 to-indigo-700 bg-clip-text text-transparent mb-1">
                    LOGIN
                  </h2>
                  <div className="w-16 h-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full mx-auto"></div>
                </div>

                <div className="flex flex-col gap-4">
                  {/* Email Input */}
                  <div className="relative group">
                    <label htmlFor="email" className="sr-only">
                      Email Address
                    </label>
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-blue-600 transition-colors" aria-hidden="true" />
                    <input
                      id="email"
                      type="email"
                      placeholder="Email / User ID"
                      value={email}
                      onChange={handleEmailChange}
                      onKeyPress={handleKeyPress}
                      className={`w-full pl-10 pr-4 py-2.5 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all duration-300 bg-white/80 hover:bg-white/90 ${
                        errors.email 
                          ? 'border-red-500 focus:border-red-500 focus:ring-red-500' 
                          : 'border-gray-200 focus:border-blue-500'
                      }`}
                      aria-describedby={errors.email ? "email-error" : undefined}
                      aria-invalid={errors.email ? "true" : "false"}
                      disabled={isLoading}
                    />
                    {errors.email && (
                      <p id="email-error" className="text-red-500 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Password Input */}
                  <div className="relative group">
                    <label htmlFor="password" className="sr-only">
                      Password
                    </label>
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-blue-600 transition-colors" aria-hidden="true" />
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Password"
                      value={password}
                      onChange={handlePasswordChange}
                      onKeyPress={handleKeyPress}
                      className={`w-full pl-10 pr-10 py-2.5 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all duration-300 bg-white/80 hover:bg-white/90 ${
                        errors.password 
                          ? 'border-red-500 focus:border-red-500 focus:ring-red-500' 
                          : 'border-gray-200 focus:border-blue-500'
                      }`}
                      aria-describedby={errors.password ? "password-error" : undefined}
                      aria-invalid={errors.password ? "true" : "false"}
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      disabled={isLoading}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    {errors.password && (
                      <p id="password-error" className="text-red-500 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.password}
                      </p>
                    )}
                  </div>

                  {/* Remember Me Checkbox */}
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="remember"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded focus:ring-2"
                      disabled={isLoading}
                    />
                    <label htmlFor="remember" className="text-sm text-gray-600 font-medium cursor-pointer">
                      Remember me
                    </label>
                  </div>

                  {/* Submit Button */}
                  <button 
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-blue-800 to-indigo-700 hover:from-blue-900 hover:to-indigo-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-3 rounded-xl transition-all duration-300 hover:shadow-xl text-sm transform hover:scale-105 active:scale-95 disabled:transform-none disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Signing In...
                      </>
                    ) : (
                      "Login"
                    )}
                  </button>
                </div>

                {/* Registration Link */}
                <div className="mt-4 text-center">
                  <p className="text-xs text-gray-600 mb-2">
                    Not registered? 
                  </p>
                  <NavLink 
                    to="/auth/select-user-register" 
                    className="inline-block bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-1.5 rounded-full text-xs font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    Create account
                  </NavLink>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Feedback Button */}
      <button 
        className="fixed right-4 top-1/2 transform -translate-y-1/2 z-20 bg-gradient-to-b from-blue-800 to-indigo-700 text-white px-2 py-12 rounded-l-lg shadow-lg hover:shadow-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
        aria-label="Provide feedback"
      >
        <div className="transform -rotate-90 text-sm font-semibold">
          Feedback
        </div>
      </button>

      {/* Bottom Wave Animation */}
      <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-r from-blue-800 to-indigo-700 transform -skew-y-1" aria-hidden="true"></div>
      
      {/* Custom Styles */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        
        @keyframes slide-in {
          from { 
            transform: translateX(100%); 
            opacity: 0; 
          }
          to { 
            transform: translateX(0); 
            opacity: 1; 
          }
        }
        
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
        
        .slow-spin {
          animation: spin 8s linear infinite;
        }
      `}</style>
    </div>
  );
}

export default SignIn;