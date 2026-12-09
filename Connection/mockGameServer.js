
import G_EVENT_TARGETS from "../Tools/gameEventTargets.js";
import DB_HANDLER from "./mockDB.js";

import GAME_ENGINE_OUTER from"./mockGameEngine.js";
console.log("mock game server");

//const GAME_ENGINE_OUTER = gameEngine();
console.log(GAME_ENGINE_OUTER.calledOutSide);
const GAMES_TO_RUN = new Map();
const PORTS_OCCUPIED = {};
const MOCK_SERVER_EVENT_TARGET = G_EVENT_TARGETS.mockServerEventTarget;
// startSeason을, 버튼 눌렀을 때가 아니라 특정 시간일 때 해야 한다. 
// ## mockServer에는 라운드 시작 시간 기반 cron으로 진행해야 한다. 여기서 cron을 건드릴 때가 온 듯


class handleGameRoomStatus{
    constructor(){
        console.log("gameServerHandler initiated!");

    };
    // ## 버튼 매칭 시작. 매칭맵(30개) 만들어두고 용량 확인
    /**
     * @param {string} 매치메이킹 완료된 게임룸 아이디
     * 게임룸 아이디를 받아서 DB에서 해당 게임룸정보를 게임서버의 해시맵에 저장하고 게임서버 IP를 리턴한다.
     * matchMaking에서, DB 저장 시 호출함. 
     * */
    setStartedGameOnGameServer(gameRoomID){
        console.log("run!");

        if(GAMES_TO_RUN.get(gameRoomID)){ // 기존에 존재하는 게임룸일 경우 에러,
           console.error("existing gameRoom set at gameServer: ",gameRoomID);
           return 
        }else{ // 기존 게임룸에 없을 경우 GAMES_TO_RUN에 저장.
            GAMES_TO_RUN.set(gameRoomID, DB_HANDLER.searchGameRoomByID(gameRoomID));

            // GAMES_TO_RUN[gameRoomID]의 state 지정.
            GAMES_TO_RUN.get(gameRoomID).status = "running";
            
            GAMES_TO_RUN.get(gameRoomID).currentPhase = "beforeMatching";

            // gameServer IP를 리턴, 클라이언트에 보내주면 된다.
            let randomPort = Math.floor(Math.random()*10000);
            while(true){
                if(PORTS_OCCUPIED[randomPort]){
                    randomPort = Math.floor(Math.random()*10000);
                }else{
                    PORTS_OCCUPIED[`111.1.1.1:${randomPort}`] = true;
                    break;
                };
                
            };
            
            const GAME_SERVER_IP_AND_PORT = `111.1.1.1:${randomPort}`;
            GAMES_TO_RUN.get(gameRoomID).connectionPoint = GAME_SERVER_IP_AND_PORT;

            return GAME_SERVER_IP_AND_PORT

        };
        
    };
};

const GAME_SERVER_CONNECTION = new handleGameRoomStatus();
// matchMaking이 이걸 받아서 GAMES_TO_RUN을 세팅함.
export default GAME_SERVER_CONNECTION

/** 클라이언트가 보낸 gameRoomEnter요청 auth*/
MOCK_SERVER_EVENT_TARGET.addEventListener("gameRoomEnterAuthReq",(e)=>{
    console.log("mockGameServer listens gameRoom Enter Auth: ", e.detail);
    // GAME_ROOM_ID, connection
    console.log("GAMES_TO_RUN: ",GAMES_TO_RUN,"PORTS_OCCUPIED: ",PORTS_OCCUPIED);
    // 존재하는 게임룸ID가 있고, 할당된 포트가 있고, 요청이 온 게임룸ID와 게임룸에 할당된 포트가 일치할 시
    let checkPrisonerIsIn = false;
    console.log("checkPrisonerIsIn: ", checkPrisonerIsIn);
    GAMES_TO_RUN.get(e.detail.GAME_ROOM_ID).prisoners.forEach((party)=>{
        if(party.leader === e.detail.prisonerID ){ // ## 확실히, 수정해야 하는 코드다.
            
        console.log("checkPrisonerIsIn: ", checkPrisonerIsIn,"party.leader: ",party.leader);
            checkPrisonerIsIn = true;
        };
    });
    if( 
        checkPrisonerIsIn &&
        GAMES_TO_RUN.get(e.detail.GAME_ROOM_ID) && 
        PORTS_OCCUPIED[e.detail.connection] && 
        GAMES_TO_RUN.get(e.detail.GAME_ROOM_ID).connectionPoint === e.detail.connection
      ){
            // gameRoomAuth completed - send Info to gameHandler.js
            MOCK_SERVER_EVENT_TARGET.dispatchEvent(new CustomEvent("gameRoomEnterAuthRes",{
                detail: GAMES_TO_RUN.get(e.detail.GAME_ROOM_ID) // ## 전체를 줄지 일부만 떼어 줄 지도 결정 필요 > 일단 전체를 다 넣어서 돌아가게는 만든다.
            }));
    }else{
        console.error("wrong gameRoom auth request-GAME_ROOM_ID: ",e.detail.GAME_ROOM_ID,"connection: ",e.detail.connection);
        console.log(
            "checkPrisonerIsIn: ",checkPrisonerIsIn,
            "GAMES_TO_RUN.get(e.detail.GAME_ROOM_ID): ",GAMES_TO_RUN.get(e.detail.GAME_ROOM_ID),
            "PORTS_OCCUPIED[e.detail.connection]: ",PORTS_OCCUPIED[e.detail.connection],
            "GAMES_TO_RUN.get(e.detail.GAME_ROOM_ID).connectionPoint: ",GAMES_TO_RUN.get(e.detail.GAME_ROOM_ID).connectionPoint,
            "e.detail.connection: ",e.detail.connection
        );
        /*
            MOCK_SERVER_EVENT_TARGET.dispatchEvent(new CustomEvent("gameRoomEnterAuthRes",{
                detail: ## 실패했을 때 오류 메시지 클라이언트에 전달 필요
            }));
        */
        
    };
});

// ## prisoner 6명이 모두 ready인지 확인하는 코드
MOCK_SERVER_EVENT_TARGET.addEventListener("prisonerReady",(e)=>{
    console.log("prisonerReady event listened: ",e.detail)
    /**
     *         const readyPrisoner === e.detail === 
     * {
            "prisonerID":clientDB.prisonerID,
            "GAME_ROOM_ID":clientDB.GAME_ROOM_ID,
            "connection":clientDB.gameServerConnection

        }
     */

    // ## standardTime 확정, button/ subButton 설정하고 매칭, 게임 진행....
    // ## 6명이 모두 ready가 아닐 경우? 그냥 진행한다. 
    // ## mockGameEngine을 만들었어.

    // ##이후에는 GAME_ENGINE_OUTER[`${currentPhase}_PHASE`].method(userRequest)... 식으로 진행한다.
     
    // ## 게임 진행은 gameServer,여기서 진행한다.
    
    console.log("## eP GAME_ENGINE_OUTER: ", GAME_ENGINE_OUTER);
    
    console.log("GAMES_TO_RUN: ", GAMES_TO_RUN);
    /**ready 체크 이후 gameServer가 클라이언트에 보내는 첫 통신. 
     * gameServer는 첫 버튼/서브버튼 매칭해서 게임룸 데이터를 전달하고
     * prisonerReady 이벤트 이후의 일이니 GAME_ROOM_ID validation은 됐다고 가정한다.
     * 클라이언트는 받아서 '게임 시작!' 메시지를 렌더링한다.
    */
    // ## 이벤트를 보내주긴 하는데, 클라이언트에 저장된 prisonerID에 맞춰서 보내줘야 함.
    // ## 그게 아니라, 클라이언트에서 게임룸과 prisonerID를 둘 다 받아야 한다.

    console.log("ready gameRoom One: ",GAMES_TO_RUN.get(e.detail.GAME_ROOM_ID));
    const gameRoomMatched = GAME_ENGINE_OUTER.calledOutSide(GAMES_TO_RUN.get(e.detail.GAME_ROOM_ID));
    console.log("gameRoomMatched: ",gameRoomMatched);
    MOCK_SERVER_EVENT_TARGET.dispatchEvent(new CustomEvent("setBoard",{
        detail:gameRoomMatched
    }));
});








