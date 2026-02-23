export enum Topic {
    PASSWORD_CHANGED = 'PASSWORD_CHANGED',
    OFFER_CREATED = 'OFFER_CREATED',
    OFFER_ACCEPTED = 'OFFER_ACCEPTED',
    OFFER_REJECTED = 'OFFER_REJECTED',
}

// Topic Map interface idea and formatting is a suggestion of ChatGPT
/*
    ofr - offeror
    ofe - offeree
*/
export interface TopicMessages {
    [Topic.PASSWORD_CHANGED]: {
        id: number;
        name: string;
        email: string;
    },

    [Topic.OFFER_CREATED]: {
        ofr_id: number;
        ofr_name: string;
        ofr_email: string;
        ofe_id: number;
        ofe_name: string;
        ofe_email: string;
        status: string; // PENDING
    },
    [Topic.OFFER_ACCEPTED]: {
        ofr_id: number;
        ofr_name: string;
        ofr_email: string;
        ofe_id: number;
        ofe_name: string;
        ofe_email: string;
        status: string; // ACCEPTED
    },
    [Topic.OFFER_REJECTED]: {
        ofr_id: number;
        ofr_name: string;
        ofr_email: string;
        ofe_id: number;
        ofe_name: string;
        ofe_email: string;
        status: string; // REJECTED
    }
}