import { body } from 'express-validator';

export const reservationValidator = [
  body('facilityId').notEmpty().withMessage('facilityId is required'),
  body('slotId').notEmpty().withMessage('slotId is required'),
];
