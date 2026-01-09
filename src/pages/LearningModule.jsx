import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, CheckCircle, BookOpen, Code, Lightbulb, FileText } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

const LearningModule = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [currentModuleIndex, setCurrentModuleIndex] = useState(0);
  const [completedModules, setCompletedModules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourseData();
  }, [courseId]);

  const fetchCourseData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      const courseResponse = await fetch(`/api/courses/${courseId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const courseData = await courseResponse.json();
      setCourse(courseData);

      const modulesResponse = await fetch(`/api/courses/${courseId}/modules`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const modulesData = await modulesResponse.json();
      setModules(modulesData);

      const userResponse = await fetch('/api/users/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const userData = await userResponse.json();
      const enrollment = userData.enrolledCourses?.find(e => e.courseId === courseId);
      setCompletedModules(enrollment?.completedModules || []);

    } catch (error) {
      console.error('Error fetching course data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleModuleComplete = async () => {
    const currentModule = modules[currentModuleIndex];
    if (completedModules.includes(currentModule._id)) return;

    try {
      const token = localStorage.getItem('token');
      await fetch(`/api/courses/${courseId}/modules/${currentModule._id}/complete`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      setCompletedModules([...completedModules, currentModule._id]);

      if (currentModuleIndex < modules.length - 1) {
        setCurrentModuleIndex(currentModuleIndex + 1);
      }
    } catch (error) {
      console.error('Error completing module:', error);
    }
  };

  const handlePrevious = () => {
    if (currentModuleIndex > 0) {
      setCurrentModuleIndex(currentModuleIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentModuleIndex < modules.length - 1) {
      setCurrentModuleIndex(currentModuleIndex + 1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!course || modules.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No modules available</h2>
          <button
            onClick={() => navigate('/courses')}
            className="text-blue-600 hover:underline"
          >
            Back to courses
          </button>
        </div>
      </div>
    );
  }

  const currentModule = modules[currentModuleIndex];
  const isCompleted = completedModules.includes(currentModule._id);
  const progress = (completedModules.length / modules.length) * 100;

  const getModuleIcon = (type) => {
    switch (type) {
      case 'theory':
        return <BookOpen className="w-5 h-5" />;
      case 'practical':
        return <Code className="w-5 h-5" />;
      case 'project':
        return <Lightbulb className="w-5 h-5" />;
      case 'test':
        return <FileText className="w-5 h-5" />;
      default:
        return <BookOpen className="w-5 h-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => navigate(`/courses/${courseId}`)}
              className="text-gray-600 hover:text-gray-900 flex items-center gap-2"
            >
              <ChevronLeft className="w-5 h-5" />
              Back to course
            </button>
            <div className="text-sm text-gray-600">
              Module {currentModuleIndex + 1} of {modules.length}
            </div>
          </div>
          
          <div className="mb-2">
            <h1 className="text-xl font-bold text-gray-900">{course.title}</h1>
            <p className="text-sm text-gray-600">{currentModule.title}</p>
          </div>

          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl shadow-md p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                  {getModuleIcon(currentModule.type)}
                </div>
                <div>
                  <div className="text-sm text-gray-600 uppercase tracking-wide">
                    {currentModule.type}
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {currentModule.title}
                  </h2>
                </div>
              </div>

              <div className="prose max-w-none mb-8">
                <ReactMarkdown
                  components={{
                    code({ node, inline, className, children, ...props }) {
                      const match = /language-(\w+)/.exec(className || '');
                      return !inline && match ? (
                        <SyntaxHighlighter
                          style={vscDarkPlus}
                          language={match[1]}
                          PreTag="div"
                          {...props}
                        >
                          {String(children).replace(/\n$/, '')}
                        </SyntaxHighlighter>
                      ) : (
                        <code className={className} {...props}>
                          {children}
                        </code>
                      );
                    }
                  }}
                >
                  {currentModule.content || '# Module Content\n\nContent will be available soon.'}
                </ReactMarkdown>
              </div>

              {currentModule.resources && currentModule.resources.length > 0 && (
                <div className="mb-8 p-4 bg-blue-50 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-3">Resources</h3>
                  <ul className="space-y-2">
                    {currentModule.resources.map((resource, index) => (
                      <li key={index}>
                        <a
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline flex items-center gap-2"
                        >
                          <FileText className="w-4 h-4" />
                          {resource.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                <button
                  onClick={handlePrevious}
                  disabled={currentModuleIndex === 0}
                  className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <ChevronLeft className="w-5 h-5" />
                  Previous
                </button>

                <div className="flex items-center gap-4">
                  {!isCompleted && (
                    <button
                      onClick={handleModuleComplete}
                      className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 flex items-center gap-2"
                    >
                      <CheckCircle className="w-5 h-5" />
                      Mark Complete
                    </button>
                  )}

                  <button
                    onClick={handleNext}
                    disabled={currentModuleIndex === modules.length - 1}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    Next
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-4 sticky top-24">
              <h3 className="font-bold text-gray-900 mb-4">Course Modules</h3>
              <div className="space-y-2">
                {modules.map((module, index) => {
                  const completed = completedModules.includes(module._id);
                  const current = index === currentModuleIndex;

                  return (
                    <button
                      key={module._id}
                      onClick={() => setCurrentModuleIndex(index)}
                      className={`w-full text-left p-3 rounded-lg transition-colors ${
                        current
                          ? 'bg-blue-100 border-2 border-blue-600'
                          : completed
                          ? 'bg-green-50 border border-green-200'
                          : 'bg-gray-50 border border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <div className="flex-shrink-0 mt-1">
                          {completed ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs text-gray-600 mb-1">
                            Module {index + 1}
                          </div>
                          <div className={`text-sm font-medium ${
                            current ? 'text-blue-900' : 'text-gray-900'
                          }`}>
                            {module.title}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {module.duration || '30 min'}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="text-sm text-gray-600 mb-2">
                  Progress: {completedModules.length}/{modules.length}
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearningModule;
