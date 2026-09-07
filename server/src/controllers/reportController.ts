import { Response } from 'express';
import { Report } from '../models/Report';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth';
import { getPagination, buildPaginationMeta } from '../utils/pagination';

export async function createReport(req: AuthRequest, res: Response) {
  const { targetType, targetId, reason, description } = req.body;
  const report = await Report.create({
    reporter: req.user!.userId,
    targetType,
    targetId,
    reason,
    description,
  });
  res.status(201).json({ success: true, data: report });
}

export async function listReports(req: AuthRequest, res: Response) {
  const pagination = getPagination(req);
  const filter: Record<string, unknown> = {};
  if (req.query.status) filter.status = req.query.status;

  const [reports, total] = await Promise.all([
    Report.find(filter)
      .populate('reporter', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    Report.countDocuments(filter),
  ]);

  res.json({ success: true, data: reports, meta: buildPaginationMeta(total, pagination) });
}

export async function updateReportStatus(req: AuthRequest, res: Response) {
  const { status } = req.body;
  const report = await Report.findById(req.params.id);
  if (!report) throw ApiError.notFound('Report not found');
  report.status = status;
  await report.save();
  res.json({ success: true, data: report });
}
