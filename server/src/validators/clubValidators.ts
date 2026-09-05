import { body } from 'express-validator';

export const clubValidator = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('sports').isArray({ min: 1 }).withMessage('At least one sport is required'),
  body('location.coordinates').isArray({ min: 2, max: 2 }).withMessage('coordinates [lng, lat] are required'),
  body('address').optional().trim(),
];
