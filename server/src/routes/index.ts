import { Router } from 'express';
import authRoutes from './authRoutes';
import sportRoutes from './sportRoutes';
import clubRoutes from './clubRoutes';
import facilityRoutes from './facilityRoutes';
import activityRoutes from './activityRoutes';
import reservationRoutes from './reservationRoutes';
import favoriteRoutes from './favoriteRoutes';
import reviewRoutes from './reviewRoutes';
import groupRoutes from './groupRoutes';
import eventRoutes from './eventRoutes';
import notificationRoutes from './notificationRoutes';
import messageRoutes from './messageRoutes';
import recommendationRoutes from './recommendationRoutes';
import adminRoutes from './adminRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/sports', sportRoutes);
router.use('/clubs', clubRoutes);
router.use('/facilities', facilityRoutes);
router.use('/activities', activityRoutes);
router.use('/reservations', reservationRoutes);
router.use('/favorites', favoriteRoutes);
router.use('/reviews', reviewRoutes);
router.use('/groups', groupRoutes);
router.use('/events', eventRoutes);
router.use('/notifications', notificationRoutes);
router.use('/messages', messageRoutes);
router.use('/recommendations', recommendationRoutes);
router.use('/admin', adminRoutes);

export default router;
