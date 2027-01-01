import { Router } from 'express';
import authRoutes from '../modules/auth/auth.controller';
import usersRoutes from '../modules/users/users.controller';
import ridesRoutes from '../modules/rides/rides.controller';
import driversRoutes from '../modules/drivers/drivers.controller';
import paymentsRoutes from '../modules/payments/payments.controller';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/rides', ridesRoutes);
router.use('/drivers', driversRoutes);
router.use('/payments', paymentsRoutes);

export default router;
