const HUB_API_URL="https://br-wild-sun-bmuy3nn2-hubapi.compute.c-18.us-east-1.aws.neon.tech";
const HUB_SESSION_KEY="southstar_hub_session";
const PRODUCT_CODE="DICTIONARY";
let checking=false;
let locked=false;

const gateStyles=`
.hub-membership-gate{position:relative;display:grid;min-height:100svh;place-items:center;padding:28px 20px;background:radial-gradient(ellipse at 75% 15%,rgba(227,163,189,.09),transparent 36%),#11100f;color:#f0e9e5;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.hub-membership-card{width:min(100%,560px);padding:clamp(24px,5vw,44px);border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.025);box-shadow:0 28px 90px rgba(0,0,0,.25)}
.hub-membership-kicker{color:#bba6ad;font:9px ui-monospace,monospace;letter-spacing:.16em}
.hub-membership-card h1{margin:22px 0 12px;font-family:Georgia,serif;font-size:clamp(34px,6vw,53px);font-weight:400;letter-spacing:-.045em;line-height:1.08}
.hub-membership-card p{max-width:430px;color:#b9b1ad;font-size:13px;line-height:1.8}
.hub-membership-status{display:flex;align-items:center;gap:9px;margin:21px 0;padding-top:16px;border-top:1px solid rgba(255,255,255,.09);color:#9c918d;font:9px ui-monospace,monospace;letter-spacing:.06em}
.hub-membership-status::before{width:6px;height:6px;border-radius:50%;background:#d6b28a;content:""}
.hub-membership-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:25px}
.hub-membership-actions a,.hub-membership-actions button{display:inline-flex;min-height:44px;align-items:center;justify-content:center;padding:0 16px;border:1px solid #ded7d4;background:#e8e0dd;color:#151313;font:700 10px system-ui;cursor:pointer;text-decoration:none}
.hub-membership-actions .secondary{border-color:rgba(255,255,255,.2);background:transparent;color:#e7dfdc}
`;
function ensureStyles(){
 if(document.getElementById("hub-membership-gate-styles"))return;
 const style=document.createElement("style");
 style.id="hub-membership-gate-styles";
 style.textContent=gateStyles;
 document.head.append(style);
}
function renderGate(root,title,description,status,showRenew=true){
 locked=true;
 ensureStyles();
 root.replaceChildren();
 const screen=document.createElement("section");screen.className="hub-membership-gate";
 const card=document.createElement("div");card.className="hub-membership-card";
 const kicker=document.createElement("span");kicker.className="hub-membership-kicker";kicker.textContent="SOUTHSTAR HUB / MEMBERSHIP CONTROL";
 const heading=document.createElement("h1");heading.textContent=title;
 const copy=document.createElement("p");copy.textContent=description;
 const state=document.createElement("div");state.className="hub-membership-status";state.textContent=status;
 const actions=document.createElement("div");actions.className="hub-membership-actions";
 if(showRenew){
  const renew=document.createElement("a");renew.href="/renewal/";renew.textContent="Renew membership →";actions.append(renew);
 }
 const retry=document.createElement("button");retry.type="button";retry.className="secondary";retry.textContent="Check access again";
 retry.addEventListener("click",()=>window.location.reload());
 actions.append(retry);
 const signIn=document.createElement("a");signIn.href="/account/";signIn.className="secondary";signIn.textContent="Sign in to another account";
 actions.append(signIn);
 card.append(kicker,heading,copy,state,actions);screen.append(card);root.append(screen);
 document.documentElement.classList.remove("is-booting");
 document.getElementById("boot-layer")?.remove();
 window.__LEXORA_BOOT_FAILED=true;
 window.__LEXORA_BOOT_COMPLETED=true;
}
async function readProfile(token){
 const response=await fetch(HUB_API_URL+"/auth/me",{
  method:"GET",
  headers:{Authorization:"Bearer "+token},
  mode:"cors",cache:"no-store",credentials:"omit"
 });
 let data={};try{data=await response.json();}catch{}
 if(!response.ok){
  const error=new Error(data.message||"Membership verification failed.");
  error.status=response.status;
  throw error;
 }
 return data;
}
export async function requireDictionaryMembership(root){
 const token=sessionStorage.getItem(HUB_SESSION_KEY);
 if(!token){
  window.location.replace("/account/");
  return false;
 }
 const lock=(title,description,status,showRenew=true)=>renderGate(root,title,description,status,showRenew);
 try{
  const profile=await readProfile(token);
  const allowed=profile.access?.status==="active"&&Array.isArray(profile.systems)&&profile.systems.some(system=>system.code===PRODUCT_CODE);
  if(!allowed){
   lock("Your Dictionary is ready when your membership is.", "Your monthly SOUTHSTAR membership has ended or is awaiting payment. Renew it to reopen DICTIONARY and MONETA. Your saved local library is left untouched.","MEMBERSHIP RENEWAL REQUIRED");
   return false;
  }
 }catch(error){
  if(error.status===401){
   sessionStorage.removeItem(HUB_SESSION_KEY);
   window.location.replace("/account/");
   return false;
  }
  lock("We could not verify your membership.", "The HUB could not reach its account service. Your library has not been changed. Check your connection and try again.","ACCESS CHECK UNAVAILABLE",false);
  return false;
 }

 let busy=false;
 const verifyAgain=async()=>{
  if(busy||locked)return;
  if(document.visibilityState==="hidden")return;
  busy=true;
  try{
   const fresh=await readProfile(token);
   const allowed=fresh.access?.status==="active"&&Array.isArray(fresh.systems)&&fresh.systems.some(system=>system.code===PRODUCT_CODE);
   if(!allowed)lock("Your Dictionary is paused.", "Your monthly membership period has ended. Complete the next payment to unlock your SOUTHSTAR products again.","MEMBERSHIP RENEWAL REQUIRED");
  }catch(error){
   if(error.status===401){
    sessionStorage.removeItem(HUB_SESSION_KEY);
    window.location.replace("/account/");
   }else{
    lock("Membership verification is unavailable.", "The HUB could not confirm that your membership is active. The Dictionary is locked until access can be verified.","ACCESS CHECK UNAVAILABLE",false);
   }
  }finally{busy=false;}
 };
 window.setInterval(verifyAgain,60000);
 window.addEventListener("focus",verifyAgain);
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")verifyAgain();});
 return true;
}
