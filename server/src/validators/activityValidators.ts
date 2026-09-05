import { body } from 'express-validator';

export const activityValidator = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('sport').notEmpty().withMessage('Sport is required'),
  body('location.coordinates').isArray({ min: 2, max: 2 }).withMessage('coordinates [lng, lat] are required'),
  body('date').notEmpty().withMessage('Date is required'),
  body('startTime').notEmpty().withMessage('Start time is required'),
  body('endTime').notEmpty().withMessage('End time is required'),
  body('maxParticipants').isInt({ min: 1 }).withMessage('maxParticipants must be at least 1'),
];
