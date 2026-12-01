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

const GAME_ENGINE = {
    "matching":matching_PHASE,
    "selection":selection_PHASE,
    "showDown":showDown_PHASE,
    "endGame":endGame_PHASE

};


export default GAME_ENGINE