import { ObjectId } from "mongodb";
import { db } from "../../config/database";

export type PaymentGateway = "SSLCOMMERZ";

export type PaymentStatus =
    | "INITIATED"
    | "SUCCEEDED"
    | "FAILED";

export interface IPayment {
    _id?: ObjectId;

    bookingId: ObjectId;
    userId: ObjectId;

    amount: number;
    currency: string;

    gateway: PaymentGateway;

    idempotencyKey: string;
    gatewayTransactionId?: string;

    status: PaymentStatus;

    paidAt?: Date;

    rawResponse?: Record<string, unknown>;
}

export const paymentCollection = db.collection<IPayment>("payments");