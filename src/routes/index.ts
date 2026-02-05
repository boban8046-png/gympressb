import { Router } from 'express';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
  });
});

// Mount other routes here
// router.use('/auth', authRoutes);
// router.use('/users', userRoutes);

export default router;
