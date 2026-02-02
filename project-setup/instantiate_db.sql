CREATE DATABASE IF NOT EXISTS retro_game_exchange;
USE retro_game_exchange;

CREATE TABLE IF NOT EXISTS Users (
    id INT NOT NULL AUTO_INCREMENT,
    name VARCHAR(32) NOT NULL,
    email VARCHAR(32) NOT NULL,
    password VARCHAR(64) NOT NULL,
    address VARCHAR(32),
    PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS Games (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(32) NOT NULL,
    publisher VARCHAR(32) NOT NULL,
    year INT NOT NULL,
    platform VARCHAR(32) NOT NULL,
    item_condition VARCHAR(8) NOT NULL,
    owner_id INT,
    FOREIGN KEY (owner_id) REFERENCES Users(id)
);

CREATE TABLE IF NOT EXISTS UserGames (
    user_id INT NOT NULL,
    game_id INT NOT NULL,
    PRIMARY KEY (user_id, game_id),
    CONSTRAINT fk_user
        FOREIGN KEY (user_id)
        REFERENCES Users(id),
    CONSTRAINT fk_game
        FOREIGN KEY (game_id)
        REFERENCES Games(id)
);

CREATE TABLE IF NOT EXISTS GameOffers (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    game_id INT NOT NULL,
    user_id INT NOT NULL,
    offer INT NOT NULL,
    status VARCHAR(16) NOT NULL,
    FOREIGN KEY (game_id) REFERENCES Games(id),
    FOREIGN KEY (user_id) REFERENCES Users(id)
);


export interface GameOffer (
    id?: number; // ID of the transaction
    game_id: number; // ID of the game being transferred
    user_id: number; // ID of the user purchasing the game
    offer: number; // Offer amount for the game
    status: string; // status of order "ACCEPTED" "IN PROGRESS" "REJECTED"
);