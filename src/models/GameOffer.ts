export interface GameOffer {
    id?: number; // ID of the transaction
    game_id: number; // ID of the game being transferred
    user_id: number; // ID of the user purchasing the game
    owner_id: number; // ID of the owner of the game
    offer: number; // Offer amount for the game
    status: string; // status of order "ACCEPTED" "IN PROGRESS" "REJECTED"
}