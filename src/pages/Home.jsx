import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Wifi, Router, CreditCard, MessageSquare, Users, TrendingUp,CheckCircle2,ArrowRight,Calculator } from 'lucide-react';

const Home = () => {
  const [clientCount, setClientCount] = useState(100);
  const pricePerClient = 15;
  const totalPrice = clientCount * pricePerClient;

  const handleSliderChange = (e) => {
    setClientCount(parseInt(e.target.value));
  };

  const handleInputChange = (e) => {
    const value = parseInt(e.target.value) || 0;
    setClientCount(Math.max(0, Math.min(10000, value)));
  };

  const features = [
    {
      icon: <Wifi className="w-8 h-8 text-orange-600" />,
      title: "PPPoE Management",
      description: "Automated Point-to-Point Protocol over Ethernet client authentication and session management with real-time monitoring."
    },
    {
      icon: <Router className="w-8 h-8 text-orange-600" />,
      title: "MikroTik Integration",
      description: "Seamless router management through MikroTik RouterOS API. Control bandwidth, create profiles, and manage network resources."
    },
    {
      icon: <CreditCard className="w-8 h-8 text-orange-600" />,
      title: "M-Pesa Payments",
      description: "Integrated M-Pesa C2B and payment reconciliation. Automatic subscription activation upon successful payment."
    },
    {
      icon: <MessageSquare className="w-8 h-8 text-orange-600" />,
      title: "SMS Notifications",
      description: "Automated SMS alerts via Africa's Talking for payment confirmations and service updates."
    }
  ];

  const benefits = [
    "Automated billing and payment reconciliation",
    "Real-time subscription management",
    "Credit balance tracking system",
    "Comprehensive transaction history",
    "User-friendly client management dashboard",
    "Scalable architecture for growing ISPs",
    "24/7 customer support and regular updates",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="text-center">
            <h1 className="text-5xl sm:text-6xl font-extrabold text-neutral-900 mb-6">
              <span className="text-orange-600">Cortex Auto Bill</span> System
            </h1>
            <p className="text-xl sm:text-2xl text-neutral-700 mb-4 max-w-3xl mx-auto">
              Complete ISP Billing & Network Management Platform
            </p>
            <p className="text-lg text-neutral-600 mb-12 max-w-2xl mx-auto">
              Streamline your Internet Service Provider operations with automated billing, 
              MikroTik integration, M-Pesa payments, and comprehensive client management.
            </p>
            
            <Link 
              to="/login" 
              className="inline-flex items-center px-8 py-4 bg-orange-600 hover:bg-orange-700 
              text-white text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl 
              transition-all duration-200 transform hover:scale-105"
            >
              Get Started
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Payment Success Showcase Section */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 mb-4">
              Seamless Payment Experience
            </h2>
            <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
              Watch your customers effortlessly manage their subscriptions with integrated M-Pesa payments
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="group relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300">
              <picture>
                <source srcSet="/client1.webp" type="image/webp" />
                <img 
                  src="/client1.png" 
                  alt="Customer initiating payment" 
                  className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-300"
                />
              </picture>
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6">
                <p className="text-white font-semibold text-lg">Easy Payment Initiation</p>
              </div>
            </div>
            
            <div className="group relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300">
              <picture>
                <source srcSet="/client2.webp" type="image/webp" />
                <img 
                  src="/client2.png" 
                  alt="Payment processing" 
                  className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-300"
                />
              </picture>
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6">
                <p className="text-white font-semibold text-lg">Secure Processing</p>
              </div>
            </div>
            
            <div className="group relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300">
              <picture>
                <source srcSet="/client3.webp" type="image/webp" />
                <img 
                  src="/client3.png" 
                  alt="Payment successful confirmation" 
                  className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-300"
                />
              </picture>
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6">
                <p className="text-white font-semibold text-lg">Instant Confirmation</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 mb-4">
            Powerful Features for Modern ISPs
          </h2>
          <p className="text-lg text-neutral-600">
            Everything you need to manage your network and billing in one place
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-200"
            >
              <div className="bg-orange-100 w-16 h-16 rounded-xl flex items-center justify-center mb-4">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold text-neutral-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-neutral-600 text-sm">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Benefits Section */}
        <div className="bg-white rounded-2xl shadow-xl p-8 sm:p-12 mb-16">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-3xl font-bold text-neutral-900 mb-6">
                Why Choose Cortex Auto Bill?
              </h3>
              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start">
                    <CheckCircle2 className="w-6 h-6 text-orange-600 mr-3 flex-shrink-0 mt-0.5" />
                    <p className="text-neutral-700">{benefit}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-gradient-to-br from-orange-100 to-amber-100 rounded-xl p-8">
              <div className="text-center">
                <Users className="w-16 h-16 text-orange-600 mx-auto mb-4" />
                <h4 className="text-2xl font-bold text-neutral-900 mb-2">
                  Scale With Confidence
                </h4>
                <p className="text-neutral-700">
                  Built to handle thousands of clients with automated processes, 
                  real-time monitoring, and reliable payment integration.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Pricing Calculator */}
        <div className="bg-white rounded-2xl shadow-xl p-8 sm:p-12">
          <div className="text-center mb-8">
            <div className="bg-orange-100 w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Calculator className="w-8 h-8 text-orange-600" />
            </div>
            <h3 className="text-3xl font-bold text-neutral-900 mb-2">
              Simple, Transparent Pricing
            </h3>
            <h3 className="text-2xl font-bold text-neutral-900 mb-2">
              One time setup fee: Ksh 3000
            </h3>
            <p className="text-lg font-semibold text-neutral-600">
              Monthly fee of Ksh 15 per client
            </p>
          </div>

          <div className="max-w-2xl mx-auto">
            {/* Client Count Display */}
            <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl p-8 mb-6">
              <div className="text-center mb-6">
                <p className="text-neutral-700 font-medium mb-2">Number of Clients</p>
                <div className="flex items-center justify-center gap-4">
                  <input
                    type="number"
                    value={clientCount}
                    onChange={handleInputChange}
                    min="0"
                    max="10000"
                    className="w-32 px-4 py-3 text-2xl font-bold text-center border-2 border-orange-300 
                    rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                  <span className="text-2xl font-bold text-neutral-700">clients</span>
                </div>
              </div>

              {/* Slider */}
              <input
                type="range"
                min="0"
                max="1000"
                value={clientCount}
                onChange={handleSliderChange}
                className="w-full h-3 bg-orange-200 rounded-lg appearance-none cursor-pointer 
                [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 
                [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:rounded-full 
                [&::-webkit-slider-thumb]:bg-orange-600 [&::-webkit-slider-thumb]:cursor-pointer
                [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:h-6 
                [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-orange-600 
                [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:cursor-pointer"
              />
              <div className="flex justify-between text-sm text-neutral-600 mt-2">
                <span>0</span>
                <span>500</span>
                <span>1000+</span>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="bg-neutral-50 rounded-xl p-6 mb-6">
              <div className="flex justify-between items-center mb-4 pb-4 border-b border-neutral-200">
                <span className="text-neutral-700">Price per client</span>
                <span className="text-lg font-semibold text-neutral-900">Ksh {pricePerClient}</span>
              </div>
              <div className="flex justify-between items-center mb-4 pb-4 border-b border-neutral-200">
                <span className="text-neutral-700">Number of clients</span>
                <span className="text-lg font-semibold text-neutral-900">{clientCount}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xl font-bold text-neutral-900">Monthly Total</span>
                <span className="text-3xl font-bold text-orange-600">
                  Ksh {totalPrice.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Feature Highlights */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="flex items-center text-neutral-700">
                <CheckCircle2 className="w-5 h-5 text-orange-600 mr-2 flex-shrink-0" />
                <span className="text-sm">Free updates</span>
              </div>
              <div className="flex items-center text-neutral-700">
                <CheckCircle2 className="w-5 h-5 text-orange-600 mr-2 flex-shrink-0" />
                <span className="text-sm">Cancel anytime</span>
              </div>
              <div className="flex items-center text-neutral-700">
                <CheckCircle2 className="w-5 h-5 text-orange-600 mr-2 flex-shrink-0" />
                <span className="text-sm">24/7 support</span>
              </div>
              <div className="flex items-center text-neutral-700">
                <CheckCircle2 className="w-5 h-5 text-orange-600 mr-2 flex-shrink-0" />
                <span className="text-sm">Free security patches</span>
              </div>
            </div>

            <Link 
              to="/login" 
              className="w-full flex justify-center items-center py-4 px-6 bg-orange-600 
              hover:bg-orange-700 text-white text-lg font-semibold rounded-xl shadow-lg 
              hover:shadow-xl transition-all duration-200"
            >
              Start Managing Your Clients
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="bg-gradient-to-r from-orange-600 to-amber-600 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to Level Up Your ISP Operations?
          </h2>
          <p className="text-xl text-orange-100 mb-8">
            Join modern ISPs using Cortex Auto Bill to automate billing and streamline network management
          </p>
          <Link 
            to="/login" 
            className="inline-flex items-center px-8 py-4 bg-white text-orange-600 
            text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl 
            transition-all duration-200 transform hover:scale-105"
          >
            Access Your Dashboard
            <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-neutral-900 text-neutral-400 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm">
            &copy; {new Date().getFullYear()} Cortex Auto Bill System. All rights reserved.
          </p>
          <p className="text-sm">Mukima Network Solutions</p>
        </div>
      </div>
    </div>
  );
};

export default Home;