import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { FileText, Users, CheckCircle, Clock, Star, MessageSquare } from 'lucide-react';

const InstructorAssignments = () => {
  const { courseId } = useParams();
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [gradeForm, setGradeForm] = useState({
    score: '',
    overallFeedback: '',
    strengths: [],
    areasForImprovement: [],
    suggestions: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssignments();
  }, [courseId]);

  useEffect(() => {
    if (selectedAssignment) {
      fetchSubmissions(selectedAssignment._id);
    }
  }, [selectedAssignment]);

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

  const fetchSubmissions = async (assignmentId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/assignments/${assignmentId}/submissions`, {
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

  const handleGradeSubmission = async () => {
    if (!selectedSubmission || !gradeForm.score) {
      alert('Please enter a score');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/assignments/submissions/${selectedSubmission._id}/grade`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(gradeForm)
      });

      if (response.ok) {
        alert('Assignment graded successfully!');
        setSelectedSubmission(null);
        setGradeForm({
          score: '',
          overallFeedback: '',
          strengths: [],
          areasForImprovement: [],
          suggestions: []
        });
        fetchSubmissions(selectedAssignment._id);
      }
    } catch (error) {
      console.error('Error grading submission:', error);
      alert('Failed to grade submission');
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
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Assignment Management</h1>
          <p className="text-lg text-gray-600">Review and grade student submissions</p>
        </div>

        {selectedSubmission ? (
          <div className="bg-white rounded-xl shadow-md p-6">
            <button
              onClick={() => setSelectedSubmission(null)}
              className="mb-4 text-blue-600 hover:underline"
            >
              ← Back to submissions
            </button>

            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {selectedSubmission.studentId.firstName} {selectedSubmission.studentId.lastName}
              </h2>
              <div className="text-sm text-gray-600">
                Submitted: {new Date(selectedSubmission.submittedAt).toLocaleString()}
                {selectedSubmission.isLate && (
                  <span className="ml-2 text-red-600 font-semibold">(Late)</span>
                )}
              </div>
            </div>

            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-2">Student Submission</h3>
              <div className="whitespace-pre-wrap text-gray-700">
                {selectedSubmission.submissionText || 'No text submission'}
              </div>
              {selectedSubmission.submissionUrl && (
                <div className="mt-3">
                  <a
                    href={selectedSubmission.submissionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    View Submission URL →
                  </a>
                </div>
              )}
              {selectedSubmission.studentNotes && (
                <div className="mt-3 p-3 bg-blue-50 rounded">
                  <div className="text-sm font-semibold text-gray-700">Student Notes:</div>
                  <div className="text-sm text-gray-600">{selectedSubmission.studentNotes}</div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Score (out of {selectedAssignment.totalPoints})
                </label>
                <input
                  type="number"
                  value={gradeForm.score}
                  onChange={(e) => setGradeForm({ ...gradeForm, score: parseFloat(e.target.value) })}
                  max={selectedAssignment.totalPoints}
                  min={0}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter score"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Overall Feedback
                </label>
                <textarea
                  value={gradeForm.overallFeedback}
                  onChange={(e) => setGradeForm({ ...gradeForm, overallFeedback: e.target.value })}
                  rows={6}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Provide detailed feedback on the student's work..."
                />
              </div>

              <button
                onClick={handleGradeSubmission}
                className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-5 h-5" />
                Submit Grade
              </button>
            </div>
          </div>
        ) : selectedAssignment ? (
          <div className="bg-white rounded-xl shadow-md p-6">
            <button
              onClick={() => setSelectedAssignment(null)}
              className="mb-4 text-blue-600 hover:underline"
            >
              ← Back to assignments
            </button>

            <h2 className="text-2xl font-bold text-gray-900 mb-4">{selectedAssignment.title}</h2>
            
            <div className="mb-6 grid grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="text-sm text-gray-600">Total Submissions</div>
                <div className="text-2xl font-bold text-blue-600">{submissions.length}</div>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <div className="text-sm text-gray-600">Graded</div>
                <div className="text-2xl font-bold text-green-600">
                  {submissions.filter(s => s.status === 'graded').length}
                </div>
              </div>
              <div className="p-4 bg-yellow-50 rounded-lg">
                <div className="text-sm text-gray-600">Pending</div>
                <div className="text-2xl font-bold text-yellow-600">
                  {submissions.filter(s => s.status === 'submitted').length}
                </div>
              </div>
            </div>

            <h3 className="text-xl font-semibold text-gray-900 mb-4">Student Submissions</h3>
            <div className="space-y-3">
              {submissions.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  No submissions yet
                </div>
              ) : (
                submissions.map((submission) => (
                  <div
                    key={submission._id}
                    className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900">
                          {submission.studentId.firstName} {submission.studentId.lastName}
                        </div>
                        <div className="text-sm text-gray-600">
                          Submitted: {new Date(submission.submittedAt).toLocaleString()}
                          {submission.isLate && (
                            <span className="ml-2 text-red-600 font-semibold">(Late)</span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        {submission.status === 'graded' && submission.grade ? (
                          <div className="text-center p-2 bg-green-50 rounded-lg">
                            <div className="text-lg font-bold text-green-600">
                              {submission.grade.percentage}%
                            </div>
                            <div className="text-xs text-gray-600">{submission.grade.letterGrade}</div>
                          </div>
                        ) : (
                          <div className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded text-sm font-semibold">
                            Pending Review
                          </div>
                        )}

                        <button
                          onClick={() => setSelectedSubmission(submission)}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                        >
                          {submission.status === 'graded' ? 'View' : 'Grade'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {assignments.length === 0 ? (
              <div className="bg-white rounded-xl shadow-md p-12 text-center">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No assignments yet</h3>
                <p className="text-gray-500">Create your first assignment for this course.</p>
              </div>
            ) : (
              assignments.map((assignment) => (
                <div key={assignment._id} className="bg-white rounded-xl shadow-md p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{assignment.title}</h3>
                      <p className="text-gray-600 mb-3">{assignment.description}</p>
                      
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
                        </div>
                        <div>Points: {assignment.totalPoints}</div>
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedAssignment(assignment)}
                      className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
                    >
                      <Users className="w-4 h-4" />
                      View Submissions
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default InstructorAssignments;
