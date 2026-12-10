// 데이터가 변경되었음을 알림 (누구에게? 상관없음, 그냥 던짐)

import SCHEMA from "../Tools/DATA_SCHEMA.js";

const connectGlobalMode = ()=>{
    let ACTION_VALIDATOR = null;
    let POINT_VALIDATOR = null;

    let storage = null;
    let ultimatum = null;
    let PRISONER_DATA= null;

    let SEND_INFO_TO_SERVER_EVENT = null;
    let G_updateActionsFromStorage = null;
    let CHECK_EMPTY_POINTS_EVENT = null;

    let POINTS_EVENT_TARGET = null;
    let SELECTION_EVENT_TARGET = null;
    let MODAL_EVENT_TARGET = null;
    let MOCK_WEB_EVENT_TARGET = null;
    let MOCK_SERVER_EVENT_TARGET = null;

    /**큐 진입 후 initiateGame 시에 클라이언트에 게임 데이터 세팅 */
    const setGameRoomData = (gameRoomData)=>{
        // console.log("gameRoomData received: ",gameRoomData);
        const clientDB = JSON.parse(storage.getItem("mockPrisonerData"));
        // console.log(clientDB);
        const myID = clientDB.prisonerID;
        const myName = clientDB.prisonerName;

        const prisonerGameStatus = { 
            "targetName":null, 
            "targetNYKRatio":null,
            "targetHistory":null,
            "targetHP":100,
            "targetPastActions":[] // ## circular queue로 할지, 검토해야 한다.
        };

        const gameRoomToRender = {
            "GAME_ROOM_ID":gameRoomData.GAME_ROOM_ID,
            "gameServerConnection":gameRoomData.connectionPoint,
            "currentButton": gameRoomData.currentButton,
            "currentSubButton":gameRoomData.currentSubButton,
            "myCurrentMatch": null,
            "isGameFinished": gameRoomData.isGameFinished,
            "prisoners": gameRoomData.prisoners,
            "ranks":gameRoomData.ranks,
            "turnsTaken":gameRoomData.turnsTaken,
            "pointsAllocated":{
                "G_point_1":structuredClone(prisonerGameStatus),
                "G_point_2":structuredClone(prisonerGameStatus),
                "G_point_3":structuredClone(prisonerGameStatus),
                "G_point_4":structuredClone(prisonerGameStatus),
                "G_point_5":structuredClone(prisonerGameStatus),
                "G_userPoint":structuredClone(prisonerGameStatus)
            },

        };

        let seat = 1; 
        gameRoomData.prisoners.forEach((prisonerParty)=>{
            if(seat>=1 && 5>=seat){
                if(prisonerParty.leader === myID){
                    gameRoomToRender.pointsAllocated.G_userPoint.targetName = myName;
                }else{
                    gameRoomToRender.pointsAllocated[`G_point_${seat}`].targetName = prisonerParty.members[0];
                    seat += 1;
                };
            }else{
                console.error("prisoner number invalid");
            }
            
        });
        

        // userID로 포인트 찾을 수 있는 reverseMap 설정
        gameRoomToRender.reverseMap = {};
        POINT_VALIDATOR.forEach((point)=>{
            gameRoomToRender.reverseMap[`${gameRoomToRender.pointsAllocated[point].targetName}`] = `${point}`;
        });

        // console.log("gameRoomToRender: ",gameRoomToRender);


        clientDB["currentGameRoom"] = gameRoomToRender;
        storage.setItem("mockPrisonerData",JSON.stringify(clientDB));


        return {"myID":myID, "myName":myName,"gameRoomData":structuredClone(gameRoomToRender)};
    };

    // 사실 이 정보도 서버에서 받아와야 하는거지? 추후에 수정 필요하다.
    const setPrisonerStorage = ()=>{
        const DATA_SCHEMA = SCHEMA();
        PRISONER_DATA = DATA_SCHEMA.prisonerData();
        // storage.clear();
        
        // storage.setItem("id",PRISONER_DATA.PRISONER_ID);
    
        // storage.setItem("name",PRISONER_DATA.PRISONER_NAME);
    
        // storage.setItem("type",PRISONER_DATA.PRISONER_TYPE);
        
        POINT_VALIDATOR.forEach((pointId)=>{
            // storage.setItem(pointId,PRISONER_DATA.PRISONER_GAME_ACTIONS[pointId]);    
            
        });

        // storage.setItem("status",JSON.stringify(PRISONER_DATA.PRISONER_GAME_STATUS));

    };


    /**
     * point에 매치된 상대 데이터를 storage에서 가져와 리턴
     * @params {string} action이 일어난 pointID
     */
    const getPointData = (pointID)=>{
        // id,YNKratio, hp, history
        let pointData = {
            "target":null, 
            "targetName":null, 
            "targetNYKRatio":null,
            "targetHistory":null
        };

        if(!(POINT_VALIDATOR.includes(pointID))){
            console.error("pointId invalid:", pointID); 
            return null
            // ## 추가적인 방어 코드가 필요한 부분이다.
        };
        // ## 클라이언트 스토리지에 상대 유저에 대한 정보가 얼마나 들어있는지, 점검할 시간이다.
        // ## 게임룸 하나의 데이터 스키마를 JSON으로 표현하는 게 핵심인데 지금 그걸 해결해야 함. 

        // 클라이언트 스토리지에서 게임룸 데이터 가져오기
        const renderData = JSON.parse(storage.getItem("mockPrisonerData")).currentGameRoom;
        
        // 받은 포인트ID 에 해당하는 게임룸 정보 리턴
        if(renderData.pointsAllocated){
            // console.log("gameConnection getPointData successful: ",renderData.pointsAllocated[pointID]);
            return renderData.pointsAllocated[pointID];     
        }else{
            console.error("gameConnection getPointData failed: ",pointID);
            
        };

    };    

    /**
     * 포인트에서 내린 결정을 스토리지에 업데이트하는 함수
     * @params {"target":G_currentPoint.id, "action":"Y"}
     */
    const setPointDecision = (fixData) =>{
        // {"target":null, "action":"Y" }를 받아온다.

        // 여기서 K가 2건인 사항을 걸러내자.=> 이 필터링이 여기 있어야 하는 이유가 잇을지는 나중에 생각.
        
        const previousActions = [];        
        POINT_VALIDATOR.forEach((point)=>{
            if(fixData.target != point){
                previousActions.push(storage.getItem(`${point}`));
            }        
        });        

        if(fixData.action === "K" && previousActions.includes("K")){
             //return ErrorMSG 가 필요한듯
            MODAL_EVENT_TARGET.dispatchEvent(new CustomEvent("userViolation",{
                bubbles: false,
                cancelable: false,
                detail:{"type":"doubleK","message":"You already used your kick Card!"}
            }));
            return
        }else{
            storage.setItem(fixData.target,fixData.action);
        }
        
    };
    /**서버로 유저가 ting 했음을 전달함  */
    const sendTing = ()=>{
        const clientDB = JSON.parse(storage.getItem("mockPrisonerData"));
        // console.log(clientDB);
        const myID = clientDB.prisonerID;
        // (ting 3) 이벤트로 서버에 전달.-gameHandler에서 보내는 건 좀 비효율적이어 보여서 여기서 보낸다
        MOCK_WEB_EVENT_TARGET.dispatchEvent(new CustomEvent("tingSent",{
            detail:{
                "userID":myID,
                "timeStamp":new Date()
            }
        }));
    }; 
    const listenTing = (userName)=>{
        
        const clientDB = JSON.parse(storage.getItem("mockPrisonerData"));
        const tingedPointID = clientDB.currentGameRoom.reverseMap[userName];

        if(tingedPointID === "G_userPoint" || !POINT_VALIDATOR.includes(tingedPointID)){
            return;
        }else{    
            return tingedPointID;
        };
        
        
    };

    const handleFix = ()=>{ // 있는 게 맞다.
        let emptyPoints = [];
         // $$ endPoint:Proceed 버튼 누르면 ->서버로 선택지 전송-> 서버는 해당 데이터 다시 클라이언트로 전송-> storage 업데이트-> storage 기반으로 다시 렌더링.까지 구현하기 !!

        for(const point of POINT_VALIDATOR){
            let userAction = storage.getItem(point);
            if(!ACTION_VALIDATOR.includes(userAction)){ //fix 시점에서, action이 localStorage에 없으면
                emptyPoints.push(point);
            };
        };

        // emptyPoints를 그냥 여기서 체크하는게 맞다.
        return emptyPoints ;
    
    };

    const sendUltimatumToServer = ()=>{

        const ultToRender = [];

        for(const point of POINT_VALIDATOR){
            
            if(ACTION_VALIDATOR.includes(storage.getItem(point))){                 
                ultimatum[point] = storage.getItem(point);
            }else{
                ultimatum[point] = "Y";
                storage.setItem(point,"Y");
            }

            ultToRender.push({"target":point, "action":storage.getItem(point)});

        };
        
        // console.log("Ult: ",ultimatum);

        //# 문제는 여기, 이제 서버로 보내야 함.
        // mockServer로 일단 흉내만 내 볼 것인지, 아니면 실제 VM에 올릴 것인지?
        // =>어차피 이 노트북에서는 GCP 접속도 못 한다 ㅋㅋㅋㅋㅋㅋㅋㅋ

        //  문제 1: userDecision과 Ult가 다르다. N과 K 문제인듯. => 이건 해결함.

        // # 문제 2, fix 이후에, Y로 자동 채워진 빈칸의 CSS가 변경되지 않아.

        // # userDecisions를 없애고, storage에서 바로 받아온다.
        // # ultimatum을  보내는 이벤트를, 보낼 때마다 new CustomEvent로 구현한다.
        // 방향은 일단 로컬에서 한 판 돌린 후 서버에 올리는 쪽으로 간다.
        MOCK_WEB_EVENT_TARGET.dispatchEvent(SEND_INFO_TO_SERVER_EVENT);
        return {ultimatum,ultToRender}

    }; 

    /**client Storage에 저장된 정보를 JSON 형태로 리턴 */
    const getUserInfoFromClientStorage = ()=>{
        
        const clientDB = JSON.parse(storage.getItem("mockPrisonerData"));

        return clientDB

    };

    /** 게임룸 검증 완료 이후, 게임 시작 준비 됐다고 서버에 알림.*/
    const sendReady = ()=>{
        const clientDB = getUserInfoFromClientStorage(); 
        const readyPrisoner = {
            "prisonerID":clientDB.prisonerID,
            "GAME_ROOM_ID":clientDB.currentGameRoom.GAME_ROOM_ID,
            "connection":clientDB.gameServerConnection

        }
        MOCK_SERVER_EVENT_TARGET.dispatchEvent(new CustomEvent("prisonerReady",{
            detail:readyPrisoner
        }));

    };

    /*** 매칭 완료 이벤트를 듣고 게임룸 매칭 데이터를 로컬에 저장.  */ 
    const updateMatchingStatus = (wholeGameRoom)=>{
        const clientDB = JSON.parse(storage.getItem("mockPrisonerData"));
        const myID = clientDB.prisonerID;
        const myName = clientDB.prisonerName;
        // console.log(clientDB);
        console.log(wholeGameRoom); // [{from,to,type},{from, to type}]
        // ## 사실 이건 서버에서 받아와야 하는데, 일단 gameConnection에 작성해두고 서버에서 받는 건 나중에 하자.
        const matchTypeChecker = {
            "super":true,
            "buttonMatch":true,
            "subButtonMatch":true
        };

        // 클라이언트 DB에 매치 결과 덮어쓰기
        clientDB.currentGameRoom.currentMatch = wholeGameRoom.currentMatch;

        wholeGameRoom.currentMatch.forEach((match)=>{
            if(matchTypeChecker[match.type] === undefined){
                console.error("wrong match data: ",match);
                return;
            };
            
            // 일단 나와 매치된 상대가 있는지 체크
            // ## 같은 이름이 있는 경우는 어떻게 할지?
            match.from === myName ? clientDB.currentGameRoom.myCurrentMatch = match.to : clientDB.currentGameRoom.myCurrentMatch = match.from; 
            
            if(match.type === "super"){
                clientDB.currentGameRoom.currentButton = match["from"];
                clientDB.currentGameRoom.currentSubButton = match["to"];

            }else if(match.type === "buttonMatch"){
                clientDB.currentGameRoom.currentButton = match["from"];
                

            }else if(match.type === "subButtonMatch"){
                clientDB.currentGameRoom.currentSubButton = match["from"];

            };

        });

        // 변경된 데이터 클라이언트 DB에 저장
        storage.setItem("mockPrisonerData",JSON.stringify(clientDB));

        const matchToRender = structuredClone(clientDB.currentGameRoom.currentMatch);
        const reverseMap = structuredClone(clientDB.currentGameRoom.reverseMap);
        return {matchToRender,reverseMap};

        /**
         * 
         * 
         * 
         * 	"currentButton":null,
	"currentSubButton":null,
	"myCurrentMatch":null,"
         */

        // ## clientStorage에, 위의 여러 줄 주석으로 해 둔 정보들을 업데이트한다. 이후 렌더링 정보 - from포인트,to포인트,currentButton, currentSubButton-를 리턴해서 VIEW 가 UI 그릴 수 있도록 한다.
        // ## currentMatch.forEach((matchResult)=>{if(matchResult.type = "")})..로 갈 건데, 그 전에 const matchTypeChecker = {"super","buttonMatch","subButtonMatch"}-> 
        


    };

    const init = (eventTarget)=>{

        // 지금은 localStorage를 쓰지만 모바일이든 PC버전이든 스토리지를 수정해야 한다.
        storage = window.localStorage;

        // 이 Model 안에서 쓸 이벤트 타겟 지정.
        POINTS_EVENT_TARGET = eventTarget.pointsEventTarget;
        SELECTION_EVENT_TARGET = eventTarget.selectionEventTarget;
        MODAL_EVENT_TARGET = eventTarget.modalEventTarget;
        MOCK_WEB_EVENT_TARGET = eventTarget.mockWebEventTarget;
        
        MOCK_SERVER_EVENT_TARGET = eventTarget.mockServerEventTarget;
        
        ACTION_VALIDATOR = ["Y","N","K"];
        POINT_VALIDATOR = ["G_point_1","G_point_2","G_point_3","G_point_4","G_point_5","G_userPoint"];


        ultimatum = {
            "userId":storage.getItem("id"),
            "G_point_1":storage.getItem("G_point_1"),
            "G_point_2":storage.getItem("G_point_2"),
            "G_point_3":storage.getItem("G_point_3"),
            "G_point_4":storage.getItem("G_point_4"),
            "G_point_5":storage.getItem("G_point_5"),
            "timeArrived":null
        };
    
        // Model은 로컬 저장소와 웹 서버 사이를 중개.
        SEND_INFO_TO_SERVER_EVENT = new CustomEvent("sendInfoToServer",{
            bubbles: true, // Allows the event to bubble up the DOM => 왜 이렇게 되어 있었는지 파악해야 함.
            cancelable: false,
            detail:ultimatum
            }
        );

        // storage 에서 선택지 불러오기
        G_updateActionsFromStorage = new CustomEvent("storageUpdated",{ //이 변수명인데, 왜 커스텀 이벤트로 되어있지? 
            bubbles:true,
            cancelable: false,
            detail:storage
        });
        
        setPrisonerStorage();

    };

    return{
        init,
        getUserInfoFromClientStorage,
        setGameRoomData,
        sendReady,
        handleFix,
        setPrisonerStorage,
        updateMatchingStatus,
        sendTing,
        listenTing,
        sendUltimatumToServer,
        getPointData,
        setPointDecision

    };
};

const GLOBAL_CONNECTION = connectGlobalMode();
export default GLOBAL_CONNECTION
