import { Router } from 'express';
import { body } from 'express-validator';
import {
  listFriends,
  listIncomingRequests,
  sendFriendRequest,
  respondToFriendRequest,
  removeFriend,
  listFriendSuggestions,
} from '../controllers/friendController';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.use(requireAuth);

router.get('/', listFriends);
router.get('/requests', listIncomingRequests);
router.get('/suggestions', listFriendSuggestions);
router.post('/requests', [body('userId').notEmpty()], validate, sendFriendRequest);
router.patch('/requests/:id', [body('accept').isBoolean()], validate, respondToFriendRequest);
router.delete('/:id', removeFriend);

export default router;
