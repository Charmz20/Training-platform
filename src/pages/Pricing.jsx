import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, X, Zap, Crown, Building2 } from 'lucide-react';

const Pricing = () => {
  const navigate = useNavigate();
  const [billingCycle, setBillingCycle] = useState('monthly');

  const plans = [
    {
      id: 'free',
      name: 'Free',
      icon: Zap,
      price: { monthly: 0, annual: 0 },
      description: 'Perfect for getting started',
      features: [
        '10 beginner courses',
        'Theory modules only',
        'Community forum access',
        'Email support',
        'No certificates'
      ],
      limitations: [
        'No practical modules',
        'No projects',
        'No certifications',
        'Limited support'
      ],
      cta: 'Get Started',
      popular: false,
      color: 'gray'
    },
    {
      id: 'student',
      name: 'Student',
      icon: Zap,
      price: { monthly: 299, annual: 2999 },
      description: 'For individual learners',
      features: [
        'All beginner & intermediate courses',
        'Theory + Practical modules',
        'Basic projects',
        'Course certificates',
        'Email support',
        'Community access',
        'Downloadable resources'
      ],
      limitations: [
        'No advanced courses',
        'No priority support',
        'No career guidance'
      ],
      cta: 'Start Learning',
      popular: false,
      color: 'blue'
    },
    {
      id: 'professional',
      name: 'Professional',
      icon: Crown,
      price: { monthly: 999, annual: 9999 },
      description: 'For serious learners',
      features: [
        'ALL courses (200+)',
        'All module types',
        'Advanced projects',
        'ISO-compliant certificates',
        'Priority support',
        'Career guidance',
        'Networking events',
        'Instructor Q&A sessions',
        'Job board access',
        'Lifetime updates'
      ],
      limitations: [],
      cta: 'Go Professional',
      popular: true,
      color: 'purple'
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      icon: Building2,
      price: { monthly: 'Custom', annual: 'Custom' },
      description: 'For teams and organizations',
      features: [
        'Everything in Professional',
        'Custom course creation',
        'Team management',
        'Advanced analytics',
        'Dedicated account manager',
        'API access',
        'White-label options',
        'SSO integration',
        'Custom branding',
        'Compliance reporting',
        'Bulk licensing'
      ],
      limitations: [],
      cta: 'Contact Sales',
      popular: false,
      color: 'indigo'
    }
  ];

  const handleSelectPlan = async (plan) => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    if (!user.id) {
      navigate('/login', { state: { from: '/pricing', plan: plan.id } });
      return;
    }

    if (plan.id === 'free') {
      navigate('/courses');
      return;
    }

    if (plan.id === 'enterprise') {
      window.location.href = 'mailto:sales@aicharya.com?subject=Enterprise Plan Inquiry';
      return;
    }

    const amount = billingCycle === 'monthly' ? plan.price.monthly : plan.price.annual;
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount,
          currency: 'INR',
          type: 'subscription',
          planId: plan.id,
          billingCycle
        })
      });

      const data = await response.json();
      
      if (data.success) {
        const options = {
          key: process.env.REACT_APP_RAZORPAY_KEY_ID,
          amount: data.order.amount,
          currency: data.order.currency,
          name: 'AIcharya',
          description: `${plan.name} Plan - ${billingCycle}`,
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
              navigate('/dashboard/student', { state: { message: 'Subscription activated successfully!' } });
            }
          },
          prefill: {
            name: `${user.firstName} ${user.lastName}`,
            email: user.email
          },
          theme: {
            color: '#2563eb'
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      }
    } catch (error) {
      console.error('Payment error:', error);
      alert('Failed to initiate payment. Please try again.');
    }
  };

  const colorClasses = {
    gray: {
      bg: 'from-gray-600 to-gray-700',
      border: 'border-gray-300',
      button: 'bg-gray-600 hover:bg-gray-700'
    },
    blue: {
      bg: 'from-blue-600 to-blue-700',
      border: 'border-blue-300',
      button: 'bg-blue-600 hover:bg-blue-700'
    },
    purple: {
      bg: 'from-purple-600 to-purple-700',
      border: 'border-purple-300',
      button: 'bg-purple-600 hover:bg-purple-700'
    },
    indigo: {
      bg: 'from-indigo-600 to-indigo-700',
      border: 'border-indigo-300',
      button: 'bg-indigo-600 hover:bg-indigo-700'
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Choose Your Learning Path
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Start free, upgrade when you're ready. Cancel anytime.
          </p>

          <div className="inline-flex items-center bg-white rounded-lg p-1 shadow-md">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-6 py-2 rounded-md font-medium transition-colors ${
                billingCycle === 'monthly'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle('annual')}
              className={`px-6 py-2 rounded-md font-medium transition-colors ${
                billingCycle === 'annual'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Annual
              <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                Save 17%
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => {
            const Icon = plan.icon;
            const colors = colorClasses[plan.color];

            return (
              <div
                key={plan.id}
                className={`bg-white rounded-2xl shadow-lg overflow-hidden transition-transform hover:scale-105 ${
                  plan.popular ? 'ring-4 ring-purple-600 relative' : ''
                }`}
              >
                {plan.popular && (
                  <div className="absolute top-0 right-0 bg-purple-600 text-white px-4 py-1 text-sm font-semibold rounded-bl-lg">
                    Most Popular
                  </div>
                )}

                <div className={`bg-gradient-to-br ${colors.bg} p-6 text-white`}>
                  <Icon className="w-12 h-12 mb-4" />
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <p className="text-blue-100 text-sm mb-4">{plan.description}</p>
                  
                  <div className="flex items-baseline">
                    {typeof plan.price[billingCycle] === 'number' ? (
                      <>
                        <span className="text-4xl font-bold">₹{plan.price[billingCycle]}</span>
                        <span className="ml-2 text-blue-100">
                          /{billingCycle === 'monthly' ? 'month' : 'year'}
                        </span>
                      </>
                    ) : (
                      <span className="text-4xl font-bold">{plan.price[billingCycle]}</span>
                    )}
                  </div>
                </div>

                <div className="p-6">
                  <button
                    onClick={() => handleSelectPlan(plan)}
                    className={`w-full py-3 ${colors.button} text-white rounded-lg font-semibold transition-colors mb-6`}
                  >
                    {plan.cta}
                  </button>

                  <div className="space-y-3 mb-6">
                    <div className="font-semibold text-gray-900 text-sm">Includes:</div>
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-start gap-2">
                        <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-700">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {plan.limitations.length > 0 && (
                    <div className="space-y-3 pt-6 border-t border-gray-200">
                      <div className="font-semibold text-gray-900 text-sm">Not included:</div>
                      {plan.limitations.map((limitation, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <X className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                          <span className="text-sm text-gray-500">{limitation}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-16 bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">
            Frequently Asked Questions
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Can I switch plans?</h3>
              <p className="text-gray-600 text-sm">
                Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">What payment methods do you accept?</h3>
              <p className="text-gray-600 text-sm">
                We accept UPI, credit/debit cards, net banking, and digital wallets through Razorpay.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Is there a refund policy?</h3>
              <p className="text-gray-600 text-sm">
                Yes, we offer a 30-day money-back guarantee if you're not satisfied with your purchase.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Do you offer student discounts?</h3>
              <p className="text-gray-600 text-sm">
                Yes! Students get 40% off with a valid student ID. Contact support@aicharya.com for details.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-sm text-gray-600">
          <p>All prices in Indian Rupees (INR). Taxes may apply.</p>
          <p className="mt-2">
            Need help choosing? <a href="mailto:support@aicharya.com" className="text-blue-600 hover:underline">Contact our team</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Pricing;
