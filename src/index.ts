import express, { Request, Response } from 'express';
import userRoutes from '../src/routes/UserRoutes';
import gameRoutes from '../src/routes/GameRoutes';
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