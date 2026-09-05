import { body } from 'express-validator';

export const facilityValidator = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('type').notEmpty().withMessage('Type is required'),
  body('sport').notEmpty().withMessage('Sport is required'),
  body('location.coordinates').isArray({ min: 2, max: 2 }).withMessage('coordinates [lng, lat] are required'),
  body('pricePerHour').optional().isFloat({ min: 0 }),
];
