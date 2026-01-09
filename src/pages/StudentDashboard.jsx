import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Clock, Award, TrendingUp, CheckCircle, PlayCircle, FileText } from 'lucide-react';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [stats, setStats] = useState({
    totalCourses: 0,
    completedCourses: 0,
    inProgressCourses: 0,
    certifications: 0,
    totalHoursLearned: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudentData();
  }, []);

  const fetchStudentData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/users/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        
        const enrolled = data.user.enrolledCourses || [];
        setEnrolledCourses(enrolled);
        
        const completed = enrolled.filter(c => c.status === 'completed').length;
        const inProgress = enrolled.filter(c => c.status === 'in_progress').length;
        
        setStats({
          totalCourses: enrolled.length,
          completedCourses: completed,
          inProgressCourses: inProgress,
          certifications: data.user.certifications?.length || 0,
          totalHoursLearned: Math.round(enrolled.reduce((sum, c) => sum + (c.progress || 0), 0) / 10)
        });
      }
    } catch (error) {
      console.error('Error fetching student data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.firstName}! 👋
          </h1>
          <p className="text-lg text-gray-600">Continue your AI learning journey</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-sm text-gray-500">Total</span>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{stats.totalCourses}</div>
            <div className="text-sm text-gray-600">Enrolled Courses</div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-sm text-gray-500">Completed</span>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{stats.completedCourses}</div>
            <div className="text-sm text-gray-600">Courses Finished</div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <span className="text-sm text-gray-500">Active</span>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{stats.inProgressCourses}</div>
            <div className="text-sm text-gray-600">In Progress</div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Award className="w-6 h-6 text-yellow-600" />
              </div>
              <span className="text-sm text-gray-500">Earned</span>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{stats.certifications}</div>
            <div className="text-sm text-gray-600">Certifications</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-md p-6 mb-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">My Courses</h2>
                <button
                  onClick={() => navigate('/courses')}
                  className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors text-sm font-medium"
                >
                  Browse All Courses
                </button>
              </div>

              {enrolledCourses.length === 0 ? (
                <div className="text-center py-12">
                  <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">No courses yet</h3>
                  <p className="text-gray-500 mb-4">Start your AI learning journey today!</p>
                  <button
                    onClick={() => navigate('/courses')}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    Explore Courses
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {enrolledCourses.map((enrollment) => (
                    <div
                      key={enrollment._id}
                      className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors cursor-pointer"
                      onClick={() => navigate(`/learning/${enrollment.courseId._id}`)}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 mb-1">
                            {enrollment.courseId?.title || 'Course'}
                          </h3>
                          <div className="flex items-center gap-3 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              Last accessed {enrollment.lastAccessedAt ? 
                                new Date(enrollment.lastAccessedAt).toLocaleDateString() : 
                                'Never'}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              enrollment.status === 'completed' ? 'bg-green-100 text-green-700' :
                              enrollment.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {enrollment.status.replace('_', ' ')}
                            </span>
                          </div>
                        </div>
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center gap-2">
                          <PlayCircle className="w-4 h-4" />
                          Continue
                        </button>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Progress</span>
                          <span className="font-semibold text-gray-900">
                            {Math.round(enrollment.progress)}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all"
                            style={{ width: `${enrollment.progress}%` }}
                          ></div>
                        </div>
                        <div className="text-xs text-gray-500">
                          {enrollment.completedModules?.length || 0} modules completed
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={() => navigate('/courses')}
                  className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-left flex items-center gap-3"
                >
                  <BookOpen className="w-5 h-5" />
                  <span className="font-medium">Browse Courses</span>
                </button>
                <button
                  onClick={() => navigate('/certifications')}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-200 text-gray-700 rounded-lg hover:border-blue-300 transition-colors text-left flex items-center gap-3"
                >
                  <Award className="w-5 h-5" />
                  <span className="font-medium">My Certificates</span>
                </button>
                <button
                  onClick={() => navigate('/profile')}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-200 text-gray-700 rounded-lg hover:border-blue-300 transition-colors text-left flex items-center gap-3"
                >
                  <FileText className="w-5 h-5" />
                  <span className="font-medium">View Profile</span>
                </button>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl shadow-md p-6 text-white">
              <h3 className="text-xl font-bold mb-2">Learning Streak 🔥</h3>
              <div className="text-4xl font-bold mb-2">{stats.totalHoursLearned}h</div>
              <p className="text-blue-100 text-sm">Total learning time</p>
              <div className="mt-4 pt-4 border-t border-blue-400">
                <p className="text-sm text-blue-100">
                  Keep up the great work! You're making excellent progress.
                </p>
              </div>
            </div>

            {user?.achievements && user.achievements.length > 0 && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Recent Achievements</h3>
                <div className="space-y-3">
                  {user.achievements.slice(0, 3).map((achievement, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg">
                      <Award className="w-8 h-8 text-yellow-600" />
                      <div>
                        <div className="font-semibold text-gray-900">{achievement.title}</div>
                        <div className="text-xs text-gray-600">
                          {new Date(achievement.earnedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
