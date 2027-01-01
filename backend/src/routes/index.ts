import { Router } from 'express';
import usersRouter from './users';
import ridesRouter from './rides';
import driversRouter from './drivers';
import paymentsRouter from './payments';
import authRouter from './auth';

const router = Router();

router.use('/auth', authRouter);
router.use('/users', usersRouter);
router.use('/rides', ridesRouter);
router.use('/drivers', driversRouter);
router.use('/payments', paymentsRouter);

export default router;