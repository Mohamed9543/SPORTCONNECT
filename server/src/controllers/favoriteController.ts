import { Response } from 'express';
import { Favorite } from '../models/Favorite';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';
import { getPagination, buildPaginationMeta } from '../utils/pagination';

export async function listFavorites(req: AuthRequest, res: Response) {
  const pagination = getPagination(req, 50, 200);
  const filter: Record<string, unknown> = { user: req.user!.userId };
  if (req.query.targetType) filter.targetType = req.query.targetType;
  if (req.query.listId) filter.list = req.query.listId;

  const [favorites, total] = await Promise.all([
    Favorite.find(filter).sort({ createdAt: -1 }).skip(pagination.skip).limit(pagination.limit),
    Favorite.countDocuments(filter),
  ]);

  res.json({ success: true, data: favorites, meta: buildPaginationMeta(total, pagination) });
}

export async function addFavorite(req: AuthRequest, res: Response) {
  const { targetType, targetId, listId } = req.body;
  const existing = await Favorite.findOne({ user: req.user!.userId, targetType, targetId });
  if (existing) throw ApiError.conflict('Already in favorites');
  const favorite = await Favorite.create({ user: req.user!.userId, targetType, targetId, list: listId || undefined });
  res.status(201).json({ success: true, data: favorite });
}

export async function removeFavorite(req: AuthRequest, res: Response) {
  const favorite = await Favorite.findById(req.params.id);
  if (!favorite) throw ApiError.notFound('Favorite not found');
  if (favorite.user.toString() !== req.user!.userId) throw ApiError.forbidden('You cannot remove this favorite');
  await favorite.deleteOne();
  res.json({ success: true, message: 'Removed from favorites' });
}
