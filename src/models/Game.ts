import {User} from "./User";

export interface Game {
    id?: number;
    name: string;
    publisher: string;
    year: number;
    platform: string;
    item_condition: string;
    owner_id?: number;
    links?: { rel: string; href: string; }[];
}