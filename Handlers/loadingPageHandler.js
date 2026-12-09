import PAGEROUTER from "../Tools/pageRouter.js";
import OPERATION_EVENT_TARGETS from "../Tools/operationEventTargets.js";

// # 지금 당장은 이벤트 타겟으로 서버 통신을 mock 한다.
const LOADING_EVENT_TARGET = OPERATION_EVENT_TARGETS.loadingEventTarget;

// 1.
// ## 1-1. "상점 정보"와 "메인 페이지 정보" 받아오기 
// ## 연결이 안 될 경우'오프라인으로 플레이하기' 버튼도 있어야 할걸.

// 2. 

const LOADINGPAGE = ()=> {
    
    const listenInitiation = (prisonerData)=>{

        // console.log("prisonerData: ",prisonerData);

        LOADING_EVENT_TARGET.addEventListener("initiation",(e)=>{
            // console.log("initiation event listened at loadingController",e.detail,"isOK",e.detail.isOK);

            if(e.detail.isOK){
                LOADING_EVENT_TARGET.dispatchEvent(new CustomEvent("prisonerDataRequest",{
                    "isTrusted":true,
                    "bubbles":false,
                    "detail":{
                        "prisonerID":prisonerData.prisonerID,
                        "prisonerName":prisonerData.prisonerName,   
                        "deviceInfo":prisonerData.deviceInfo 
                    }
                }));
            };
        });

    };

    /**
     * (로딩 3)
     * loadingConnection에서 loadingData 받아와 main.js에 전달.
    */
    const listenMainPageRenderData = ()=>{
        LOADING_EVENT_TARGET.addEventListener("renderShopAndMainPage",(e)=>{
            const loadingData = e.detail;
            // console.log("loadingHandler got mainPageRenderInfo: ", loadingData);

            //1) 렌더링
            
            LOADING_EVENT_TARGET.dispatchEvent(new CustomEvent("loadingFinished",{
                "isTrusted":true,
                "bubbles":false,
                "detail":loadingData
            }));
        });
 
    };


    const init = (prisonerStorageData)=>{
        listenInitiation(prisonerStorageData);
        listenMainPageRenderData();       

        const loadingToMainBtn = document.getElementById("loadingToMainBtn");
        loadingToMainBtn.addEventListener("click",()=>{
            PAGEROUTER.moveToPage("MAIN");
        });


        
        

    };

    return{
        init
    }

};

export default LOADINGPAGE