
import PAGEROUTER from "../Tools/pageRouter.js";
/**
 * 
 * K를 누르는 순간 비활성화
 * (disabled) 처리해서 "이번 라운드엔 더 못 씀"을 시각적으로 알려주는 
 * 게 좋을 것 같아요 -> Claude의 주장. 아주 좋은 포인트라고 본다.
 * 
 */

const renderGameMode = ()=>{
    // View (View.js) - UI만 담당
    let G_container = null;
    let G_fixBtn = null;
    let G_points = null;
    let G_pointContainers = null;
    let tingIndicators = null;

    let POINT_CONTAINERS_TABLE = new Map([
        ["G_point_1_Container",null],
        ["G_point_2_Container",null],
        ["G_point_3_Container",null],
        ["G_point_4_Container",null],
        ["G_point_5_Container",null],
        ["G_userPoint_Container",null]
    ]);

    let POINTS_TABLE = new Map([
        ["G_point_1",null],
        ["G_point_2",null],
        ["G_point_3",null],
        ["G_point_4",null],
        ["G_point_5",null],
        ["G_userPoint",null]
    ]);

    let matchCoords = {
        "from_G_point_1_to_G_point_2":{"left":0,"top":0},
        "from_G_point_1_to_G_point_3":{"left":0,"top":0},
        "from_G_point_1_to_G_point_4":{"left":0,"top":0},
        "from_G_point_1_to_G_point_5":{"left":0,"top":0},
        "from_G_point_1_to_G_userPoint":{"left":0,"top":0},
        "from_G_point_2_to_G_point_1":{"left":0,"top":0},
        "from_G_point_2_to_G_point_3":{"left":0,"top":0},
        "from_G_point_2_to_G_point_4":{"left":0,"top":0},
        "from_G_point_2_to_G_point_5":{"left":0,"top":0},
        "from_G_point_2_to_G_userPoint":{"left":0,"top":0},
        "from_G_point_3_to_G_point_1":{"left":0,"top":0},
        "from_G_point_3_to_G_point_2":{"left":0,"top":0},
        "from_G_point_3_to_G_point_4":{"left":0,"top":0},
        "from_G_point_3_to_G_point_5":{"left":0,"top":0},
        "from_G_point_3_to_G_userPoint":{"left":0,"top":0},
        "from_G_point_4_to_G_point_1":{"left":0,"top":0},
        "from_G_point_4_to_G_point_2":{"left":0,"top":0},
        "from_G_point_4_to_G_point_3":{"left":0,"top":0},
        "from_G_point_4_to_G_point_5":{"left":0,"top":0},
        "from_G_point_4_to_G_userPoint":{"left":0,"top":0},
        "from_G_point_5_to_G_point_1":{"left":0,"top":0},
        "from_G_point_5_to_G_point_2":{"left":0,"top":0},
        "from_G_point_5_to_G_point_3":{"left":0,"top":0},
        "from_G_point_5_to_G_point_4":{"left":0,"top":0},
        "from_G_point_5_to_G_userPoint":{"left":0,"top":0},
        "from_G_userPoint_to_G_point_1":{"left":0,"top":0},
        "from_G_userPoint_to_G_point_2":{"left":0,"top":0},
        "from_G_userPoint_to_G_point_3":{"left":0,"top":0},
        "from_G_userPoint_to_G_point_4":{"left":0,"top":0},
        "from_G_userPoint_to_G_point_5":{"left":0,"top":0}
    };

    let G_tooltip = null;
    let G_opntName  = null;
    let G_opntHP = null;
    let G_opntNYKratio = null;


    let G_control = null;
    let G_selectionPanel = null;
    let G_YBtn  = null;
    let G_NBtn = null;
    let G_KBtn = null;
    let G_ting = null;
    let G_tingTime = null;
    let tingSound = null;
    let G_KChecker = null;

    let G_proceedBtn = null;
    let G_discardBtn = null;
    
    let G_warningModal = null;
    let G_warningModalTitle = null
    let G_warningModalContent = null;
    let G_warningBtn = null;

    let G_fixPanel = null;
    let G_fixPanelTitle = null;
    let G_fixPanelContent = null;
    let G_screenBlocker = null;

    let G_myHp = null;

    let gameToMainBtn = null;

    let G_coords = null;
    let G_currentPoint = null;
    let G_pointData = null;

    let G_donutSkin = null;
    let G_isDonut = null;
  
    let ACTION_FIXED_EVENT = null;
    let POINTS_EVENT_TARGET = null;
    let SELECTION_EVENT_TARGET = null;
    let MODAL_EVENT_TARGET = null;    


    /** G_Container 크기를 기반으로 육각형에서 각 point 좌표를 계산 */
    const setHexagonCoords = (containerHeight, containerWidth)=>{
        /**
         * { // CONTAINER_HEIGHT === CONTAINER_WIDTH인 정사각형을 가정함.
            "a":CONTAINER_HEIGHT /4,
            "pointContainer_R":CONTAINER_HEIGHT /10,
            "widthMargin": (CONTAINER_WIDTH -(2*ROOT_THREE*a))/2,
            "point_R":pointContainer_R*0.8,
            "point_1":{"left":widthMargin+(ROOT_THREE*a)-(pointContainer_R/2),"top":0},
            "point_2":{"left":widthMargin-(pointContainer_R/2),"top":a-(pointContainer_R/2)},
            "point_3":{"left":widthMargin+(2*ROOT_THREE*a)-(pointContainer_R/2),"top":a-(pointContainer_R/2)},
            "point_4":{"left":widthMargin-(pointContainer_R/2),"top":(3*a)-(pointContainer_R/2)},
            "point_5":{"left":widthMargin+(2*ROOT_THREE*a)-(pointContainer_R/2),"top":(3*a)-(point_R/2)},
            "point_6_userPoint":{"left":widthMargin+(ROOT_THREE*a)-(pointContainer_R/2),"top":CONTAINER_HEIGHT-(pointContainer_R/2)},
            
            }
         */

        // console.log("containerHeight: ",containerHeight,"containerWidth: ",containerWidth);

        const pointContainer_R = containerHeight/10;
        const point_R = pointContainer_R * 0.8;

        // pointContainer && point 너비와 높이 설정

        
        const ROOT_THREE = 1.732;
        const heightMargin = pointContainer_R/2;
        const a = (containerHeight-(2*heightMargin))/4;
        const widthMargin = (containerWidth-(2*ROOT_THREE*a))/2;
        

        G_pointContainers.forEach((pC)=>{
            pC.style.width = `${pointContainer_R}px`;
            pC.style.height = `${pointContainer_R}px`;
        });

        POINTS_TABLE.forEach((point,name)=>{
            point.style.width = `${point_R}px`;
            point.style.height = `${point_R}px`;
        });
        
        
        // ## 모바일이든 어디든...기형적으로 좁거나 넓은 container 형태가 될 수 있다. 그것도 생각해야 함. 일단은 진행한다.

        const HEX_COORDS = {
            // 최상단
            "G_point_1_Container":{"left":widthMargin+(ROOT_THREE*a)-(pointContainer_R/2),"top":-(pointContainer_R/2)+heightMargin},
            // 좌상단
            "G_point_2_Container":{"left":widthMargin-(pointContainer_R/2),"top":a-(pointContainer_R/2)+heightMargin},
            // 우상단
            "G_point_3_Container":{"left":widthMargin+(2*ROOT_THREE*a)-(pointContainer_R/2),"top":a-(pointContainer_R/2)+heightMargin},
            // 좌하단
            "G_point_4_Container":{"left":widthMargin-(pointContainer_R/2),"top":(3*a)-(pointContainer_R/2)+heightMargin},
            // 우하단
            "G_point_5_Container": {"left":widthMargin+(2*ROOT_THREE*a)-(pointContainer_R/2),"top":(3*a)-(pointContainer_R/2)+heightMargin},
            // 맨 아래 점(플레이어)
            "G_userPoint_Container":{"left":widthMargin+(ROOT_THREE*a)-(pointContainer_R/2),"top":(4*a)-(pointContainer_R/2)+heightMargin}

        }; 

        // console.log("HEX_COORDS: ",HEX_COORDS);
        
        G_pointContainers.forEach((pC)=>{
            pC.style.left = `${HEX_COORDS[pC.id].left}px`;
            pC.style.top = `${HEX_COORDS[pC.id].top}px`;
            pC.style.backgroundColor = "#0f2b69";

        });

        // console.log("tingIndicators: ",tingIndicators);
        tingIndicators.forEach((tI)=>{
            tI.style.width = `${point_R}px`;
            tI.style.height= `${point_R}px`;
            // console.log("point_R",point_R);
            tI.style.backgroundColor = "#008000";

        });

        // matchCoords 세팅.

        POINTS_TABLE.forEach((value,fromPoint,i)=>{
            POINTS_TABLE.forEach((value,toPoint,j)=>{
                if(fromPoint != toPoint){
                    // left는 두 point의 left 값 중 작은 값(더 왼쪽에 있는 지점)
                    matchCoords[`from_${fromPoint}_to_${toPoint}`].left = 
                    Math.min(
                        HEX_COORDS[`${fromPoint}_Container`].left, 
                        HEX_COORDS[`${toPoint}_Container`].left
                    ) + (pointContainer_R/2);
                    
                    // top은 두 point의 top 값 중 큰 값(더 위에 있는 지점)
                    matchCoords[`from_${fromPoint}_to_${toPoint}`].top = 
                    Math.max(
                        HEX_COORDS[`${fromPoint}_Container`].top, 
                        HEX_COORDS[`${toPoint}_Container`].top
                    ) - (pointContainer_R/2);

                    // width는 두 point left 값 차의 절대값
                    matchCoords[`from_${fromPoint}_to_${toPoint}`].width = 
                    Math.abs(
                        HEX_COORDS[`${fromPoint}_Container`].left-
                        HEX_COORDS[`${toPoint}_Container`].left
                    );
                    
                    // height는 두 point top 값 차의 절대값
                    matchCoords[`from_${fromPoint}_to_${toPoint}`].height = 
                    Math.abs(
                        HEX_COORDS[`${fromPoint}_Container`].top-
                        HEX_COORDS[`${toPoint}_Container`].top
                    );

                    /**역탄젠트 함수를 쓰기 위한 좌표 설정 */
                                       
                    matchCoords[`from_${fromPoint}_to_${toPoint}`].from = 
                    {
                        "left":HEX_COORDS[`${fromPoint}_Container`].left + (pointContainer_R/2),
                        "top":HEX_COORDS[`${fromPoint}_Container`].top + (pointContainer_R/2),
                    };

                    matchCoords[`from_${fromPoint}_to_${toPoint}`].to = 
                    {
                        "left":HEX_COORDS[`${toPoint}_Container`].left + (pointContainer_R/2),
                        "top":HEX_COORDS[`${toPoint}_Container`].top + (pointContainer_R/2),
                    };
                   

                };

            });
        });

        console.log("matchCoords: ",matchCoords);
        

        /**
         * ## 상->하, 좌->우, 하->상, 우-> 좌 , 30개 match를 4가지로 분류해야 한다
         * from1: 상하  
         * from2: 1,3은 좌우, 4,5,user는 상하 
         * from3: 1,2는 우좌, 4,5,user는 상하,
         * from4: 1,2는 하상, 3,5,user는 좌우
         * from5: 1,3은 하상, 2,4,user는 우좌
         * fromUser: 하상
         */
        
        // 화면 상 좌표와...계산된 css 스타일의 차이인 것 같다. getBoundingClientRect와 getComputedStyle()의 차이인 듯.
        // getBoundingClientRect를 모두  getComputedStyle()로 수정해 보고 렌더링하기.

        // 가로로 넓은 스크린의 경우 가로마진, 세로로 넓은 스크린의 경우 ... => 가 아니라! 가장 큰 정사각형을 찾은 다음 그걸 기준으로 육각형 배치하는 형태로 가자.
        // ## 세로가 길 경우와 가로가 길 경우가 다르겠지? 가로가 긴 경우 코드 작성해 보기.
        return { "a":a,
                "widthMargin":widthMargin,
                "heightMargin":heightMargin,
                "pointContainer_R":pointContainer_R,
                "point_R":point_R
            }   
           
    };

    /**컨테이너 높이, 너비, 마진 받아서 툴팁 위치 결정 */    
    const setTooltipPosition = (containerHeight,containerWidth,hexagonNums)=>{


        // ## 툴팁-> window resize 시마다 크기 다시 조정해야 한다. 아니면...>
        // ## tooltip이 지금 display = "none"인데, 시스템이 game_skins.css를 읽어오고 있는 듯하다. 문제해결 필요. => game_skins를 일단 index.html에서 빼뒀다.
        // console.log(G_tooltip,hexagonNums);
        /**"tooltip":{
         *          "left: widthMargin+(1.5*pointContainer_R)",
         * 
         *          "top":2*pointContainer_R,
         * 
         *          "width":CONTAINER_HEIGHT-(2*widthMargin+3*pointContainer_R),
         * 
         *          "height":CONTAINER_HEIGHT-(4*pointContainer_R)
         * 
         * }
        */

        //## // console.log()나오긴 하는데 위 계산이 전혀 적용이 안 된 것 같은데?
        //G_tooltip.style.display = "block";

        G_tooltip.style.left = `${hexagonNums.widthMargin+(1.5*hexagonNums.pointContainer_R)}px`;
        G_tooltip.style.top = `${2*hexagonNums.pointContainer_R}px`
        G_tooltip.style.width = `${containerHeight-(2*hexagonNums.widthMargin+3*hexagonNums.pointContainer_R)}px`;
        G_tooltip.style.height = `${containerHeight-(4*hexagonNums.pointContainer_R)}px`;

   
        /* console.log(
            "left:",G_tooltip.style.left,
            "top:",G_tooltip.style.top,
            "width:",G_tooltip.style.width,
            "height:",G_tooltip.style.height

        );
        */

    };
    /**point 클릭 시 target 포인트의 아이디 받아서 해당 포인트에 배치된 유저 정보를 툴팁에 업데이트하는 함수 
     * targetPointData에 falsy한 값 주면 툴팁 diplay none
     * 
    */
    const updateTooltipContent = (targetPointData)=>{

        // console.log("targetPointData:",targetPointData);

        if(!targetPointData){ // 
            G_tooltip.style.display = "none";
            // console.log("defense");
            
        }else{
            G_tooltip.style.display = "flex";
            G_opntName.innerText = targetPointData.targetName;
            G_opntHP.innerText = targetPointData. targetHP;
            const pastActions = G_tooltip.querySelectorAll(".G_pastAction");
            for(let i=1;i<6;i++){
                if(targetPointData.targetPastActions[i]){
                    pastActions[i].innerText = targetPointData.targetPastActions[i];
                };
            }
        };

        // 클릭이 아닌 일반 호출
        

    };

    /**컨테이너 높이, 너비, 마진 받아서 선택지 위치 결정 */
    // ## selection 함수 작성. G_container 바깥에 둬야 할 수도 있다. 
    // ## 손으로 써야 하는 순간이 오는 듯하다. 육각형 그릴 때 그랬듯이 손으로 쓰고 하는 게 생각보다 얼마 안 걸리고 확실하다
    // G_container 하단 중앙. 너비는 point 너비의 6배, 높이는 2배. 세팅하기.
    
    const setControlPosition = (containerHeight,containerWidth,hexagonNums)=>{
        /**
         * { "a":a,
                "widthMargin":widthMargin,
                "heightMargin":heightMargin,
                "pointContainer_R":pointContainer_R,
                "point_R":point_R
            }   
         */
        const G_CONTROL_WIDTH = (hexagonNums.pointContainer_R*6);
        const G_CONTROL_HEIGHT = (hexagonNums.pointContainer_R*2);
        const G_CONTROL_LEFT = ((containerWidth/2)-(G_CONTROL_WIDTH/2));
        const G_CONTROL_TOP = containerHeight + (hexagonNums.pointContainer_R/2);

        G_control.style.width = `${G_CONTROL_WIDTH}px`;
        G_control.style.height = `${G_CONTROL_HEIGHT}px`;
        G_control.style.left = `${G_CONTROL_LEFT}px`;
        G_control.style.top = `${G_CONTROL_TOP}px`;

       G_control.style.display = "flex";

    };
    const updateCoords = ()=>{
            
        // 컨테이너 가져와서 높이와 너비 계산
        const G_CONTAINER_HEIGHT = parseInt(window.getComputedStyle(G_container).height.split("px")[0]);
        const G_CONTAINER_WIDTH = parseInt(window.getComputedStyle(G_container).width.split("px")[0]);

        // console.log("G_CONTAINER_HEIGHT: ",G_CONTAINER_HEIGHT,typeof(G_CONTAINER_HEIGHT),"G_CONTAINER_WIDTH: ",G_CONTAINER_WIDTH);

        // 우선 육각형 좌표부터 계산
        const G_HEXAGON_NUMS = setHexagonCoords(G_CONTAINER_HEIGHT,G_CONTAINER_WIDTH);

        // G_Coords에 수정된 좌표 업데이트 - 필요한 과정인가? 일단 놔둬보자.
        G_coords.G_point_1.x = POINTS_TABLE.get("G_point_1").getBoundingClientRect().left; 
        G_coords.G_point_1.y = POINTS_TABLE.get("G_point_1").getBoundingClientRect().top; 
            
        G_coords.G_point_2.x = POINTS_TABLE.get("G_point_2").getBoundingClientRect().left;
        G_coords.G_point_2.y = POINTS_TABLE.get("G_point_2").getBoundingClientRect().top;

        G_coords.G_point_3.x = POINTS_TABLE.get("G_point_3").getBoundingClientRect().left;
        G_coords.G_point_3.y = POINTS_TABLE.get("G_point_3").getBoundingClientRect().top;

        G_coords.G_point_4.x = POINTS_TABLE.get("G_point_4").getBoundingClientRect().left;
        G_coords.G_point_4.y = POINTS_TABLE.get("G_point_4").getBoundingClientRect().top;

        G_coords.G_point_5.x = POINTS_TABLE.get("G_point_5").getBoundingClientRect().left;
        G_coords.G_point_5.y = POINTS_TABLE.get("G_point_5").getBoundingClientRect().top;

        G_coords.G_userPoint.x = POINTS_TABLE.get("G_userPoint").getBoundingClientRect().left;
        G_coords.G_userPoint.y = POINTS_TABLE.get("G_userPoint").getBoundingClientRect().top;

        // G_Container계산 기반으로 툴팁과 셀렉션 좌표 설정.
        setTooltipPosition(G_CONTAINER_HEIGHT,G_CONTAINER_WIDTH,G_HEXAGON_NUMS);
        setControlPosition(G_CONTAINER_HEIGHT,G_CONTAINER_WIDTH,G_HEXAGON_NUMS);

    };

    const renderGameRoom = (gameRoomToRender)=>{
        // console.log("gameRenderer gets gameRoomToRender: ",gameRoomToRender);

        const myID = gameRoomToRender.myID;
        const myName = gameRoomToRender.myName;
        const pointsRenderData = gameRoomToRender.gameRoomData.pointsAllocated;
        // console.log(pointsRenderData);
        // 포인트에 배치된 대로 넣기.
        POINTS_TABLE.forEach((point,id)=>{
            if(pointsRenderData[id]){
                point.innerText = pointsRenderData[id].targetName;
            }else{
                console.error("invalid prisoner data at gameRenerer.js-renderGameRoom");
            }
        });

  
    };
    
    const playTing = (targetPointID)=>{
        
        if(!POINTS_TABLE.get(targetPointID)){
            console.error("ting - wrong pointID", targetPointID);
            return
        };
        const targetPoint = POINTS_TABLE.get(targetPointID);
        // (ting 1) 일단 플레이어에게 사운드 플레이.
        const soundClone = tingSound.cloneNode();
        soundClone.volume = 0.5;
        soundClone.play();
        // console.log("ting!",targetPointID);

        // (ting 1) tingIndicator 애니메이션.
        const targetIndicator = POINT_CONTAINERS_TABLE.get(`${targetPointID}_Container`).querySelector(".tingIndicator");
        // console.log(targetIndicator);  

        // 1. 이미 애니메이션 클래스가 있다면 제거 (연속 알림 대비)
        targetIndicator.classList.remove("ripple-active");
        // 2. 브라우저가 클래스 제거를 인지하도록 강제 리플로우(Reflow) 발생
        void targetIndicator.offsetWidth;
        // 3. 클래스를 다시 추가하여 애니메이션 시작
        targetIndicator.classList.add("ripple-active");
        // 애니메이션(0.8초)이 완전히 끝나면 다음 알림을 위해 클래스를 깔끔하게 제거
        targetIndicator.addEventListener('animationend', () => {
        targetIndicator.classList.remove('ripple-active');
        });
        // ## 구글 ai모드의 답변을 일단 game_style.css와 위의 clasList 트리거에 넣었다. 
        // live Server로 애니메이션 재생 확인. 
        // ## => 했는데, 60px X 60px 했는데 화면에서는 40x60으로 나온다. 왜인지 확인할 것.
        // ## 이후, css 파일 보면서 속성 학습하기.
        // ## margin을 없애보기? => tingIndicator width/height를 포인트와 동일하게 조정함.
     
        
    };
    
    const setTingInteractive = (e)=>{
        
        function checkUserTingSpam(){
            const timeClicked = new Date();
            // 시간 체크
            if((timeClicked - G_tingTime) < 1500 ){ 
                return 
            }else{
                G_tingTime = timeClicked;
                playTing("G_userPoint");
                // (ting 2) 이벤트로 핸들러에 전달.
                SELECTION_EVENT_TARGET.dispatchEvent(new CustomEvent("ting",{
                    detail:"ting!"
                }));
            };

        };

        G_ting.addEventListener("click",checkUserTingSpam);

    };

    
    const setControlInteractive = (e)=>{
        G_YBtn.addEventListener("click",()=>{
            if(!G_currentPoint) {return};
            G_currentPoint.classList.remove("activated");
            
            SELECTION_EVENT_TARGET.dispatchEvent(new CustomEvent("actionDecided",{
            bubbles: false,
            cancelable: false,
            detail:{"target":G_currentPoint.id, "action":"Y"}

            }));
            G_currentPoint = null;
        });
        G_NBtn.addEventListener("click",()=>{
            if(!G_currentPoint) {return};
            G_currentPoint.classList.remove("activated");
            
            SELECTION_EVENT_TARGET.dispatchEvent(new CustomEvent("actionDecided",{
            bubbles: false,
            cancelable: false,
            detail:{"target":G_currentPoint.id, "action":"N"}

            }));
            G_currentPoint = null;
        });
        G_KBtn.addEventListener("click",()=>{
            if(!G_currentPoint) {return};
            G_currentPoint.classList.remove("activated");
            
            SELECTION_EVENT_TARGET.dispatchEvent(new CustomEvent("actionDecided",{
            bubbles: false,
            cancelable: false,
            detail:{"target":G_currentPoint.id, "action":"K"}

            }));
            G_KChecker = {"target":G_currentPoint.id};
            G_currentPoint = null;
            
        });


    };            

    const setPointsInteractive = ()=>{
        
            //마우스 오버 이벤트 핸들러
            G_points.forEach((point) => {
                               
                /** 각 포인트에, 클릭 시 툴팁에 해당 플레이어의 정보 렌더링하는 함수 연결  */
                // ## >pointContainer 클릭으로 바꿀까?                
                point.addEventListener("click",(e)=>{ 
                    // ## 여기서는 툴팁에 표시할 메시지가 중요해진다.
                    // ## 나와 매치가 아닌 플레이어/매치인 플레이억 -> 표시할 내용이 달라.
                    // ## 내 상태를 표시할 UI도 화면 상단에 갖춰둘 것.

                    let result = {"target":null,"G_currentPoint":null};

                    //G_currentPoint가 존재하지 않는 경우
                    if(!G_currentPoint){
                        // 새 포인트 클릭한 경우
                        G_currentPoint = point;
                        G_currentPoint.classList.add('activated');
                        // console.log("new point clicked: ",G_currentPoint);
                        result = {"target":e.target,"G_currentPoint":G_currentPoint.id};

                    }else{ // G_currentPoint가 존재하는 경우
                        if(G_currentPoint != point){
                            // 새로운 포인트 클릭
                            G_currentPoint.classList.remove('activated');
                            const previous = G_currentPoint.id;
                            G_currentPoint = point;
                            G_currentPoint.classList.add('activated');
                            // console.log("point selection changed:",previous," to ",G_currentPoint.id);
                            result = {"target":e.target,"G_currentPoint":G_currentPoint.id};
                        }else{
                            // 같은 포인트 다시 클릭
                            const previous = G_currentPoint.id;
                            G_currentPoint.classList.remove('activated');
                            G_currentPoint = null;  
                            // console.log("point selection removed:",previous," to ",G_currentPoint);
                        };

                    };
                    
                    
                    POINTS_EVENT_TARGET.dispatchEvent(new CustomEvent("pointClicked",{
                        detail:result
                    }));

  
                });

            });

        };
        

        /**
         * 컨트롤러에서 호출됨. target G_point의 decided classList를 바꿔주는 함수.
         * DECISION_DETAIL을 그대로 받아온다.
         * @param
         */
        const updateDecision = (decisionDetail)=>{

            // DECISION_DETAIL = {"target":G_currentPoint.id, "action":G_currentPoint.dataset.btnType };
            let targetPoint = POINTS_TABLE.get(decisionDetail.target);

            if(decisionDetail.action === "Y"){


            }else if(decisionDetail.action === "N"){


            }else if(decisionDetail.action === "K"){
                //# K를 누른 포인트에서는,K를 다시 누를 수 없도록 해야 한다.
                G_KChecker = {"target":null}; // : K를 누르면 어느 포인트에서 K를 눌렀는지만 표시해놓고, 
                

            }else if(decisionDetail.action === null){


            };
        };

        

    const setModalText = (emptyPointsArray)=>{

        if(emptyPointsArray.length>0){

            G_fixPanelTitle.textContent = "Sending Ultimatum";
            G_fixPanelContent.textContent = `There are empty Points: these points will automatically filled with "Y".`;
            G_fixPanel.style.display = "flex";

        }else{
            G_fixPanelTitle.textContent = "Sending Ultimatum";
            G_fixPanelContent.textContent = "You cannot change your response after fixing. Wanna Proceed? ";
            G_fixPanel.style.display = "flex";
        }

    };


    const setFixPanel = ()=>{

        G_proceedBtn.addEventListener("click",()=>{
            MODAL_EVENT_TARGET.dispatchEvent(new CustomEvent("sendUltimatum"));
            G_fixPanel.style.display = "none";

        });

        G_discardBtn.addEventListener("click",()=>{
            G_fixPanel.style.display = "none";

        });

    };

    const showWarning = (warningDetail)=>{
        // console.log(warningDetail); //detail:{"type":"doubleK","message":"You already used your kick Card!"}

        //warning table을 hashmap으로 만들어서 if문을 안 쓰게 해야 한다.
        if(warningDetail.type === "doubleK"){

            G_warningModalTitle.textContent = "Kick Card Violation";

            G_warningModalContent.textContent = "You already used your kick Card!";
        }
        
        G_warningModal.style.display = "block";

    };

    const setInteractives = ()=>{
        
        setPointsInteractive();
        setControlInteractive();
        setFixPanel();
        setTingInteractive();
    };

    const disableInteractives = ()=>{
        //그냥 위에 모달같은 창을 하나 덮어서 처리한다.
        G_screenBlocker.style.display = "block";
        G_container.inert = true;
    };

    /***{matchToRender: [{from,to, type},{from,to type}],reverseMap:{"userName":"G_point_N",...}} 형태의 매칭 데이터 받아서 매치 결과 렌더링  */
    const renderMatch = (matchData)=>{
        console.log("matchData: ",matchData);
        const matchToRender = matchData["matchToRender"];
        const reverseMap = matchData["reverseMap"];

        /**google ai mode가 작성한 좌표값으로 선 긋기 함수. */
        function drawLineInDiv(container, x1, y1, x2, y2, color = 'black', thickness = 2) {
            // 1. 두 점 사이의 거리(선 길이) 계산
            const length = Math.hypot(x2 - x1, y2 - y1);
            
            // 2. 두 점 사이의 각도(도 단위) 계산
            const angle = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);

            // 3. 선 요소 생성 및 스타일 적용
            const line = document.createElement('div');
            Object.assign(line.style, {
            position: 'absolute',
            left: `${x1}px`,
            top: `${y1}px`,
            width: `${length}px`,
            height: `${thickness}px`,
            backgroundColor: color,
            transformOrigin: '0 50%', // 선의 왼쪽 세로 중앙을 회전축으로 고정
            transform: `translateY(-50%) rotate(${angle}deg)`, // 두께만큼 위로 보정 후 회전
            pointerEvents: 'none' // 선이 마우스 클릭을 가로채지 않도록 설정
            });

            container.appendChild(line);
            // line.classList.add("matchLine");
            return line;
        };
        
        // 타입 검증은 gameConnection.js에서 했으니 일단 믿고 렌더링 진행한다.
        matchToRender.forEach((match)=>{
            // from_G_point_1_to_G_point_2
            if(match.type === "super"){
                console.log("from: ",reverseMap[match.from.prisonerName],", to: ",reverseMap[match.to.prisonerName]);
                const lineName = `from_${reverseMap[match.from.prisonerName]}_to_${reverseMap[match.to.prisonerName]}`;
                drawLineInDiv(G_container,matchCoords[`${lineName}`].from.left,matchCoords[`${lineName}`].from.top,matchCoords[`${lineName}`].to.left,matchCoords[`${lineName}`].to.top,"purple",3);

            }else{
                console.log("from: ",reverseMap[match.from.prisonerName],", to: ",reverseMap[match.to.prisonerName]);
                const lineName = `from_${reverseMap[match.from.prisonerName]}_to_${reverseMap[match.to.prisonerName]}`;
                drawLineInDiv(G_container,matchCoords[`${lineName}`].from.left,matchCoords[`${lineName}`].from.top,matchCoords[`${lineName}`].to.left,matchCoords[`${lineName}`].to.top,"crimson",3);

            };
            console.log("matchCoords: ",matchCoords);
            // ## 이제 대각선 그리면 된다. 
            // ## setHexagonCoords에서 matchCoords{"1_2":{"left":0,"top":0},"1_3"{"left":0,"top":0},...} 값을 저장함.대각선 그릴 방법 찾기.
            // ## 구글 ai모드 대화 기록에 피타고라스 정리와 역탄젠트로 좌표 받아서 선 그리는 drawLine 함수가 있다. 받아서 써 봤다.
            // ## super, buttonMatch, subButtonMatch별로 색깔이 달라야 한다. 일단, 생성된 div element에 class = "matchLine"넣고 classList로 super/buttonMatch/subButtonMatch 각각 넣은 후 css 관리한다.
            // ## entryPoint: 699번 줄의 line.classList.add("matchLine") 주석 해제하기. inspect 해서 제대로 들어갔는지 확인한다.
        });

    };

    const init = (eventTargets)=>{
        G_container = document.getElementById("G_container"); 
        G_fixBtn = document.getElementById("G_fix");

        // pC는 지우고, 이벤트 버블링으로 가 보자.
        G_pointContainers = document.querySelectorAll('.G_pointContainer');
        G_pointContainers.forEach((pointContainer)=>{
            if(POINT_CONTAINERS_TABLE.has(pointContainer.id)){
                POINT_CONTAINERS_TABLE.set(pointContainer.id,pointContainer);
            };
            
        });
        tingIndicators = document.querySelectorAll('.tingIndicator');
        

        G_points = document.querySelectorAll('.G_point');
        G_points.forEach((point)=>{
            if(POINTS_TABLE.has(point.id)){
                POINTS_TABLE.set(point.id,point);
            }
            
        });

        G_tooltip = document.getElementById('G_tooltip');
        G_opntName = document.getElementById('G_opntName');
        G_opntHP = document.getElementById('G_opntHP');
        G_opntNYKratio = document.getElementById('G_opntNYKratio');

        G_control = document.getElementById('G_control');
        G_selectionPanel = document.getElementById('G_selectionPanel');
        G_YBtn = document.getElementById('G_YBtn');
        G_NBtn = document.getElementById('G_NBtn');
        G_KBtn = document.getElementById('G_KBtn');
        G_ting = document.getElementById('G_ting');   
        G_tingTime = new Date();
        tingSound = new Audio("../Tools/ting.wav");
        
        G_KChecker = undefined;

        G_proceedBtn = document.getElementById('G_proceedBtn');
        G_discardBtn = document.getElementById('G_discardBtn');
        
        G_fixPanel = document.getElementById('G_fixPanel');
        G_fixPanelTitle = document.getElementById('G_fixPanelTitle');
        G_fixPanelContent = document.getElementById('G_fixPanelContent');

        G_warningModal = document.getElementById('G_warningModal');
        G_warningModalTitle = document.getElementById('G_warningModalTitle');
        G_warningModalContent = document.getElementById('G_warningModalContent');
        G_warningBtn = document.getElementById('G_warningBtn');
        
        G_screenBlocker = document.getElementById('G_screenBlocker');
        

        G_myHp = document.getElementById('G_myHp');
        gameToMainBtn = document.getElementById('gameToMainBtn');
        G_isDonut = false;

        POINTS_EVENT_TARGET = eventTargets.pointsEventTarget
        SELECTION_EVENT_TARGET = eventTargets.selectionEventTarget;
        MODAL_EVENT_TARGET = eventTargets.modalEventTarget;

        G_coords = {
            "G_point_1": { "x": POINTS_TABLE.get("G_point_1").getBoundingClientRect().left, "y": POINTS_TABLE.get("G_point_1").getBoundingClientRect().top },
            "G_point_2": { "x": POINTS_TABLE.get("G_point_2").getBoundingClientRect().left, "y": POINTS_TABLE.get("G_point_2").getBoundingClientRect().top  },
            "G_point_3": { "x": POINTS_TABLE.get("G_point_3").getBoundingClientRect().left, "y": POINTS_TABLE.get("G_point_3").getBoundingClientRect().top  },
            "G_point_4": { "x": POINTS_TABLE.get("G_point_4").getBoundingClientRect().left, "y": POINTS_TABLE.get("G_point_4").getBoundingClientRect().top  },
            "G_point_5": { "x": POINTS_TABLE.get("G_point_5").getBoundingClientRect().left, "y": POINTS_TABLE.get("G_point_5").getBoundingClientRect().top  },
            "G_userPoint": { "x": POINTS_TABLE.get("G_userPoint").getBoundingClientRect().left, "y": POINTS_TABLE.get("G_userPoint").getBoundingClientRect().top  }
        };

        G_currentPoint = null;

        G_pointData = {
            "G_point_1": { "name": "G_point_1 점 opntName", "YNKratio": "30%", "history":[] },
            "G_point_2": { "name": "G_point_2 점 opntName", "YNKratio": "30%", "history":[] },
            "G_point_3": { "name": "G_point_3 점 opntName", "YNKratio": "30%", "history":[] },
            "G_point_4": { "name": "G_point_4 점 opntName", "YNKratio": "30%", "history":[] },
            "G_point_5": { "name": "G_point_5 점 opntName", "YNKratio": "30%", "history":[] }
        };

        

        gameToMainBtn.addEventListener("click",()=>{
            PAGEROUTER.moveToPage("MAIN");
        });

        setInteractives();        

        G_donutSkin = document.getElementById('G_donutSkin');

        G_donutSkin.addEventListener("click",()=>{
            G_isDonut = !G_isDonut;
            // console.log(`isDonut : ${G_isDonut}`);
            if(G_isDonut){
                G_points.forEach((point)=>{
                    point.className = "";  
                    point.classList.add("donut");  
                });
                
            }else{
                G_points.forEach((point)=>{
                    point.className = ""; 
                    point.classList.remove("donut"); 
                    point.classList.add("G_point");  
                });

            }

        });

        G_warningBtn.addEventListener("click",()=>{
            G_warningModal.style.display = "none";
        });               
 
    };


    return{
        init,
        setHexagonCoords,
        updateCoords,
        renderGameRoom,
        setPointsInteractive,
        updateTooltipContent,
        updateDecision,
        setModalText,
        setFixPanel,
        setTingInteractive,
        playTing,
        disableInteractives,
        renderMatch,
        setInteractives,
        showWarning
    }
}


const GAME_RENDERER = renderGameMode();
export default GAME_RENDERER
