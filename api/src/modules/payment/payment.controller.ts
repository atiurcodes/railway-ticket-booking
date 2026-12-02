import { Request, Response } from "express";
import paymentService from "./payment.service";

const getAllPayments = async (req: Request, res: Response) => {
    const payments = await paymentService.loadAllPayments();
    res.send({ data: payments });
}

export default {
    getAllPayments
}