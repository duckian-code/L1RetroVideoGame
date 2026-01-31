"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const UserRoutes_1 = __importDefault(require("../src/routes/UserRoutes"));
const GameRoutes_1 = __importDefault(require("../src/routes/GameRoutes"));
const app = (0, express_1.default)();
const port = 3000;
app.use(express_1.default.json());
app.use('/api/users', UserRoutes_1.default);
app.use('/api/games', GameRoutes_1.default);
app.get('/', (req, res) => {
    res.json('Servlet is running. Visit /user or /game to begin!');
});
app.listen(port, () => {
    console.log(`Server started on port ${port}`);
});
