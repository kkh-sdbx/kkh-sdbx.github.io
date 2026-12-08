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
    "beforeMatching",
    "afterMatchig",
    "SELECTION",
    "SHOWDOWN",
    "ENDGAME"
];
// ## validator를 array로 두나 object로 두나, phase를 조작하면 잘못된 함수가 호출될 수 있다는 것은 같다.
// ## gameRoom SSoT는 서버가 갖고 있어야 함.

const GAME_ENGINE = {
    "MATCHING":MATCHING_PHASE,
    "SELECTION":SELECTION_PHASE,
    "SHOWDOWN":SHOWDOWN_PHASE,
    "ENDGAME":ENDGAME_PHASE

};

const GAME_ENGINE_OUTER = (wholeGameRoom)=>{
    console.log("gameEngine got whole game room: ",wholeGameRoom);
    /*
    {GAME_ROOM_ID: "5872996955232944",
    connectionPoint: "111.1.1.1:7098",
    currentButton: null,
    currentMatch: Array(0)length: 0[[Prototype]]: Array(0),
    currentSubButton: null
    isGameFinished: false,
    phase: "beforeMatching",
    prisoners: Array(6)0: 
    leader: "ULID something"members: ['ULID something']partyID: "ULID something_1"size: 1[[Prototype]]: Object1: {partyID: 'bot0_1', leader: 'bot0', size: 1, members: Array(1)}2: {partyID: 'bot1_1', leader: 'bot1', size: 1, members: Array(1)}3: {partyID: 'bot2_1', leader: 'bot2', size: 1, members: Array(1)}4: {partyID: 'bot3_1', leader: 'bot3', size: 1, members: Array(1)}5: {partyID: 'bot4_1', leader: 'bot4', size: 1, members: Array(1)}length: 6[[Prototype]]: Array(0)ranks: Array(0)length: 0[[Prototype]]: Array(0)status: "running"turnsTaken: 0[[Prototype]]: Object

    */

    //validate Phase
    console.log(wholeGameRoom.currentPhase);
    // ## button and subButton matching needed
    // ## entryPoint: 버튼과 서브버튼 매칭 로직 작성 - 일단, 'firstButton'을 설정한다. beforeMatching에서는 첫 버튼을 잡고, 서브버튼은 그 '반대'인 사람을 잡을 생각이다. const buttonPrisoner = prisoners[0].leader 작성하고 console.log(buttonPrisoner) 해 보기
    return wholeGameRoom
};


export default GAME_ENGINE_OUTER