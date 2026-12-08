class matching_PHASE{
    constructor(){// constructor에 게임룸 전체를 넣지는 말고, 필요한 정보만 넣으면 될 듯하다.

    };

    setButtonAndSubButton(prisonersInGame){
        // ## 버튼과 서브버튼을 정하려면, prisoner에 0~5번 번호를 붙여야 한다.

    }

    setMatch(){
        // match Button

        // if buttonMatch === subButton

        // else ()=> matchSubButton
    }



};


class selection_PHASE{
    constructor(){// constructor에 게임룸 전체를 넣지는 말고, 필요한 정보만 넣으면 될 듯하다.

    };

    listenTing(){

    }

    validateSelection(){
        //prisonerID, selection 받아와서 {B:Y,BM:Y,sB:,sBM:N}에 배치함
    }

};


class showDown_PHASE{
    constructor(){// constructor에 게임룸 전체를 넣지는 말고, 필요한 정보만 넣으면 될 듯하다.

    };

    showDown(){
        // const resultTable {YY: ...}
    };

    decideDeadOrAlive(){ // hp 계산, 생사여부 

    };

    sendShowDownResult(){

    };

    decideTurnsTaken(){ // 정상일 경우 다음 턴으로 넘어감.

    };

    checkRemainingPrisoners(){
        // remainingPrisoners > 2 ? matching_PHASE.setButtonAndSubButton() : endGame_PHASE.finishGame();
    };



};

class endGame_PHASE{
    constructor(){// constructor에 게임룸 전체를 넣지는 말고, 필요한 정보만 넣으면 될 듯하다.

    };

    finishGame(){ // 2명 남으면 게임 종료

    }

    updateGameResultOnDB(){ // DB에 NYKratio, credit, 전적 업데이트

    }
};


const MATCHING_PHASE = new matching_PHASE();
const SELECTION_PHASE= new selection_PHASE();
const SHOWDOWN_PHASE= new showDown_PHASE();
const ENDGAME_PHASE= new endGame_PHASE();

const PHASE_VALIDATOR = [
    "MATCHING",
    "SELECTION",
    "SHOWDOWN",
    "ENDGAME"
];

const GAME_ENGINE = {
    "MATCHING":MATCHING_PHASE,
    "SELECTION":SELECTION_PHASE,
    "SHOWDOWN":SHOWDOWN_PHASE,
    "ENDGAME":ENDGAME_PHASE

};

const GAME_ENGINE_OUTER = (wholeGameRoom)=>{
    

};


export default GAME_ENGINE_OUTER