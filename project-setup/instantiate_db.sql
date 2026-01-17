CREATE DATABASE IF NOT EXISTS retro_game_exchange;

USE retro_game_exchange;

CREATE TABLE IF NOT EXISTS Users (
    id INT NOT NULL AUTO_INCREMENT,
    name VARCHAR(32) NOT NULL,
    email VARCHAR(32) NOT NULL,
    password VARCHAR(64) NOT NULL,
    address VARCHAR(32),
    PRIMARY KEY (id)
)

CREATE TABLE IF NOT EXISTS Games (
    id INT NOT NULL AUTO_INCREMENT,
    publisher VARCHAR(32) NOT NULL,
    year INT NOT NULL,
    platform VARCHAR(32) NOT NULL,
    item_condition VARCHAR(8) NOT NULL,
    PRIMARY KEY (id)
)