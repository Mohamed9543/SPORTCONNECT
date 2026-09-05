import { Request, Response } from 'express';
import { Sport } from '../models/Sport';
import { ApiError } from '../utils/ApiError';

export async function listSports(_req: Request, res: Response) {
  const sports = await Sport.find().sort({ name: 1 });
  res.json({ success: true, data: sports });
}

export async function getSport(req: Request, res: Response) {
  const sport = await Sport.findById(req.params.id);
  if (!sport) throw ApiError.notFound('Sport not found');
  res.json({ success: true, data: sport });
}
