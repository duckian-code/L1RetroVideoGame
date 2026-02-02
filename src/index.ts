import express, { Request, Response } from 'express';
import userRoutes from './routes/UserRoutes';
import gameRoutes from './routes/GameRoutes';
const app = express();
const port = 3000;

app.use(express.json());
app.use('/api/users', userRoutes);
app.use('/api/games', gameRoutes);

app.get('/', (req: Request, res: Response) => {
    res.json('Servlet is running. Visit /user or /game to begin!');
});

app.listen(port, () => {
    console.log(`Server started on port ${port}`);
});