import { NextResponse, type NextRequest } from "next/server";
import { adminDb } from "@/lib/firebase-admin";
import { ADMIN_SESSION_COOKIE_NAME, ADMIN_SESSION_MAX_AGE_SECONDS, createAdminSessionToken, verifyAdminPassword } from "@/lib/admin-auth";
// Global login-attempt budget for a single-operator deployment, including serverless instances.
const WINDOW_MS=10*60*1000, LIMIT=10;
async function consumeAttempt(): Promise<boolean> {
  const db=adminDb(), ref=db.collection("platformConfig").doc("adminLoginLimit");
  return db.runTransaction(async tx=>{
    const snap=await tx.get(ref), data=snap.data(), now=Date.now();
    const oldStart=typeof data?.start==="number"?data.start:0;
    const inWindow=now>=oldStart && now-oldStart<WINDOW_MS;
    const count=inWindow && typeof data?.count==="number"?data.count:0;
    if(count>=LIMIT)return false;
    tx.set(ref,{start:inWindow?oldStart:now,count:count+1});return true;
  });
}
export async function POST(request:NextRequest){
  try {
    if(!await consumeAttempt())return NextResponse.json({ok:false,error:"Too many login attempts. Try again later."},{status:429,headers:{"Retry-After":"600"}});
    let body:unknown;try{body=await request.json();}catch{return NextResponse.json({ok:false,error:"Invalid request."},{status:400});}
    const password=body && typeof body==="object" && "password" in body ? body.password : null;
    if(typeof password!=="string" || !password || password.length>1024 || !verifyAdminPassword(password))return NextResponse.json({ok:false,error:"Incorrect password."},{status:401});
    const response=NextResponse.json({ok:true});
    response.cookies.set(ADMIN_SESSION_COOKIE_NAME,createAdminSessionToken(),{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:ADMIN_SESSION_MAX_AGE_SECONDS});
    return response;
  } catch(err){console.error("Admin login failed",err);return NextResponse.json({ok:false,error:"Admin login unavailable."},{status:503});}
}
