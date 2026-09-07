import { Response } from 'express';
import { FavoriteList } from '../models/FavoriteList';
import { Favorite } from '../models/Favorite';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';

export async function listFavoriteLists(req: AuthRequest, res: Response) {
  const lists = await FavoriteList.find({ user: req.user!.userId }).sort({ createdAt: -1 });
  res.json({ success: true, data: lists });
}

export async function createFavoriteList(req: AuthRequest, res: Response) {
  const list = await FavoriteList.create({ user: req.user!.userId, name: req.body.name });
  res.status(201).json({ success: true, data: list });
}

export async function renameFavoriteList(req: AuthRequest, res: Response) {
  const list = await FavoriteList.findOne({ _id: req.params.id, user: req.user!.userId });
  if (!list) throw ApiError.notFound('List not found');
  list.name = req.body.name;
  await list.save();
  res.json({ success: true, data: list });
}

export async function deleteFavoriteList(req: AuthRequest, res: Response) {
  const list = await FavoriteList.findOne({ _id: req.params.id, user: req.user!.userId });
  if (!list) throw ApiError.notFound('List not found');
  await Promise.all([list.deleteOne(), Favorite.updateMany({ list: list._id }, { $unset: { list: 1 } })]);
  res.json({ success: true, message: 'List deleted' });
}

export async function moveFavoriteToList(req: AuthRequest, res: Response) {
  const { listId } = req.body;
  const favorite = await Favorite.findOne({ _id: req.params.id, user: req.user!.userId });
  if (!favorite) throw ApiError.notFound('Favorite not found');

  if (listId) {
    const list = await FavoriteList.findOne({ _id: listId, user: req.user!.userId });
    if (!list) throw ApiError.notFound('List not found');
    favorite.list = list._id;
  } else {
    favorite.list = undefined;
  }
  await favorite.save();
  res.json({ success: true, data: favorite });
}
