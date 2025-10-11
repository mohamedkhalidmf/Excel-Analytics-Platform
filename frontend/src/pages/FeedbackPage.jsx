import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';
import { Icons } from '../components/Icons';
import Footer from '../components/Footer';

export default function FeedbackPage() {
  const { isDark } = useTheme();
  const [rating, setRating] = useState(0);
  const [feedbackType, setFeedbackType] = useState('general');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    feedback: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate form submission
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      setFormData({ name: '', email: '', feedback: '' });
      setRating(0);
      setFeedbackType('general');
      
      // Reset success message after 5 seconds
      setTimeout(() => setIsSubmitted(false), 5000);
    }, 2000);
  };

  const feedbackTypes = [
    { id: 'general', label: 'General Feedback', icon: <Icons.MessageCircle className="w-5 h-5" /> },
    { id: 'feature', label: 'Feature Request', icon: <Icons.Plus className="w-5 h-5" /> },
    { id: 'bug', label: 'Bug Report', icon: <Icons.AlertCircle className="w-5 h-5" /> },
    { id: 'improvement', label: 'Improvement', icon: <Icons.TrendingUp className="w-5 h-5" /> }
  ];

  return (
    <div className="min-h-screen bg-theme-primary text-theme-primary">
      {/* Background */}
      <div className={`absolute inset-0 ${
        isDark 
          ? 'bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900' 
          : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'
      }`}>
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>
      </div>

      <div className="relative z-10">
        {/* Header */}
        <motion.div 
          className="max-w-4xl mx-auto px-6 pt-20 pb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-orange-600 to-red-600 rounded-2xl flex items-center justify-center">
                <Icons.Star className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className={`text-4xl font-black mb-4 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>
              Share Your Feedback
            </h1>
            <p className={`text-xl ${
              isDark ? 'text-white/70' : 'text-gray-600'
            }`}>
              Help us improve SheeTora with your valuable insights
            </p>
          </div>
        </motion.div>

        {/* Content */}
        <motion.div 
          className="max-w-4xl mx-auto px-6 pb-20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className={`glass-card p-8 ${
            isDark ? '' : 'bg-white border shadow-theme-lg'
          }`}>
            
            {isSubmitted && (
              <motion.div
                className="mb-8 p-6 bg-green-500/10 border border-green-500/20 rounded-xl text-center"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="flex items-center justify-center space-x-2 mb-2">
                  <Icons.Check className="w-6 h-6 text-green-500" />
                  <h3 className="text-green-500 font-bold text-lg">Thank You!</h3>
                </div>
                <p className="text-green-500">
                  Your feedback has been submitted successfully. We appreciate your input!
                </p>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              
              {/* Rating Section */}
              <div>
                <h3 className={`text-lg font-semibold mb-4 ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>
                  How would you rate your experience with SheeTora?
                </h3>
                <div className="flex items-center space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`w-10 h-10 rounded-full transition-all duration-200 ${
                        star <= rating
                          ? 'text-yellow-400 hover:text-yellow-300'
                          : isDark
                            ? 'text-gray-600 hover:text-gray-500'
                            : 'text-gray-300 hover:text-gray-400'
                      }`}
                    >
                      <Icons.Star className="w-8 h-8 fill-current" />
                    </button>
                  ))}
                  <span className={`ml-4 text-sm ${
                    isDark ? 'text-white/70' : 'text-gray-600'
                  }`}>
                    {rating === 0 ? 'Click to rate' : 
                     rating === 1 ? 'Poor' :
                     rating === 2 ? 'Fair' :
                     rating === 3 ? 'Good' :
                     rating === 4 ? 'Very Good' : 'Excellent'}
                  </span>
                </div>
              </div>

              {/* Feedback Type */}
              <div>
                <h3 className={`text-lg font-semibold mb-4 ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>
                  What type of feedback is this?
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {feedbackTypes.map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setFeedbackType(type.id)}
                      className={`p-4 rounded-xl border-2 transition-all duration-200 flex flex-col items-center space-y-2 ${
                        feedbackType === type.id
                          ? 'border-blue-500 bg-blue-500/10'
                          : isDark
                            ? 'border-white/20 hover:border-white/40'
                            : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className={`${
                        feedbackType === type.id ? 'text-blue-500' : 
                        isDark ? 'text-white/70' : 'text-gray-600'
                      }`}>
                        {type.icon}
                      </div>
                      <span className={`text-sm font-medium ${
                        feedbackType === type.id ? 'text-blue-500' : 
                        isDark ? 'text-white' : 'text-gray-900'
                      }`}>
                        {type.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={`block text-sm font-medium mb-2 ${
                    isDark ? 'text-white' : 'text-gray-700'
                  }`}>
                    Name (Optional)
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-300 ${
                      isDark 
                        ? 'bg-white/10 border-white/20 text-white placeholder-white/50 focus:border-blue-400' 
                        : 'bg-white border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500'
                    } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-2 ${
                    isDark ? 'text-white' : 'text-gray-700'
                  }`}>
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-300 ${
                      isDark 
                        ? 'bg-white/10 border-white/20 text-white placeholder-white/50 focus:border-blue-400' 
                        : 'bg-white border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500'
                    } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                    placeholder="your.email@example.com"
                  />
                </div>
              </div>

              {/* Feedback Message */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  isDark ? 'text-white' : 'text-gray-700'
                }`}>
                  Your Feedback *
                </label>
                <textarea
                  name="feedback"
                  value={formData.feedback}
                  onChange={handleChange}
                  required
                  rows={6}
                  className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-300 resize-none ${
                    isDark 
                      ? 'bg-white/10 border-white/20 text-white placeholder-white/50 focus:border-blue-400' 
                      : 'bg-white border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                  placeholder="Tell us what you think about SheeTora. What do you like? What could be improved? Any suggestions?"
                />
              </div>

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-orange-600 to-red-600 text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Icons.Send className="w-5 h-5" />
                    <span>Submit Feedback</span>
                  </>
                )}
              </motion.button>
            </form>
          </div>
        </motion.div>
      </div>

      <Footer />
    </div>
  );
}
