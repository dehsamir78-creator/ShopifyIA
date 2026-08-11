import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth.js';
import { checkCanUseFeature, incrementUsage } from './db.js';

export function enforceUsageLimit(featureType: 'aiGenerations' | 'productGenerations' | 'imageGenerations') {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const user = req.user;
    if (!user) {
      res.status(401).json({ success: false, error: 'User authentication required.' });
      return;
    }

    const featureNames = {
      aiGenerations: 'AI generation',
      productGenerations: 'product generation',
      imageGenerations: 'image generation',
    };

    const check = checkCanUseFeature(user, featureType);

    if (!check.allowed) {
      res.status(403).json({
        success: false,
        limitReached: true,
        featureType,
        currentUsage: check.currentUsage,
        limit: check.limit,
        plan: user.plan,
        message: `Your monthly ${featureNames[featureType]} limit (${check.limit}/${check.limit}) has been reached on the ${check.planName} plan. Please upgrade your plan to continue.`,
      });
      return;
    }

    next();
  };
}

export function trackUsageSuccess(
  req: AuthenticatedRequest,
  featureType: 'aiGenerations' | 'productGenerations' | 'imageGenerations'
): void {
  if (req.user) {
    incrementUsage(req.user.id, featureType);
  }
}
