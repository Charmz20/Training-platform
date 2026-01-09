import express from 'express';
import { body, validationResult } from 'express-validator';
import Payment from '../models/Payment.js';
import { authenticate, authorize } from '../middleware/auth.js';
import * as paymentService from '../services/paymentService.js';

const router = express.Router();

router.post('/create-order', authenticate,
  [
    body('amount').isNumeric().withMessage('Amount must be a number'),
    body('currency').optional().isString(),
    body('courseId').optional().isMongoId(),
    body('type').isIn(['course', 'subscription', 'certification']).withMessage('Invalid payment type')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const orderData = {
        ...req.body,
        userId: req.user._id,
        ipAddress: req.ip,
        location: {
          country: req.headers['cf-ipcountry'] || 'IN',
          city: req.headers['cf-ipcity'] || 'Unknown'
        }
      };

      const order = await paymentService.createOrder(orderData);
      res.status(201).json({ success: true, order });
    } catch (error) {
      console.error('Create order error:', error);
      res.status(500).json({ error: 'Failed to create order' });
    }
  }
);

router.post('/verify-payment', authenticate, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing payment verification data' });
    }

    const result = await paymentService.verifyPayment(req.body);
    res.json({ success: true, verified: result.verified, payment: result.payment });
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(400).json({ error: 'Payment verification failed' });
  }
});

router.post('/create-subscription', authenticate,
  [
    body('planId').notEmpty().withMessage('Plan ID is required'),
    body('totalCount').optional().isInt({ min: 1 })
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const subscriptionData = {
        ...req.body,
        userId: req.user._id
      };

      const result = await paymentService.createSubscription(subscriptionData);
      res.status(201).json({ success: true, subscription: result.subscription });
    } catch (error) {
      console.error('Create subscription error:', error);
      res.status(500).json({ error: 'Failed to create subscription' });
    }
  }
);

router.post('/cancel-subscription/:subscriptionId', authenticate, async (req, res) => {
  try {
    const { subscriptionId } = req.params;
    const result = await paymentService.cancelSubscription(subscriptionId);
    res.json({ success: true, subscription: result });
  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({ error: 'Failed to cancel subscription' });
  }
});

router.post('/refund/:paymentId', authenticate, authorize('admin'),
  [
    body('amount').isNumeric().withMessage('Amount must be a number')
  ],
  async (req, res) => {
    try {
      const { paymentId } = req.params;
      const { amount } = req.body;

      const refund = await paymentService.processRefund(paymentId, amount);
      res.json({ success: true, refund });
    } catch (error) {
      console.error('Refund error:', error);
      res.status(500).json({ error: 'Failed to process refund' });
    }
  }
);

router.get('/analytics', authenticate, authorize('admin'), async (req, res) => {
  try {
    const analytics = await paymentService.getPaymentAnalytics(req.query);
    res.json({ success: true, analytics });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

router.get('/admin/overview', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { startDate, endDate, country, status } = req.query;

    const query = {};
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    if (country) query['metadata.location.country'] = country;
    if (status) query.paymentStatus = status;

    const payments = await Payment.find(query)
      .populate('userId', 'firstName lastName email userCategory')
      .populate('courseId', 'title category')
      .sort({ createdAt: -1 })
      .limit(100);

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

    res.json({
      payments,
      statistics: {
        totalRevenue: totalRevenue[0]?.total || 0,
        revenueByCountry,
        revenueByMonth,
        paymentMethodStats
      }
    });
  } catch (error) {
    console.error('Error fetching payment overview:', error);
    res.status(500).json({ error: 'Failed to fetch payment overview' });
  }
});

router.get('/admin/geographical', authenticate, authorize('admin'), async (req, res) => {
  try {
    const geographicalData = await Payment.aggregate([
      { $match: { paymentStatus: 'completed' } },
      {
        $group: {
          _id: {
            country: '$metadata.location.country',
            city: '$metadata.location.city'
          },
          revenue: { $sum: '$totalAmount' },
          transactions: { $sum: 1 },
          avgTransaction: { $avg: '$totalAmount' }
        }
      },
      { $sort: { revenue: -1 } }
    ]);

    const countryStats = await Payment.aggregate([
      { $match: { paymentStatus: 'completed' } },
      {
        $group: {
          _id: '$metadata.location.country',
          revenue: { $sum: '$totalAmount' },
          transactions: { $sum: 1 },
          users: { $addToSet: '$userId' }
        }
      },
      {
        $project: {
          country: '$_id',
          revenue: 1,
          transactions: 1,
          uniqueUsers: { $size: '$users' }
        }
      },
      { $sort: { revenue: -1 } }
    ]);

    res.json({
      geographicalData,
      countryStats
    });
  } catch (error) {
    console.error('Error fetching geographical data:', error);
    res.status(500).json({ error: 'Failed to fetch geographical data' });
  }
});

router.get('/my-payments', authenticate, async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.user._id })
      .populate('courseId', 'title thumbnailUrl')
      .sort({ createdAt: -1 });

    res.json({ payments });
  } catch (error) {
    console.error('Error fetching user payments:', error);
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
});

export default router;
