import Razorpay from 'razorpay';
import crypto from 'crypto';
import Payment from '../models/Payment.js';
import User from '../models/User.js';
import Course from '../models/Course.js';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

export const createOrder = async (orderData) => {
  try {
    const { amount, currency, userId, courseId, type } = orderData;

    const options = {
      amount: amount * 100,
      currency: currency || 'INR',
      receipt: `receipt_${Date.now()}`,
      notes: {
        userId,
        courseId: courseId || 'subscription',
        type
      }
    };

    const order = await razorpay.orders.create(options);

    const payment = new Payment({
      userId,
      courseId,
      amount,
      currency: currency || 'INR',
      paymentMethod: 'razorpay',
      paymentGateway: 'razorpay',
      gatewayTransactionId: order.id,
      paymentStatus: 'pending',
      transactionId: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      metadata: {
        orderType: type,
        ipAddress: orderData.ipAddress,
        location: orderData.location
      }
    });

    await payment.save();

    return {
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      paymentId: payment._id
    };
  } catch (error) {
    console.error('Error creating order:', error);
    throw new Error('Failed to create payment order');
  }
};

export const verifyPayment = async (paymentData) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = paymentData;

    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest('hex');

    if (razorpay_signature === expectedSign) {
      const payment = await Payment.findOne({ gatewayTransactionId: razorpay_order_id });
      
      if (!payment) {
        throw new Error('Payment not found');
      }

      payment.paymentStatus = 'completed';
      payment.paidAt = new Date();
      payment.gatewayTransactionId = razorpay_payment_id;
      await payment.save();

      if (payment.courseId) {
        await enrollUserInCourse(payment.userId, payment.courseId);
      }

      return { verified: true, payment };
    } else {
      throw new Error('Invalid signature');
    }
  } catch (error) {
    console.error('Payment verification error:', error);
    throw error;
  }
};

export const createSubscription = async (subscriptionData) => {
  try {
    const { planId, userId, totalCount } = subscriptionData;

    const subscription = await razorpay.subscriptions.create({
      plan_id: planId,
      customer_notify: 1,
      total_count: totalCount || 12,
      notes: {
        userId
      }
    });

    const payment = new Payment({
      userId,
      amount: subscription.amount / 100,
      currency: 'INR',
      paymentMethod: 'subscription',
      paymentGateway: 'razorpay',
      gatewayTransactionId: subscription.id,
      paymentStatus: 'active',
      transactionId: `SUB_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      metadata: {
        subscriptionId: subscription.id,
        planId: subscription.plan_id
      }
    });

    await payment.save();

    const user = await User.findById(userId);
    if (user) {
      user.subscription = {
        active: true,
        plan: planId,
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        razorpaySubscriptionId: subscription.id
      };
      await user.save();
    }

    return { subscription, payment };
  } catch (error) {
    console.error('Error creating subscription:', error);
    throw new Error('Failed to create subscription');
  }
};

export const cancelSubscription = async (subscriptionId) => {
  try {
    const subscription = await razorpay.subscriptions.cancel(subscriptionId);

    const payment = await Payment.findOne({
      'metadata.subscriptionId': subscriptionId
    });

    if (payment) {
      payment.paymentStatus = 'cancelled';
      await payment.save();
    }

    return subscription;
  } catch (error) {
    console.error('Error canceling subscription:', error);
    throw new Error('Failed to cancel subscription');
  }
};

export const processRefund = async (paymentId, amount) => {
  try {
    const payment = await Payment.findById(paymentId);
    
    if (!payment) {
      throw new Error('Payment not found');
    }

    const refund = await razorpay.payments.refund(payment.gatewayTransactionId, {
      amount: amount * 100,
      notes: {
        reason: 'Customer request'
      }
    });

    payment.paymentStatus = 'refunded';
    payment.refund = {
      amount,
      reason: 'Customer request',
      refundedAt: new Date(),
      refundTransactionId: refund.id
    };
    await payment.save();

    return refund;
  } catch (error) {
    console.error('Error processing refund:', error);
    throw new Error('Failed to process refund');
  }
};

const enrollUserInCourse = async (userId, courseId) => {
  try {
    const user = await User.findById(userId);
    const course = await Course.findById(courseId);

    if (!user || !course) {
      throw new Error('User or course not found');
    }

    const existingEnrollment = user.enrolledCourses.find(
      e => e.courseId.toString() === courseId.toString()
    );

    if (!existingEnrollment) {
      user.enrolledCourses.push({
        courseId,
        enrolledAt: new Date(),
        progress: 0,
        status: 'in_progress',
        completedModules: []
      });

      course.enrollmentCount += 1;

      await user.save();
      await course.save();
    }
  } catch (error) {
    console.error('Error enrolling user:', error);
    throw error;
  }
};

export const getPaymentAnalytics = async (filters = {}) => {
  try {
    const { startDate, endDate, country, status } = filters;

    const query = {};
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    if (country) query['metadata.location.country'] = country;
    if (status) query.paymentStatus = status;

    const totalRevenue = await Payment.aggregate([
      { $match: { paymentStatus: 'completed', ...query } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);

    const revenueByCountry = await Payment.aggregate([
      { $match: { paymentStatus: 'completed' } },
      {
        $group: {
          _id: '$metadata.location.country',
          revenue: { $sum: '$totalAmount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { revenue: -1 } }
    ]);

    const revenueByMonth = await Payment.aggregate([
      { $match: { paymentStatus: 'completed' } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: '$totalAmount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ]);

    const paymentMethodStats = await Payment.aggregate([
      { $match: { paymentStatus: 'completed' } },
      {
        $group: {
          _id: '$paymentMethod',
          count: { $sum: 1 },
          revenue: { $sum: '$totalAmount' }
        }
      }
    ]);

    return {
      totalRevenue: totalRevenue[0]?.total || 0,
      revenueByCountry,
      revenueByMonth,
      paymentMethodStats
    };
  } catch (error) {
    console.error('Error fetching analytics:', error);
    throw error;
  }
};

export default {
  createOrder,
  verifyPayment,
  createSubscription,
  cancelSubscription,
  processRefund,
  getPaymentAnalytics
};
