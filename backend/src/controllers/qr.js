import QRCode from 'qrcode';
import { body, param, validationResult } from 'express-validator';
import prisma from '../services/prisma.js';
import { sendSuccess, sendError, AppError } from '../utils/response.js';

// ─── Helpers ─────────────────────────────────────────────────────────────────
const isValidUrl = (str) => {
  try {
    const url = new URL(str);
    return ['http:', 'https:'].includes(url.protocol);
  } catch {
    return false;
  }
};

const generateQRDataURL = async (url) => {
  return QRCode.toDataURL(url, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    quality: 0.95,
    margin: 2,
    color: {
      dark: '#0a0a0f',
      light: '#ffffff',
    },
    width: 400,
  });
};

// ─── Validators ──────────────────────────────────────────────────────────────
export const generateValidators = [
  body('url')
    .trim()
    .notEmpty().withMessage('URL is required')
    .isLength({ max: 2048 }).withMessage('URL must be under 2048 characters')
    .custom((val) => {
      if (!isValidUrl(val)) throw new Error('Must be a valid http/https URL');
      return true;
    }),
  body('label')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Label must be under 100 characters'),
];

export const deleteValidators = [
  param('id').trim().notEmpty().withMessage('QR code ID is required'),
];

// ─── Controllers ─────────────────────────────────────────────────────────────

/**
 * POST /api/qr/generate
 * Works for both guests and authenticated users.
 * Authenticated users get the QR saved to DB automatically.
 */
export const generate = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendError(res, 'Validation failed', 422, errors.array());
    }

    const { url, label } = req.body;
    const imageData = await generateQRDataURL(url);

    // If user is authenticated, persist the QR code
    let saved = null;
    if (req.user) {
      saved = await prisma.qrCode.create({
        data: { url, label: label || null, imageData, userId: req.user.id },
      });
    }

    sendSuccess(res, { imageData, saved }, 200, 'QR code generated');
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/qr/history
 * Returns paginated QR history for the authenticated user.
 */
export const history = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 12));
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      prisma.qrCode.findMany({
        where: { userId: req.user.id },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: { id: true, url: true, label: true, imageData: true, createdAt: true },
      }),
      prisma.qrCode.count({ where: { userId: req.user.id } }),
    ]);

    sendSuccess(res, {
      items,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/qr/:id
 * Deletes a QR code that belongs to the authenticated user.
 */
export const deleteQr = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendError(res, 'Validation failed', 422, errors.array());
    }

    const { id } = req.params;

    const qr = await prisma.qrCode.findUnique({ where: { id } });
    if (!qr) throw new AppError('QR code not found', 404);
    if (qr.userId !== req.user.id) throw new AppError('Forbidden', 403);

    await prisma.qrCode.delete({ where: { id } });
    sendSuccess(res, null, 200, 'QR code deleted');
  } catch (err) {
    next(err);
  }
};
