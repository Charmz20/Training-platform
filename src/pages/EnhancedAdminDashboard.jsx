import React, { useState, useEffect } from 'react';
import { Users, BookOpen, DollarSign, TrendingUp, Globe, MapPin, CreditCard, Award, BarChart3, PieChart, Activity } from 'lucide-react';

const EnhancedAdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCourses: 0,
    totalRevenue: 0,
    activeLearners: 0
  });
  const [geographicalData, setGeographicalData] = useState([]);
  const [paymentData, setPaymentData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, [activeTab]);

  const fetchAdminData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      if (activeTab === 'geographical') {
        const geoResponse = await fetch('/api/payments/admin/geographical', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (geoResponse.ok) {
          const data = await geoResponse.json();
          setGeographicalData(data.countryStats || []);
        }
      } else if (activeTab === 'payments') {
        const paymentResponse = await fetch('/api/payments/admin/overview', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (paymentResponse.ok) {
          const data = await paymentResponse.json();
          setPaymentData(data);
        }
      }

      setStats({
        totalUsers: 1247,
        totalCourses: 52,
        totalRevenue: 124500,
        activeLearners: 892
      });
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'geographical', label: 'Geographical View', icon: Globe },
    { id: 'payments', label: 'Payment Analytics', icon: CreditCard },
    { id: 'team-reports', label: 'Team Reports', icon: Users },
    { id: 'individual-reports', label: 'Individual Reports', icon: BarChart3 },
    { id: 'improvement', label: 'Self-Improvement', icon: TrendingUp }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-lg text-gray-600">Platform analytics and management</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{stats.totalUsers.toLocaleString()}</div>
            <div className="text-sm text-gray-600">Total Users</div>
            <div className="mt-2 text-xs text-green-600">↑ 12% from last month</div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{stats.totalCourses}</div>
            <div className="text-sm text-gray-600">Active Courses</div>
            <div className="mt-2 text-xs text-green-600">↑ 8% from last month</div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">${(stats.totalRevenue / 1000).toFixed(1)}K</div>
            <div className="text-sm text-gray-600">Total Revenue</div>
            <div className="mt-2 text-xs text-green-600">↑ 24% from last month</div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-orange-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{stats.activeLearners.toLocaleString()}</div>
            <div className="text-sm text-gray-600">Active Learners</div>
            <div className="mt-2 text-xs text-green-600">↑ 15% from last month</div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md mb-6">
          <div className="border-b border-gray-200">
            <div className="flex overflow-x-auto">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-6 py-4 font-medium whitespace-nowrap transition-colors ${
                      activeTab === tab.id
                        ? 'text-blue-600 border-b-2 border-blue-600'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Platform Overview</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-3">User Growth</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Students</span>
                          <span className="font-semibold">892 (71%)</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-blue-600 h-2 rounded-full" style={{ width: '71%' }}></div>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Instructors</span>
                          <span className="font-semibold">124 (10%)</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-purple-600 h-2 rounded-full" style={{ width: '10%' }}></div>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Professionals</span>
                          <span className="font-semibold">231 (19%)</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-green-600 h-2 rounded-full" style={{ width: '19%' }}></div>
                        </div>
                      </div>
                    </div>

                    <div className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-3">Course Categories</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Machine Learning</span>
                          <span className="font-semibold">18 courses</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">NLP</span>
                          <span className="font-semibold">12 courses</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Computer Vision</span>
                          <span className="font-semibold">8 courses</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">LLMs</span>
                          <span className="font-semibold">14 courses</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'geographical' && (
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Geographical Distribution</h3>
                <div className="space-y-4">
                  {geographicalData.length > 0 ? (
                    geographicalData.map((country, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <MapPin className="w-5 h-5 text-blue-600" />
                            <span className="font-semibold text-gray-900">{country._id || 'Unknown'}</span>
                          </div>
                          <span className="text-lg font-bold text-green-600">
                            ${country.revenue?.toLocaleString() || 0}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <div className="text-gray-600">Transactions</div>
                            <div className="font-semibold">{country.transactions || 0}</div>
                          </div>
                          <div>
                            <div className="text-gray-600">Unique Users</div>
                            <div className="font-semibold">{country.uniqueUsers || 0}</div>
                          </div>
                          <div>
                            <div className="text-gray-600">Avg Transaction</div>
                            <div className="font-semibold">
                              ${((country.revenue || 0) / (country.transactions || 1)).toFixed(2)}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <Globe className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">No geographical data available yet</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'payments' && (
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Payment Analytics</h3>
                {paymentData ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="border border-gray-200 rounded-lg p-4">
                        <div className="text-sm text-gray-600 mb-1">Total Revenue</div>
                        <div className="text-2xl font-bold text-gray-900">
                          ${paymentData.statistics?.totalRevenue?.toLocaleString() || 0}
                        </div>
                      </div>
                      <div className="border border-gray-200 rounded-lg p-4">
                        <div className="text-sm text-gray-600 mb-1">Total Transactions</div>
                        <div className="text-2xl font-bold text-gray-900">
                          {paymentData.payments?.length || 0}
                        </div>
                      </div>
                      <div className="border border-gray-200 rounded-lg p-4">
                        <div className="text-sm text-gray-600 mb-1">Avg Transaction</div>
                        <div className="text-2xl font-bold text-gray-900">
                          ${((paymentData.statistics?.totalRevenue || 0) / (paymentData.payments?.length || 1)).toFixed(2)}
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">Payment Methods</h4>
                      <div className="space-y-2">
                        {paymentData.statistics?.paymentMethodStats?.map((method, index) => (
                          <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                            <div className="flex items-center gap-3">
                              <CreditCard className="w-5 h-5 text-gray-600" />
                              <span className="font-medium capitalize">{method._id?.replace('_', ' ')}</span>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold">${method.revenue?.toLocaleString()}</div>
                              <div className="text-sm text-gray-600">{method.count} transactions</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <CreditCard className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No payment data available yet</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'team-reports' && (
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Team Performance Reports</h3>
                <div className="space-y-4">
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Instructor Teams</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                        <div>
                          <div className="font-semibold">AI Fundamentals Team</div>
                          <div className="text-sm text-gray-600">5 instructors, 12 courses</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-blue-600">892 students</div>
                          <div className="text-sm text-gray-600">4.8★ avg rating</div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                        <div>
                          <div className="font-semibold">Advanced AI Team</div>
                          <div className="text-sm text-gray-600">3 instructors, 8 courses</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-purple-600">456 students</div>
                          <div className="text-sm text-gray-600">4.9★ avg rating</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Student Cohorts</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                        <div>
                          <div className="font-semibold">January 2026 Cohort</div>
                          <div className="text-sm text-gray-600">234 students</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-green-600">78% completion</div>
                          <div className="text-sm text-gray-600">Avg score: 85%</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'individual-reports' && (
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Individual Performance Metrics</h3>
                <div className="space-y-4">
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Top Performers</h4>
                    <div className="space-y-2">
                      {[1, 2, 3, 4, 5].map((rank) => (
                        <div key={rank} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                              {rank}
                            </div>
                            <div>
                              <div className="font-semibold">Student {rank}</div>
                              <div className="text-sm text-gray-600">5 courses completed</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-green-600">95%</div>
                            <div className="text-sm text-gray-600">Avg score</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'improvement' && (
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Self-Improvement Guides & Metrics</h3>
                <div className="space-y-6">
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Platform Health Metrics</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-3 bg-green-50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700">Course Completion Rate</span>
                          <span className="text-lg font-bold text-green-600">78%</span>
                        </div>
                        <div className="text-xs text-gray-600">Target: 75% ✓</div>
                      </div>
                      <div className="p-3 bg-yellow-50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700">Student Satisfaction</span>
                          <span className="text-lg font-bold text-yellow-600">4.6/5</span>
                        </div>
                        <div className="text-xs text-gray-600">Target: 4.8/5 ↑</div>
                      </div>
                    </div>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Improvement Recommendations</h4>
                    <div className="space-y-3">
                      <div className="p-3 border-l-4 border-blue-600 bg-blue-50 rounded">
                        <div className="font-semibold text-gray-900 mb-1">Increase Course Diversity</div>
                        <div className="text-sm text-gray-600">Add 5 more courses in underrepresented categories</div>
                      </div>
                      <div className="p-3 border-l-4 border-purple-600 bg-purple-50 rounded">
                        <div className="font-semibold text-gray-900 mb-1">Enhance Student Engagement</div>
                        <div className="text-sm text-gray-600">Implement more interactive assignments and projects</div>
                      </div>
                      <div className="p-3 border-l-4 border-green-600 bg-green-50 rounded">
                        <div className="font-semibold text-gray-900 mb-1">Expand Geographical Reach</div>
                        <div className="text-sm text-gray-600">Target marketing in Asia-Pacific region</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedAdminDashboard;
