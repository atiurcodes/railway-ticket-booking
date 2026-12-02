import { ObjectId } from "mongodb";
import { db } from "../../config/database";

export interface ITrain {
    _id?: ObjectId;
    trainNumber: string;
    name: string;
    maxSeats: number;
    departureTime?: string;
    arrivalTime?: string;
    offDays?: string[];
    description?: string;
    isActive: boolean;
}

export const trainCollection = db.collection<ITrain>('trains');