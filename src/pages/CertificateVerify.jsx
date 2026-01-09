import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle, XCircle, Shield, Award, Calendar } from 'lucide-react';

const CertificateVerify = () => {
  const { certificateNumber } = useParams();
  const [verification, setVerification] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    verifyCertificate();
  }, [certificateNumber]);

  const verifyCertificate = async () => {
    try {
      const response = await fetch(`/api/certifications/verify/${certificateNumber}`);
      const data = await response.json();
      setVerification(data);
    } catch (error) {
      console.error('Verification error:', error);
      setVerification({ valid: false, error: 'Verification failed' });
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Certificate Verification</h1>
          <p className="text-gray-600">Verify the authenticity of AIcharya certificates</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8">
          {verification.valid ? (
            <div>
              <div className="flex items-center justify-center mb-6">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-12 h-12 text-green-600" />
                </div>
              </div>

              <h2 className="text-2xl font-bold text-center text-gray-900 mb-2">
                Certificate Verified
              </h2>
              <p className="text-center text-gray-600 mb-8">
                This certificate is authentic and has been issued by AIcharya
              </p>

              <div className="space-y-6">
                <div className="border-b border-gray-200 pb-4">
                  <div className="text-sm text-gray-600 mb-1">Certificate Number</div>
                  <div className="font-semibold text-gray-900">{verification.certification.certificateNumber}</div>
                </div>

                <div className="border-b border-gray-200 pb-4">
                  <div className="text-sm text-gray-600 mb-1">Recipient</div>
                  <div className="font-semibold text-gray-900">{verification.certification.recipientName}</div>
                </div>

                <div className="border-b border-gray-200 pb-4">
                  <div className="text-sm text-gray-600 mb-1">Course</div>
                  <div className="font-semibold text-gray-900">{verification.certification.courseName}</div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-semibold capitalize">
                      {verification.certification.category.replace(/_/g, ' ')}
                    </span>
                    <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-semibold capitalize">
                      {verification.certification.level}
                    </span>
                  </div>
                </div>

                <div className="border-b border-gray-200 pb-4">
                  <div className="text-sm text-gray-600 mb-1">Grade</div>
                  <div className="font-semibold text-gray-900">
                    {verification.certification.grade} ({verification.certification.finalScore}%)
                  </div>
                </div>

                <div className="border-b border-gray-200 pb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Calendar className="w-4 h-4 text-gray-600" />
                    <div className="text-sm text-gray-600">Issued Date</div>
                  </div>
                  <div className="font-semibold text-gray-900">
                    {new Date(verification.certification.issuedAt).toLocaleDateString()}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Shield className="w-5 h-5 text-green-600" />
                    <div className="font-semibold text-gray-900">ISO Compliance</div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {verification.certification.isoCompliance.iso9001.compliant && (
                      <div className="flex items-center gap-1 text-xs bg-green-50 text-green-700 px-2 py-1 rounded">
                        <CheckCircle className="w-3 h-3" />
                        <span>ISO 9001</span>
                      </div>
                    )}
                    {verification.certification.isoCompliance.iso27001.compliant && (
                      <div className="flex items-center gap-1 text-xs bg-green-50 text-green-700 px-2 py-1 rounded">
                        <CheckCircle className="w-3 h-3" />
                        <span>ISO 27001</span>
                      </div>
                    )}
                    {verification.certification.isoCompliance.iso42001.compliant && (
                      <div className="flex items-center gap-1 text-xs bg-green-50 text-green-700 px-2 py-1 rounded">
                        <CheckCircle className="w-3 h-3" />
                        <span>ISO 42001</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-center mb-6">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
                  <XCircle className="w-12 h-12 text-red-600" />
                </div>
              </div>

              <h2 className="text-2xl font-bold text-center text-gray-900 mb-2">
                {verification.revoked ? 'Certificate Revoked' : 
                 verification.expired ? 'Certificate Expired' : 
                 'Certificate Not Found'}
              </h2>
              <p className="text-center text-gray-600 mb-4">
                {verification.revoked ? 'This certificate has been revoked and is no longer valid.' :
                 verification.expired ? 'This certificate has expired.' :
                 'The certificate number you entered could not be found in our system.'}
              </p>

              {verification.revoked && verification.revokedReason && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
                  <strong>Reason:</strong> {verification.revokedReason}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CertificateVerify;
