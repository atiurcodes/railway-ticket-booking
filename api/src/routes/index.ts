import { Router } from "express";
import { availabilityRouter } from "../modules/availability/availability.route";
import { trainsRouter } from "../modules/train/train.routes";
import { paymentRouter } from "../modules/payment/payment.routes";

const router = Router();

router.use('/availability', availabilityRouter);
router.use('/trains', trainsRouter);
router.use('/payments', paymentRouter);

export default router;
