import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, GraduationCap, Users, Briefcase } from 'lucide-react';

const RoleSelection = () => {
  const navigate = useNavigate();

  const roles = [
    {
      id: 'student',
      title: 'Student',
      description: 'Learn AI fundamentals and build your skills',
      icon: GraduationCap,
      color: 'blue',
      features: [
        'Access to all courses',
        'Interactive learning modules',
        'Earn certifications',
        'Track your progress'
      ]
    },
    {
      id: 'instructor',
      title: 'Instructor',
      description: 'Create courses and teach AI to students worldwide',
      icon: Users,
      color: 'purple',
      features: [
        'Create and manage courses',
        'Track student progress',
        'Earn revenue from courses',
        'Analytics dashboard'
      ]
    },
    {
      id: 'working_professional',
      title: 'Professional',
      description: 'Upskill with industry-specific AI training',
      icon: Briefcase,
      color: 'green',
      features: [
        'Advanced AI courses',
        'Industry certifications',
        'Real-world projects',
        'Career advancement'
      ]
    }
  ];

  const handleRoleSelect = (roleId) => {
    navigate(`/register?role=${roleId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-6xl w-full">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl mb-4">
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Join AIcharya</h1>
          <p className="text-xl text-gray-600">Choose how you want to get started</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {roles.map((role) => {
            const Icon = role.icon;
            const colorClasses = {
              blue: 'from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800',
              purple: 'from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800',
              green: 'from-green-600 to-green-700 hover:from-green-700 hover:to-green-800'
            };

            return (
              <div
                key={role.id}
                onClick={() => handleRoleSelect(role.id)}
                className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all cursor-pointer group overflow-hidden"
              >
                <div className={`bg-gradient-to-br ${colorClasses[role.color]} p-8 text-white`}>
                  <Icon className="w-12 h-12 mb-4" />
                  <h2 className="text-2xl font-bold mb-2">{role.title}</h2>
                  <p className="text-blue-100">{role.description}</p>
                </div>

                <div className="p-6">
                  <ul className="space-y-3 mb-6">
                    {role.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-2 text-gray-700">
                        <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <svg className="w-3 h-3 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button className="w-full py-3 bg-gray-100 text-gray-700 rounded-lg group-hover:bg-gray-900 group-hover:text-white transition-colors font-medium">
                    Get Started as {role.title}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-8">
          <p className="text-gray-600">
            Already have an account?{' '}
            <button
              onClick={() => navigate('/login')}
              className="text-blue-600 font-semibold hover:underline"
            >
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;
