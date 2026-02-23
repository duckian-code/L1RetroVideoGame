import express, {Request, Response} from 'express';
import userRoutes from './routes/UserRoutes';
import gameRoutes from './routes/GameRoutes';
import { Kafka } from "kafkajs";
import offerRoutes from "./routes/OfferRoutes";
import {sendMessage} from "./Producer";
import {Topic} from "./models/KafkaTypes";

const app = express();
const port = 3000;

app.use(express.json());
app.use('/api/users', userRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/offers', offerRoutes);

app.get('/', (req: Request, res: Response) => {
    res.json('Servlet is running. Visit /user or /game to begin!');
});

app.listen(port, () => {
    console.log(`Server started on port ${port}`);
    start();
});

async function start() {
    await sendMessage(Topic.PASSWORD_CHANGED, {id: 0, name: "John Guy", email: "JohnGuy@gmail.com"});
}

const kafka = new Kafka({
    clientId: "test",
    brokers: ["kafka:9092"],
});

const producer = kafka.producer();

async function test() {
    await producer.connect();

    await producer.send({
        topic: "test-topic",
        messages: [{ value: "hello world" }],
    });

    console.log("sent");
}

test();
