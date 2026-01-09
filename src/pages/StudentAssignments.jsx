import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FileText, Clock, CheckCircle, AlertCircle, Upload, Send } from 'lucide-react';

const StudentAssignments = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissionText, setSubmissionText] = useState('');
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [studentNotes, setStudentNotes] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssignments();
    fetchSubmissions();
  }, [courseId]);

  const fetchAssignments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/assignments/course/${courseId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setAssignments(data.assignments || []);
      }
    } catch (error) {
      console.error('Error fetching assignments:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubmissions = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/assignments/my-submissions/student', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setSubmissions(data.submissions || []);
      }
    } catch (error) {
      console.error('Error fetching submissions:', error);
    }
  };

  const handleSubmit = async (assignmentId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/assignments/${assignmentId}/submit`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          submissionText,
          submissionUrl,
          studentNotes
        })
      });

      if (response.ok) {
        alert('Assignment submitted successfully!');
        setSelectedAssignment(null);
        setSubmissionText('');
        setSubmissionUrl('');
        setStudentNotes('');
        fetchSubmissions();
      }
    } catch (error) {
      console.error('Error submitting assignment:', error);
      alert('Failed to submit assignment');
    }
  };

  const getSubmissionStatus = (assignmentId) => {
    const submission = submissions.find(s => s.assignmentId._id === assignmentId);
    return submission?.status || 'not_submitted';
  };

  const getSubmissionGrade = (assignmentId) => {
    const submission = submissions.find(s => s.assignmentId._id === assignmentId);
    return submission?.grade;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Course Assignments</h1>
          <p className="text-lg text-gray-600">Complete and submit your assignments</p>
        </div>

        {selectedAssignment ? (
          <div className="bg-white rounded-xl shadow-md p-6">
            <button
              onClick={() => setSelectedAssignment(null)}
              className="mb-4 text-blue-600 hover:underline"
            >
              ← Back to assignments
            </button>

            <h2 className="text-2xl font-bold text-gray-900 mb-4">{selectedAssignment.title}</h2>
            
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
              <p className="text-gray-700">{selectedAssignment.description}</p>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Instructions</h3>
              <p className="text-gray-700 whitespace-pre-wrap">{selectedAssignment.instructions}</p>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="text-sm text-gray-600">Due Date</div>
                <div className="font-semibold">{new Date(selectedAssignment.dueDate).toLocaleDateString()}</div>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <div className="text-sm text-gray-600">Total Points</div>
                <div className="font-semibold">{selectedAssignment.totalPoints}</div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Submission (Text)
                </label>
                <textarea
                  value={submissionText}
                  onChange={(e) => setSubmissionText(e.target.value)}
                  rows={8}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Type your answer here..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Submission URL (Optional)
                </label>
                <input
                  type="url"
                  value={submissionUrl}
                  onChange={(e) => setSubmissionUrl(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="https://github.com/your-repo or Google Drive link"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes for Instructor (Optional)
                </label>
                <textarea
                  value={studentNotes}
                  onChange={(e) => setStudentNotes(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Any additional notes or questions..."
                />
              </div>

              <button
                onClick={() => handleSubmit(selectedAssignment._id)}
                className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2"
              >
                <Send className="w-5 h-5" />
                Submit Assignment
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {assignments.length === 0 ? (
              <div className="bg-white rounded-xl shadow-md p-12 text-center">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No assignments yet</h3>
                <p className="text-gray-500">Your instructor hasn't posted any assignments for this course.</p>
              </div>
            ) : (
              assignments.map((assignment) => {
                const status = getSubmissionStatus(assignment._id);
                const grade = getSubmissionGrade(assignment._id);
                const isOverdue = new Date() > new Date(assignment.dueDate);

                return (
                  <div key={assignment._id} className="bg-white rounded-xl shadow-md p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">{assignment.title}</h3>
                        <p className="text-gray-600 mb-3">{assignment.description}</p>
                        
                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1 text-gray-600">
                            <Clock className="w-4 h-4" />
                            <span>Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
                            {isOverdue && status === 'not_submitted' && (
                              <span className="ml-2 text-red-600 font-semibold">Overdue</span>
                            )}
                          </div>
                          <div className="text-gray-600">
                            Points: {assignment.totalPoints}
                          </div>
                        </div>
                      </div>

                      <div className="ml-4">
                        {status === 'graded' && grade ? (
                          <div className="text-center p-3 bg-green-50 rounded-lg">
                            <div className="text-2xl font-bold text-green-600">{grade.percentage}%</div>
                            <div className="text-sm text-gray-600">{grade.letterGrade}</div>
                          </div>
                        ) : status === 'submitted' || status === 'under_review' ? (
                          <div className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-semibold">
                            <CheckCircle className="w-5 h-5 inline mr-1" />
                            Submitted
                          </div>
                        ) : (
                          <div className="px-4 py-2 bg-yellow-100 text-yellow-700 rounded-lg font-semibold">
                            <AlertCircle className="w-5 h-5 inline mr-1" />
                            Pending
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => setSelectedAssignment(assignment)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                      >
                        {status === 'not_submitted' ? 'Start Assignment' : 'View Submission'}
                      </button>
                      
                      {grade?.feedback && (
                        <button
                          onClick={() => alert(grade.feedback.overallFeedback)}
                          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                        >
                          View Feedback
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentAssignments;
