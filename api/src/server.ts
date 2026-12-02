import app from './app';
import { connectToMongoDB } from './config/database';

app.listen(5000, () => {
    connectToMongoDB();
});