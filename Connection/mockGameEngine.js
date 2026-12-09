class matching_PHASE{
    constructor(){// constructor에 게임룸 전체를 넣지는 말고, 필요한 정보만 넣으면 될 듯하다.

    };

    setButtonAndSubButton(gameRoom){
        const subBtnFinder = {
            0:3,
            1:4,
            2:5,
            3:0,
            4:1,
            5:2
        }
                
        console.log("setButtonAndSubButton: ",gameRoom);
        // phase전환
        gameRoom.currentPhase = "matchingGoingOn"; // ## reference로 연동될 것 같다.
        try{
            let currentButtonNum = 0;
            if(!gameRoom.currentButton){
                currentButtonNum = 0
            }else{
                // 현재 버튼인 prisoner 찾기
                const currentButtonPrisoner = gameRoom.currentButton;
                const currentBtn = gameRoom.prisoners.find(party => party.leader === currentButtonPrisoner);
                currentButtonNum = gameRoom.prisoners.indexOf(currentBtn)+1
            };
            // 버튼 prisoner 설정.
            const buttonPrisoner = gameRoom.prisoners[currentButtonNum]; 
            console.log(buttonPrisoner);
            gameRoom.currentButton = buttonPrisoner;

            // 서브버튼 prisoner 설정.
            const subButtonNum = subBtnFinder[currentButtonNum];
            const subButtonPrisoner = gameRoom.prisoners[subButtonNum];
            
            // 버튼 match > ## 이것도 해시맵으로 수정 가능하다!
            let buttonMatchNum ;
            let subButtonMatchNum ;
            let randomNum = 0;
            while(true){
            
                randomNum = Math.floor(Math.random()*gameRoom.prisoners.length);
                console.log("randomNum: ",randomNum);
                if(randomNum !== currentButtonNum){
                    
                    if(randomNum === subButtonNum){// 버튼의 매치가 서브버튼인 경우
                        const superMatch = {
                            "from":buttonPrisoner,
                            "to":subButtonPrisoner,
                            "type":"super"
                        };

                        gameRoom.currentMatch.push(superMatch);
                        break;

                    }else{ // 버튼의 매치가 서브버튼이 아닌 경우
                        buttonMatchNum = randomNum;
                        const normalMatch = {
                            "from":buttonPrisoner,
                            "to":gameRoom.prisoners[buttonMatchNum],
                            "type":"buttonMatch"
                        };

                        gameRoom.currentMatch.push(normalMatch);
                        break;

                    };

                    
                };
                
            };

            // 서브버튼 매치- superMatch의 경우에는 건너뛰도록 함. 위의 while문 안에 아래 함수를 집어넣는 게 나을지도
            while(gameRoom.currentMatch[0].type !== "super"){
            
                randomNum = Math.floor(Math.random()*gameRoom.prisoners.length);
                console.log("randomNum: ",randomNum);
                const checker = {
                    buttonMatchNum:true,
                    subButtonNum:true,
                    currentButtonNum:true
                };
                if(randomNum !== subButtonNum){
                    
                    if(!checker[randomNum]){// 서브버튼의 매치가 버튼, 버튼매치,서브버튼매치가 아닌 경우
                        subButtonMatchNum = randomNum
                        const subButtonMatch = {
                            "from":subButtonPrisoner,
                            "to":gameRoom.prisoners[subButtonMatchNum],
                            "type":"subButtonMatch"
                        };

                        gameRoom.currentMatch.push(subButtonMatch);
                        break;

                    }
                    
                };
                
            };



            // phase전환
            gameRoom.currentPhase = "afterMatching";
            return gameRoom;
            

        }catch{
            console.error("matching Error: ",gameRoom);
            return gameRoom;

        };
        
    };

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

const PHASE_VALIDATOR = {
    "matching":["beforeMatching","matchingGoingOn","afterMatching"],
    "selection":["beforeSelection","selectionGoingOn","afterSelection"],
    "showDown":["beforeShowDown","showDownGoingOn","afterShowDown"],
    "endGame":["beforeEndGame","endGameGoingOn","afterEndGame"]
};
// ## validator를 array로 두나 object로 두나, phase를 조작하면 잘못된 함수가 호출될 수 있다는 것은 같다.
// ## gameRoom SSoT는 서버가 갖고 있어야 함.

const GAME_ENGINE = {
    "MATCHING":MATCHING_PHASE,
    "SELECTION":SELECTION_PHASE,
    "SHOWDOWN":SHOWDOWN_PHASE,
    "ENDGAME":ENDGAME_PHASE

};

const GAME_ENGINE_OUTER = ()=>{
    const toCall = {
        "beforeMatching":(gameRoom)=>{
            return MATCHING_PHASE.setButtonAndSubButton(gameRoom);

        },
        "matchingGoingOn":(gameRoom)=>{

        },
        "afterMatching":(gameRoom)=>{

        },
        "beforeSelection":(gameRoom)=>{

        },
        "selectionGoingOn":(gameRoom)=>{

        },
        "afterSelection":(gameRoom)=>{

        },
        "beforeShowDown":(gameRoom)=>{

        },
        "showDownGoingOn":(gameRoom)=>{

        },
        "afterShowDown":(gameRoom)=>{

        },
        "beforeEndGame":(gameRoom)=>{

        },
        "endGameGoingOn":(gameRoom)=>{

        },
        "afterEndGame":(gameRoom)=>{

        }
    };

    const calledOutSide = (wholeGameRoom)=>{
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
        if(!toCall[`${wholeGameRoom.currentPhase}`]){
            console.error("invalid phaseName: ",wholeGameRoom.currentPhase);
        }
        const result = toCall[`${wholeGameRoom.currentPhase}`](wholeGameRoom); 

        return result;


    };
    
    return {calledOutSide}; // 이게, console.log()찍으면 함수 내부 구조가 나온다. 클로저에 대한 이해가 부족한가?
};

const ENGIE_HANDLER = GAME_ENGINE_OUTER();

export default ENGIE_HANDLER;