import learnerIcon from '/src/assets/img/Onboard-icns_learner.svg';
import teacherIcon from '/src/assets/img/Onboard-icns_teacher.svg';
import judgeIcon from '/src/assets/img/Onboard-icns_judge.svg';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import logoEskom from '/src/assets/img/logo01.png';

// Import the same assets from SignIn component
import EskomExpoLogoDiscover from "/src/assets/landingpageAssets/EskomExpoLogoDiscover.png";
import EskomExpoExplain from "/src/assets/landingpageAssets/ExpoExplain.png";
import { socialLinks } from "@/pages/home/dataStructures";

import {
  Card,
  CardHeader,
  Button,
  Typography,
} from "@material-tailwind/react";

import { 
  Facebook, 
  Instagram, 
  Twitter, 
  Users,
  GraduationCap,
  Scale,
  UserPlus
} from "lucide-react";

export function SelectUserRegister() {
    const navigate = useNavigate();

    // Colours for the social links (from SignIn component)
    const socialColorMap = {
        Facebook: "hover:text-blue-800",
        Instagram: "hover:text-pink-600",
        Twitter: "hover:text-blue-400",
        Youtube: "hover:text-red-600",
    };

    // Role data for better organization
    const roles = [
        {
            to: "/auth/sign-up",
            icon: learnerIcon,
            title: "Learner",
            description: "Join as a student to develop and showcase your science projects",
            gradient: "from-blue-500 to-indigo-600",
            hoverGradient: "hover:from-blue-600 hover:to-indigo-700"
        },
        {
            to: "/auth/teacherRegistration", 
            icon: teacherIcon,
            title: "Teacher",
            description: "Guide and mentor young scientists in their research journey",
            gradient: "from-green-500 to-teal-600",
            hoverGradient: "hover:from-green-600 hover:to-teal-700"
        },
        {
            to: "/auth/judgeRegistration",
            icon: judgeIcon, 
            title: "Judge",
            description: "Evaluate and provide feedback on student science projects",
            gradient: "from-purple-500 to-pink-600",
            hoverGradient: "hover:from-purple-600 hover:to-pink-700"
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 overflow-hidden relative">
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
                        href="/auth/sign-in" 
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
                {/* Top Content */}
                <div className="w-full text-center mb-8">
                    <h1 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-3">
                        Join the Expo for Young Scientists
                    </h1>
                    <p className="text-base text-gray-600 mb-1.5">
                        Choose your role and become part of our community dedicated to fostering scientific innovation
                    </p>
                    <p className="text-base text-gray-600 mb-6">
                        among young researchers and students across the nation.
                    </p>
                </div>

                {/* Role Selection Section */}
                <section className="flex flex-col items-center">
                    <div className="p-6 rounded-3xl shadow-2xl w-full max-w-5xl bg-gradient-to-br from-white/95 to-blue-50/95 backdrop-blur-sm border border-blue-200 relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-indigo-600/5 rounded-3xl"></div>
                        <div className="relative z-10">
                            {/* Header with Icon */}
                            <div className="text-center mb-6">
                                <div className="w-14 h-14 bg-gradient-to-r from-blue-800 to-indigo-700 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg">
                                    <UserPlus className="w-7 h-7 text-white" aria-hidden="true" />
                                </div>
                                <Typography variant="h2" className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-blue-800 to-indigo-700 bg-clip-text text-transparent mb-2">
                                    Step 1: Choose Your Role
                                </Typography>
                                <div className="w-20 h-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full mx-auto"></div>
                            </div>

                            {/* Role Cards */}
                            <div className="flex flex-wrap gap-6 justify-center">
                                {roles.map((role, index) => (
                                    <Link 
                                        key={role.title}
                                        to={role.to} 
                                        className="group"
                                        aria-label={`Register as ${role.title}`}
                                    >
                                        <Card className={`p-6 w-72 bg-white rounded-2xl shadow-lg hover:shadow-2xl flex flex-col items-center gap-5 transition-all duration-300 transform hover:scale-105 hover:-translate-y-2 border-2 border-transparent hover:border-blue-200 relative overflow-hidden`}>
                                            {/* Gradient background overlay on hover */}
                                            <div className={`absolute inset-0 bg-gradient-to-br ${role.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300 rounded-2xl`}></div>
                                            
                                            {/* Role Icon */}
                                            <div className="relative z-10 p-3 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-full group-hover:from-white group-hover:to-blue-50 transition-all duration-300">
                                                <img 
                                                    className='w-14 h-14 group-hover:scale-110 transition-transform duration-300' 
                                                    src={role.icon} 
                                                    alt={`${role.title} icon`}
                                                    loading="lazy"
                                                />
                                            </div>
                                            
                                            {/* Role Title */}
                                            <div className="text-center relative z-10">
                                                <Typography 
                                                    variant="h4" 
                                                    className="text-xl font-bold text-gray-800 group-hover:text-blue-800 transition-colors duration-300 mb-2"
                                                >
                                                    {role.title}
                                                </Typography>
                                                <p className="text-sm text-gray-600 group-hover:text-gray-700 transition-colors duration-300 leading-relaxed">
                                                    {role.description}
                                                </p>
                                            </div>

                                            {/* Call to Action Button */}
                                            <div className="relative z-10 w-full">
                                                <button className={`w-full py-2.5 px-5 bg-gradient-to-r ${role.gradient} ${role.hoverGradient} text-white font-semibold rounded-xl transition-all duration-300 transform group-hover:shadow-lg text-sm opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0`}>
                                                    Register as {role.title}
                                                </button>
                                            </div>
                                        </Card>
                                    </Link>
                                ))}
                            </div>

                            {/* Additional Information */}
                            <div className="mt-8 text-center">
                                <p className="text-sm text-gray-600 mb-4">
                                    Already have an account?
                                </p>
                                <NavLink 
                                    to="/auth/sign-in" 
                                    className="inline-block bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-2 rounded-full text-sm font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                                >
                                    Sign In Here
                                </NavLink>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

         
            {/* Bottom Wave Animation */}
            <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-r from-blue-800 to-indigo-700 transform -skew-y-1" aria-hidden="true"></div>
            
            {/* Custom Styles */}
            <style jsx>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-20px); }
                }
                
                .animate-float {
                    animation: float 3s ease-in-out infinite;
                }
                
                .slow-spin {
                    animation: spin 8s linear infinite;
                }
            `}</style>
        </div>
    );
}

export default SelectUserRegister;