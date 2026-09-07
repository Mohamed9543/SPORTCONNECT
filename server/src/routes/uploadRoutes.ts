import { Router } from 'express';
import { uploadImage } from '../controllers/uploadController';
import { upload } from '../middleware/upload';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.post('/', requireAuth, upload.single('file'), uploadImage);

export default router;
