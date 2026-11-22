class matching_PHASE{
    constructor(){

    };

};

class selection_PHASE{
    constructor(){

    };

};

class showDown_PHASE{
    constructor(){

    };

};

class endGame_PHASE{
    constructor(){

    };

};

const GAME_ENGINE = {
    matching_PHASE,
    selection_PHASE,
    showDown_PHASE,
    endGame_PHASE

};


export default structuredClone(GAME_ENGINE)