import { Router } from 'express';
import { body } from 'express-validator';
import {
  listConversations,
  startConversation,
  listMessages,
  sendMessage,
  markConversationRead,
  getUnreadCount,
} from '../controllers/messageController';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';
import { requireFeature } from '../middleware/requireFeature';

const router = Router();

router.get('/conversations', requireAuth, listConversations);
router.get('/unread-count', requireAuth, getUnreadCount);
router.patch('/conversations/:conversationId/read', requireAuth, markConversationRead);
router.post(
  '/conversations',
  requireAuth,
  requireFeature('ENABLE_CHAT'),
  [body('participantId').notEmpty()],
  validate,
  startConversation,
);
router.get('/conversations/:conversationId/messages', requireAuth, listMessages);
router.post(
  '/conversations/:conversationId/messages',
  requireAuth,
  requireFeature('ENABLE_CHAT'),
  [body('text').trim().notEmpty()],
  validate,
  sendMessage,
);

export default router;
