/* Resources used:
https://kafka.js.org/docs/getting-started
https://github.com/maddymanu/TypeScript-KafkaJS-Example/blob/master/src/producer.ts
 */
const { Kafka } = require('kafkajs');
import { Topic, TopicMessages } from "./models/KafkaTypes";

const kafka = new Kafka({
   clientId: 'RetroVideoGame',
   brokers: ['kafka:9092'],
});

const producer = kafka.producer();

let connected = false;

async function ensureConnected() {
   if (!connected) {
      await producer.connect();
      connected = true;
   }
}

// Generic extension component from ChatGPT
export async function sendMessage<T extends Topic>(
    topic: T,
    payload: TopicMessages[T]
): Promise<void> {
   try {
      await ensureConnected();
      console.log(`Sending payload '${topic} : ${payload}`);
      await producer.send({
         topic,
         messages: [
            {
               value: JSON.stringify(payload),
            }
         ]
      });
   } catch (error) {
      console.error("ERROR SENDING MESSAGE: " + error);
   }

};