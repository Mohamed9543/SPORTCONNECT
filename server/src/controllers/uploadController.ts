import { Response } from 'express';
import path from 'path';
import fs from 'fs/promises';
import crypto from 'crypto';
import sharp from 'sharp';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';
import { env } from '../config/env';

const UPLOADS_ROOT = path.resolve(__dirname, '../../uploads');

const RESIZE_PRESETS: Record<string, { width: number; height?: number }> = {
  avatar: { width: 400, height: 400 },
  cover: { width: 1600 },
  photo: { width: 1200 },
};

export async function uploadImage(req: AuthRequest, res: Response) {
  const file = req.file;
  if (!file) throw ApiError.badRequest('No file uploaded');

  const category = ['avatar', 'cover', 'photo'].includes(String(req.body.type)) ? String(req.body.type) : 'photo';
  const preset = RESIZE_PRESETS[category];

  const dir = path.join(UPLOADS_ROOT, category);
  await fs.mkdir(dir, { recursive: true });

  const filename = `${crypto.randomBytes(16).toString('hex')}.webp`;
  const filePath = path.join(dir, filename);

  let pipeline = sharp(file.buffer).resize({ width: preset.width, height: preset.height, fit: 'cover' });
  pipeline = pipeline.webp({ quality: 82 });
  await pipeline.toFile(filePath);

  const url = `${env.apiUrl}/uploads/${category}/${filename}`;
  res.status(201).json({ success: true, data: { url } });
}
