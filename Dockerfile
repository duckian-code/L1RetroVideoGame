FROM node:20-alpine

WORKDIR /src

COPY package*.json ./

RUN npm install

COPY . .

CMD ["npm", "start"]

RUN docker-compose -f project-setup/compose.yaml up -d

RUN docker exec -i mysql-latest mysql -uroot -pabc123 < project-setup/instantiate_db.sql