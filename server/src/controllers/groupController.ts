import { Response } from 'express';
import { Group } from '../models/Group';
import { GroupMember } from '../models/GroupMember';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';
import { getPagination, buildPaginationMeta } from '../utils/pagination';
import { logAudit } from '../services/auditService';

export async function listGroups(req: AuthRequest, res: Response) {
  const pagination = getPagination(req);
  const filter: Record<string, unknown> = {};
  if (req.query.sport) filter.sport = req.query.sport;

  const [groups, total] = await Promise.all([
    Group.find(filter).skip(pagination.skip).limit(pagination.limit).sort({ memberCount: -1 }),
    Group.countDocuments(filter),
  ]);

  res.json({ success: true, data: groups, meta: buildPaginationMeta(total, pagination) });
}

export async function listMyGroups(req: AuthRequest, res: Response) {
  const memberships = await GroupMember.find({ user: req.user!.userId }).select('group');
  const groupIds = memberships.map((m) => m.group);
  const groups = await Group.find({ _id: { $in: groupIds } }).sort({ memberCount: -1 });
  res.json({ success: true, data: groups });
}

export async function getGroup(req: AuthRequest, res: Response) {
  const group = await Group.findById(req.params.id);
  if (!group) throw ApiError.notFound('Group not found');
  const members = await GroupMember.find({ group: group._id }).populate('user', 'firstName lastName avatar');
  res.json({ success: true, data: { group, members } });
}

export async function createGroup(req: AuthRequest, res: Response) {
  const group = await Group.create({ ...req.body, owner: req.user!.userId, memberCount: 1 });
  await GroupMember.create({ group: group._id, user: req.user!.userId, role: 'ADMIN' });
  res.status(201).json({ success: true, data: group });
}

export async function joinGroup(req: AuthRequest, res: Response) {
  const group = await Group.findById(req.params.id);
  if (!group) throw ApiError.notFound('Group not found');

  const existing = await GroupMember.findOne({ group: group._id, user: req.user!.userId });
  if (existing) throw ApiError.conflict('You already joined this group');

  await GroupMember.create({ group: group._id, user: req.user!.userId });
  group.memberCount += 1;
  await group.save();

  res.json({ success: true, data: group });
}

export async function listAdminGroups(req: AuthRequest, res: Response) {
  const pagination = getPagination(req);
  const [groups, total] = await Promise.all([
    Group.find()
      .populate('owner', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    Group.countDocuments(),
  ]);
  res.json({ success: true, data: groups, meta: buildPaginationMeta(total, pagination) });
}

export async function deleteAdminGroup(req: AuthRequest, res: Response) {
  const group = await Group.findById(req.params.id);
  if (!group) throw ApiError.notFound('Group not found');
  await Promise.all([group.deleteOne(), GroupMember.deleteMany({ group: group._id })]);
  await logAudit(req.user!.userId, 'group.delete', { type: 'Group', id: group._id.toString() }, { name: group.name });
  res.json({ success: true, message: 'Group removed' });
}

export async function leaveGroup(req: AuthRequest, res: Response) {
  const group = await Group.findById(req.params.id);
  if (!group) throw ApiError.notFound('Group not found');

  const member = await GroupMember.findOne({ group: group._id, user: req.user!.userId });
  if (!member) throw ApiError.badRequest('You are not a member of this group');

  await member.deleteOne();
  group.memberCount = Math.max(0, group.memberCount - 1);
  await group.save();

  res.json({ success: true, data: group });
}
