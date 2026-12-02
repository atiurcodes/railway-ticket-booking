import express from 'express';
import trainController from './train.controller';

export const trainsRouter = express.Router();

trainsRouter.get('/', trainController.getAllTrains);