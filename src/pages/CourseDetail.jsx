import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { BookOpen, Clock, Users, Star, Award, Play, CheckCircle, Lock } from 'lucide-react';

const CourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolled, setEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    fetchCourseDetails();
    checkEnrollment();
  }, [id]);

  const fetchCourseDetails = async () => {
    try {
      const response = await fetch(`/api/courses/${id}`);
      const data = await response.json();
      setCourse(data);
    } catch (error) {
      console.error('Error fetching course:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkEnrollment = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch('/api/users/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      const isEnrolled = data.enrolledCourses?.some(e => e.courseId === id);
      setEnrolled(isEnrolled);
    } catch (error) {
      console.error('Error checking enrollment:', error);
    }
  };

  const handleEnroll = async () => {
    const token = localStorage.getItem('token');
    
    if (!token) {
      navigate('/login', { state: { from: `/courses/${id}` } });
      return;
    }

    setEnrolling(true);
    try {
      if (course.pricing.type === 'paid') {
        const response = await fetch('/api/payments/create-order', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            amount: course.pricing.amount,
            currency: course.pricing.currency || 'INR',
            courseId: id,
            type: 'course'
          })
        });

        const data = await response.json();
        
        if (data.success) {
          const options = {
            key: process.env.REACT_APP_RAZORPAY_KEY_ID,
            amount: data.order.amount,
            currency: data.order.currency,
            name: 'AIcharya',
            description: course.title,
            order_id: data.order.orderId,
            handler: async function (response) {
              const verifyResponse = await fetch('/api/payments/verify-payment', {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify(response)
              });

              const verifyData = await verifyResponse.json();
              
              if (verifyData.success) {
                setEnrolled(true);
                navigate(`/learning/${id}`);
              }
            },
            theme: { color: '#2563eb' }
          };

          const rzp = new window.Razorpay(options);
          rzp.open();
        }
      } else {
        const response = await fetch(`/api/courses/${id}/enroll`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          setEnrolled(true);
          navigate(`/learning/${id}`);
        }
      }
    } catch (error) {
      console.error('Enrollment error:', error);
      alert('Failed to enroll. Please try again.');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Course not found</h2>
          <Link to="/courses" className="text-blue-600 hover:underline">
            Browse all courses
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-blue-600 to-purple-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="inline-block px-3 py-1 bg-white/20 rounded-full text-sm mb-4">
                {course.category}
              </div>
              <h1 className="text-4xl font-bold mb-4">{course.title}</h1>
              <p className="text-xl text-blue-100 mb-6">{course.description}</p>
              
              <div className="flex flex-wrap gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span>{course.rating?.average || 4.5} ({course.rating?.count || 0} reviews)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  <span>{course.enrollmentCount || 0} students</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  <span>{course.duration || '8 weeks'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  <span>{course.level}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-lg p-6 text-gray-900">
                <div className="mb-6">
                  {course.pricing.type === 'free' ? (
                    <div className="text-3xl font-bold text-green-600">Free</div>
                  ) : (
                    <div>
                      <div className="text-3xl font-bold">
                        ₹{course.pricing.amount}
                      </div>
                      <div className="text-sm text-gray-600">One-time payment</div>
                    </div>
                  )}
                </div>

                {enrolled ? (
                  <Link
                    to={`/learning/${id}`}
                    className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <Play className="w-5 h-5" />
                    Continue Learning
                  </Link>
                ) : (
                  <button
                    onClick={handleEnroll}
                    disabled={enrolling}
                    className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    {enrolling ? 'Processing...' : 'Enroll Now'}
                  </button>
                )}

                <div className="mt-6 space-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span>Lifetime access</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span>Certificate of completion</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span>Downloadable resources</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span>Instructor support</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">What you'll learn</h2>
              <div className="bg-white rounded-xl shadow-md p-6">
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {course.learningOutcomes?.map((outcome, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{outcome}</span>
                    </li>
                  )) || (
                    <>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">Master core concepts and fundamentals</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">Build real-world projects</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">Apply best practices and industry standards</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">Prepare for certification exams</span>
                      </li>
                    </>
                  )}
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Course Content</h2>
              <div className="bg-white rounded-xl shadow-md overflow-hidden">
                {course.modules?.map((module, index) => (
                  <div key={module._id} className="border-b border-gray-200 last:border-0">
                    <div className="p-4 flex items-center justify-between hover:bg-gray-50">
                      <div className="flex items-center gap-4">
                        {enrolled ? (
                          <Play className="w-5 h-5 text-blue-600" />
                        ) : (
                          <Lock className="w-5 h-5 text-gray-400" />
                        )}
                        <div>
                          <div className="font-semibold text-gray-900">
                            Module {index + 1}: {module.title}
                          </div>
                          <div className="text-sm text-gray-600">
                            {module.type} • {module.duration || '30 min'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )) || (
                  <div className="p-4 text-center text-gray-600">
                    Course modules will be available after enrollment
                  </div>
                )}
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Requirements</h2>
              <div className="bg-white rounded-xl shadow-md p-6">
                <ul className="space-y-2 text-gray-700">
                  {course.prerequisites?.map((req, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-blue-600">•</span>
                      <span>{req}</span>
                    </li>
                  )) || (
                    <>
                      <li className="flex items-start gap-2">
                        <span className="text-blue-600">•</span>
                        <span>Basic computer skills</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-blue-600">•</span>
                        <span>Enthusiasm to learn</span>
                      </li>
                    </>
                  )}
                </ul>
              </div>
            </section>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-4">
              <h3 className="font-bold text-gray-900 mb-4">Course Features</h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                  <span>{course.modules?.length || 12} modules</span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-600" />
                  <span>Self-paced learning</span>
                </li>
                <li className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-blue-600" />
                  <span>Certificate included</span>
                </li>
                <li className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-600" />
                  <span>Community access</span>
                </li>
              </ul>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <h4 className="font-semibold text-gray-900 mb-2">Share this course</h4>
                <div className="flex gap-2">
                  <button className="px-4 py-2 bg-blue-100 text-blue-600 rounded-lg text-sm hover:bg-blue-200">
                    Twitter
                  </button>
                  <button className="px-4 py-2 bg-blue-100 text-blue-600 rounded-lg text-sm hover:bg-blue-200">
                    LinkedIn
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;
