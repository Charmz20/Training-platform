import React, { useState, useEffect } from 'react';
import { Award, Download, Share2, CheckCircle, Calendar, ExternalLink } from 'lucide-react';
import jsPDF from 'jspdf';

const Certifications = () => {
  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCertifications();
  }, []);

  const fetchCertifications = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/certifications/my-certifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setCertifications(data);
    } catch (error) {
      console.error('Error fetching certifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = (cert) => {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    doc.setFillColor(240, 248, 255);
    doc.rect(0, 0, 297, 210, 'F');

    doc.setDrawColor(37, 99, 235);
    doc.setLineWidth(3);
    doc.rect(10, 10, 277, 190);

    doc.setDrawColor(147, 51, 234);
    doc.setLineWidth(1);
    doc.rect(15, 15, 267, 180);

    doc.setFontSize(40);
    doc.setTextColor(37, 99, 235);
    doc.text('Certificate of Completion', 148.5, 50, { align: 'center' });

    doc.setFontSize(16);
    doc.setTextColor(75, 85, 99);
    doc.text('This is to certify that', 148.5, 70, { align: 'center' });

    doc.setFontSize(28);
    doc.setTextColor(17, 24, 39);
    doc.text(cert.userName, 148.5, 90, { align: 'center' });

    doc.setFontSize(16);
    doc.setTextColor(75, 85, 99);
    doc.text('has successfully completed', 148.5, 105, { align: 'center' });

    doc.setFontSize(22);
    doc.setTextColor(37, 99, 235);
    doc.text(cert.courseName, 148.5, 125, { align: 'center' });

    doc.setFontSize(12);
    doc.setTextColor(107, 114, 128);
    const issueDate = new Date(cert.issuedDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    doc.text(`Issued on: ${issueDate}`, 148.5, 145, { align: 'center' });
    doc.text(`Certificate Number: ${cert.certificateNumber}`, 148.5, 155, { align: 'center' });

    if (cert.isoCompliance) {
      doc.setFontSize(10);
      doc.setTextColor(34, 197, 94);
      const isoText = `ISO ${cert.isoCompliance.iso9001 ? '9001' : ''} ${cert.isoCompliance.iso27001 ? '27001' : ''} ${cert.isoCompliance.iso42001 ? '42001' : ''} Compliant`;
      doc.text(isoText, 148.5, 165, { align: 'center' });
    }

    doc.setFontSize(10);
    doc.setTextColor(107, 114, 128);
    doc.text('AIcharya - Enterprise AI Training Platform', 148.5, 180, { align: 'center' });
    doc.text('© 2026 Janmoh Technologies Private Limited', 148.5, 188, { align: 'center' });

    doc.save(`${cert.certificateNumber}.pdf`);
  };

  const handleShare = (cert) => {
    const verifyUrl = `${window.location.origin}/verify/${cert.certificateNumber}`;
    
    if (navigator.share) {
      navigator.share({
        title: 'My AIcharya Certificate',
        text: `I've completed ${cert.courseName} on AIcharya!`,
        url: verifyUrl
      });
    } else {
      navigator.clipboard.writeText(verifyUrl);
      alert('Certificate verification link copied to clipboard!');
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full mb-4">
            <Award className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">My Certifications</h1>
          <p className="text-gray-600">
            Your achievements and completed courses
          </p>
        </div>

        {certifications.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <Award className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              No certifications yet
            </h2>
            <p className="text-gray-600 mb-6">
              Complete courses to earn your first certificate
            </p>
            <a
              href="/courses"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Browse Courses
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {certifications.map((cert) => (
              <div
                key={cert._id}
                className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
              >
                <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-6 text-white">
                  <div className="flex items-start justify-between mb-4">
                    <Award className="w-12 h-12" />
                    <CheckCircle className="w-6 h-6 text-green-300" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{cert.courseName}</h3>
                  <p className="text-blue-100 text-sm">Certificate of Completion</p>
                </div>

                <div className="p-6">
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>
                        Issued on {new Date(cert.issuedDate).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                    
                    <div className="text-sm text-gray-600">
                      <span className="font-semibold">Certificate Number:</span>
                      <br />
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {cert.certificateNumber}
                      </code>
                    </div>

                    {cert.skills && cert.skills.length > 0 && (
                      <div>
                        <div className="text-sm font-semibold text-gray-900 mb-2">
                          Skills Acquired:
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {cert.skills.map((skill, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {cert.isoCompliance && (
                      <div className="flex flex-wrap gap-2">
                        {cert.isoCompliance.iso9001 && (
                          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-semibold">
                            ISO 9001
                          </span>
                        )}
                        {cert.isoCompliance.iso27001 && (
                          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-semibold">
                            ISO 27001
                          </span>
                        )}
                        {cert.isoCompliance.iso42001 && (
                          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-semibold">
                            ISO 42001
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleDownloadPDF(cert)}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </button>
                    <button
                      onClick={() => handleShare(cert)}
                      className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                    >
                      <Share2 className="w-4 h-4" />
                      Share
                    </button>
                    <a
                      href={`/verify/${cert.certificateNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors flex items-center justify-center"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-12 bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">About Your Certificates</h2>
          <div className="space-y-3 text-sm text-gray-600">
            <p className="flex items-start gap-2">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <span>All certificates are blockchain-verified for authenticity</span>
            </p>
            <p className="flex items-start gap-2">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <span>Certificates comply with ISO 9001, 27001, and 42001 standards</span>
            </p>
            <p className="flex items-start gap-2">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <span>Share your achievements on LinkedIn and other platforms</span>
            </p>
            <p className="flex items-start gap-2">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <span>Employers can verify your certificates using the unique certificate number</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Certifications;
