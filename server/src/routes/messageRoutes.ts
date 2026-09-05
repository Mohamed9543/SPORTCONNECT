import { Router } from 'express';
import { body } from 'express-validator';
import {
  listConversations,
  startConversation,
  listMessages,
  sendMessage,
} from '../controllers/messageController';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/conversations', requireAuth, listConversations);
router.post(
  '/conversations',
  requireAuth,
  [body('participantId').notEmpty()],
  validate,
  startConversation,
);
router.get('/conversations/:conversationId/messages', requireAuth, listMessages);
router.post(
  '/conversations/:conversationId/messages',
  requireAuth,
  [body('text').trim().notEmpty()],
  validate,
  sendMessage,
);

export default router;
