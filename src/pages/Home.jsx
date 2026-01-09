import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Award, Globe, Shield, Users, TrendingUp, CheckCircle, Sparkles } from 'lucide-react';

const Home = () => {
  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-20">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              AIcharya: Master AI with Industry-Recognized Certifications
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8">
              Enterprise-level AI training platform with ISO 9001, 27001, and 42001 compliance. 
              Learn in 30+ languages with hands-on projects and expert instruction.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/courses"
                className="px-8 py-4 bg-white text-blue-600 rounded-lg font-semibold text-lg hover:bg-blue-50 transition-colors"
              >
                Explore Courses
              </Link>
              <Link
                to="/get-started"
                className="px-8 py-4 bg-blue-500 text-white rounded-lg font-semibold text-lg hover:bg-blue-400 transition-colors border-2 border-white"
              >
                Get Started Free
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-blue-600 mb-2">1000+</div>
              <div className="text-gray-600">Active Learners</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-purple-600 mb-2">50+</div>
              <div className="text-gray-600">AI Courses</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-green-600 mb-2">30+</div>
              <div className="text-gray-600">Languages</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-orange-600 mb-2">95%</div>
              <div className="text-gray-600">Success Rate</div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Choose Our Platform?</h2>
            <p className="text-xl text-gray-600">Enterprise-grade AI education for everyone</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-6">
                <Shield className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">ISO Compliant</h3>
              <p className="text-gray-600 mb-4">
                Certified under ISO 9001, 27001, and 42001 standards ensuring quality, security, and ethical AI practices.
              </p>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Quality Management</span>
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Information Security</span>
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>AI Governance</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-6">
                <Globe className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Multilingual Support</h3>
              <p className="text-gray-600 mb-4">
                Learn AI in your preferred language with NLP-powered translation and content localization.
              </p>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>30+ Languages</span>
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>AI-Powered Translation</span>
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Localized Content</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
                <Award className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Industry Certifications</h3>
              <p className="text-gray-600 mb-4">
                Earn blockchain-verified certificates recognized by leading companies worldwide.
              </p>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Blockchain Verified</span>
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Industry Recognized</span>
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Lifetime Validity</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Learning Paths for Everyone</h2>
            <p className="text-xl text-gray-600">Tailored AI education for your career stage</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border-2 border-gray-200 rounded-xl p-8 hover:border-blue-500 transition-colors">
              <Users className="w-12 h-12 text-blue-600 mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Students</h3>
              <p className="text-gray-600 mb-4">
                Build a strong foundation in AI with beginner-friendly courses and academic projects.
              </p>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>• Foundational AI concepts</li>
                <li>• Academic project guidance</li>
                <li>• Career preparation</li>
                <li>• Student-friendly pricing</li>
              </ul>
            </div>

            <div className="border-2 border-gray-200 rounded-xl p-8 hover:border-purple-500 transition-colors">
              <TrendingUp className="w-12 h-12 text-purple-600 mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Professionals</h3>
              <p className="text-gray-600 mb-4">
                Upskill with industry-specific AI applications and advanced certifications.
              </p>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>• Industry-specific courses</li>
                <li>• Advanced AI techniques</li>
                <li>• Professional certifications</li>
                <li>• Real-world case studies</li>
              </ul>
            </div>

            <div className="border-2 border-gray-200 rounded-xl p-8 hover:border-green-500 transition-colors">
              <Sparkles className="w-12 h-12 text-green-600 mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Senior Citizens</h3>
              <p className="text-gray-600 mb-4">
                Learn AI at your own pace with accessible content and supportive community.
              </p>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>• Paced learning modules</li>
                <li>• Enhanced accessibility</li>
                <li>• Supportive environment</li>
                <li>• Practical applications</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-br from-blue-600 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Start Your AI Journey?</h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of learners mastering AI with our comprehensive training platform
          </p>
          <Link
            to="/get-started"
            className="inline-block px-8 py-4 bg-white text-blue-600 rounded-lg font-semibold text-lg hover:bg-blue-50 transition-colors"
          >
            Start Learning Today
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
