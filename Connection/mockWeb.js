import OPERATION_EVENT_TARGETS from "../Tools/operationEventTargets.js";
import G_EVENT_TARGETS from "../Tools/gameEventTargets.js";

import MATCHMAKING from "./matchMaking.js";
import DB_HANDLER from "./mockDB.js";

const ALL_ACTIVE_USERS = new Map();

const LOADING_EVENT_TARGET = OPERATION_EVENT_TARGETS.loadingEventTarget;
const MOCK_WEB_EVENT_TARGET = G_EVENT_TARGETS.mockWebEventTarget; 
const MOCK_SERVER_EVENT_TARGET = G_EVENT_TARGETS.mockServerEventTarget; 

const QUEUE_EVNET_TARGET = OPERATION_EVENT_TARGETS.queueEventTarget;

const MOCKWEB_STANDARD_TIME = new Date();
// console.log("MOCKWEB_STANDARD_TIME:",MOCKWEB_STANDARD_TIME);

MOCK_WEB_EVENT_TARGET.addEventListener("tingSent",(e)=>{
    // (ting 4) 
    /**
     * detail:{
            "userID":myID,
            "timeStamp":new Date()
        }
     */
    const userID = e.detail.userID;

    // 1) userID기반으로 진행중인 게임룸을 찾는다.
    const currentGameRoom = ALL_ACTIVE_USERS.get(userID).PRISONER_GAME_STATUS;
    // 2) 진행중인 게임룸에 있는 모든 사용자에게 {"type":"ting","target":userName}을 전달한다.
    currentGameRoom.prisoners.forEach((prisoner)=>{
        // ## SSE를 쓸 거라면, 이벤트 타겟이 있어야 하나? => eventSource를 쓴다.
        // ## const eventSource = new EventSource('/api/events');
        // ##  eventTarget으로 일단 mock
        MOCK_WEB_EVENT_TARGET.dispatchEvent(new CustomEvent("someoneTinged",{
            detail:ALL_ACTIVE_USERS.get(userID).userName
            // ## 실제로는 사용자 6명 모두에게 보내야 함.
        }));
    });
    // 3) 클라이언트는{"type":"ting","target":userName}에서 type 검증, target(userName)기반으로 몇 번째 포인트에 해당 유저가 있는지 확인

    // 4) 해당 포인트에 ting 이펙트 렌더링, ting 사운드 플레이

    // console.log("ting event listened,",ALL_ACTIVE_USERS);
    

});


// 이제 async로 mockServer에 ultimatum을 던지고 그 결과를 받아와야 함.
          
MOCK_WEB_EVENT_TARGET.addEventListener("sendInfoToServer",(e)=>{
    
    const ultReceived = e.detail;
    ultReceived.timeArrived = new Date();

    /**
     * e.detail ===
     * ultimatum = {
            "userId":storage.id,
            "G_point_1":storage.G_point_1,
            "G_point_2":storage.G_point_2,
            "G_point_3":storage.G_point_3,
            "G_point_4":storage.G_point_4,
            "G_point_5":storage.G_point_5,
            "timeArrived":null
        };
     * 
     */

    // #1. 이걸 정리해서 MOCK_SERVER_EVENT_TARGET으로 dispatch.
    // 이벤트 리스너 안에서 또 다른 이벤트를 dispatch? 이것도 
    MOCK_SERVER_EVENT_TARGET.dispatchEvent(new CustomEvent("ultimatumSent",{
            bubbles: false,
            cancelable: false,
            detail:ultReceived
    }));
    // #2. mockServer.js에서 showDown 한 결과를, mockWeb이 받아온다.
    
    // #3. MOCK_SEB_EVENT_TARGET 통해 globalConnection으로 다시 보내줌.
    
    // #4. globalConnection은 받은 결과로... =>storage 업데이트 => Handler가 VIEW 불러서 점수 업데이트 && 포인트별 득점/실점 이펙트 

});

MOCK_WEB_EVENT_TARGET.addEventListener("resultReceived",()=>{

    // console.log("module connected!");
});

LOADING_EVENT_TARGET.addEventListener("loadingDataReq",(e)=>{
    // console.log("mockWeb listens loadingDataReq:", e.detail);
    
    ALL_ACTIVE_USERS.set(e.detail.prisonerID, e.detail);
    const prisonerMainPageLoadingInfo = DB_HANDLER.searchPrisonerInfoById(e.detail.prisonerID);
    // console.log("ALL_ACTIVE_USERS set loadingPrisoner: ",ALL_ACTIVE_USERS);
    LOADING_EVENT_TARGET.dispatchEvent(new CustomEvent("loadingDataRes",{
        "isTrusted":true,
        "bubbles":false,
        "detail":prisonerMainPageLoadingInfo
    }));

});

// (큐 4) 클라이언트에서 사용자 데이터를 서버로 보내면 waitingList에 넣고 매치메이킹 함수 호출.
QUEUE_EVNET_TARGET.addEventListener("newPlayerEnteredQueue",(e)=>{

    // console.log("new prisoner to append: ",e.detail);

    // waitingUsers에 사용자 넣고 매치메이킹 진행.
    const GAMES_TO_RENDER = MATCHMAKING.gatherSix(MATCHMAKING.sortParties(MATCHMAKING.appendPrisoner(e.detail)));

    // GAMES_TO_RENDER는 유저에게 렌더링 정보를 보낼 때만 쓰인다.
    // console.log("GAMES_TO_RENDER: ",GAMES_TO_RENDER);
    // ## 길이가 긴 array가 나올 수 있다. lazy loading 같은 게 필요할 수도 있고, 아니면 아예 gameToRender도 Map으로 만들어서, mockWeb에서는 cron으로 N개씩만 뽑아서 매치매이킹 루프를 계속 돌리는 게 답일 수도 있겠네.

    // ## N초마다 매치메이킹을 진행하는 함수 작성 필요.
    // ## 그런데 이벤트로 하면, 버튼 누를때마다 매치메이킹 함수가 중복돼서 돌아간다.
    // ## setInterval은 matchMaking 모듈이 갖고 있는 게 맞겠다.

    // ## http GET 요청(polling)이 왔을 때 클라이언트에 보낼 userStatus 객체/ 렌더링 정보를 게임룸별로 JSON화해서 mockWeb에 전달하면 됨. 
    
    GAMES_TO_RENDER.forEach((game)=>{
        game.prisoners.forEach((party)=>{
            party.members.forEach((prisoner)=>{
                // ## depth가 너무 깊다. 추후에 JSON 스키마 수정 필요.

                const prisonerGameStatus = DB_HANDLER.setPrisonerStatus(prisoner, "enteredGameRoom", game.GAME_ROOM_ID);

                if(ALL_ACTIVE_USERS.get(prisoner)){
                    const prisonerToUpdate = structuredClone(ALL_ACTIVE_USERS.get(prisoner)) 
                    prisonerToUpdate["PRISONER_GAME_STATUS"] = game;
                    // ## 여기서 targetNYKRatio 같은 상대 정보를 추가해줘야 한다.
                    ALL_ACTIVE_USERS.set(prisoner,prisonerToUpdate);

                };
                
                // 클라이언트가 읽을 userState에 정보 작성.
                // console.log("client will GET: ", ALL_ACTIVE_USERS);
            });
            
        });
    });

    // (큐 5) 클라이언트의 polling 듣고 응답
    QUEUE_EVNET_TARGET.addEventListener("checkMatchingStatus",(e)=>{
        
        QUEUE_EVNET_TARGET.dispatchEvent(new CustomEvent("queuePollingRes",{
            "detail":ALL_ACTIVE_USERS.get(e.detail)
        }));


        /*
        
        // ting interval로 날려보기(테스트용)
        setInterval(()=>{
            // console.log("XXXX",ALL_ACTIVE_USERS.get(e.detail));
            const allPrisoners = ALL_ACTIVE_USERS.get(e.detail).PRISONER_GAME_STATUS.prisoners;
            let randomNo = Math.floor(Math.random()*allPrisoners.length);
            let randomUserName = allPrisoners[randomNo].members[0]; // ## userName이 나와야 함.
            MOCK_WEB_EVENT_TARGET.dispatchEvent(new CustomEvent("someoneTinged",{
                detail:randomUserName
                
            }));
        },5000);
                
        */

    });

    
    // 지금 userStatus를 mockWeb이 메모리에 띄워 놓고 있어야 하는데, 그게 없다. cron으로, DB에서 끌어오기 과정을 해 보자. => 1초마다 전체 DB를 훑는다? 그건 말이 안 됨.

});