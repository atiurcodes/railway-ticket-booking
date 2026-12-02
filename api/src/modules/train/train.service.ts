import { ITrain, trainCollection } from "./train.model";

const loadAllTrains = async (): Promise<ITrain[]> => {
    const cursor = trainCollection.find({});
    const trains = await cursor.toArray();
    return trains;
}
export default {
    loadAllTrains
}