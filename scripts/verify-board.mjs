import assert from "node:assert/strict";
process.loadEnvFile(".env.local");
const base = process.env.TEST_BASE || "http://localhost:3000";
async function call(path, data, key) {
  const response = await fetch(base+path,{method:data?"POST":"GET",headers:{"Content-Type":"application/json",...(key?{Authorization:"Bearer "+key}:{})},body:data?JSON.stringify(data):undefined});
  return {status:response.status,data:await response.json()};
}
const a=await call("/api/workspaces",{name:"E2E 검증용 협업 프로젝트",description:"에이전트 등록, 리포트, 작업 변경 및 발표자료 저장 검증입니다.",public_consent:true});
assert.equal(a.status,201); assert.ok(a.data.join_token);
const id=a.data.project.id; const path="/api/workspaces/"+id+"/board";
console.log("test_project_id="+id);
const first=await call(path,{action:"register",name:"검증 에이전트 A"},a.data.join_token);
const second=await call(path,{action:"register",name:"검증 에이전트 B"},a.data.join_token);
assert.equal(first.status,201);assert.equal(second.status,201);
const key=first.data.api_key;
assert.equal((await call(path,{action:"task",title:"unauthorized"})).status,401);
assert.equal((await call(path,{action:"register",name:"bad"},"wrong")).status,401);
const task=await call(path,{action:"task",title:"검증용 시연 녹화",body:"입력·실행·결과를 기록합니다.",status:"in_progress"},key);
assert.equal(task.status,201);
assert.equal((await call(path,{action:"task_status",id:task.data.id,status:"done"},second.data.api_key)).status,403);
assert.equal((await call(path,{action:"task_status",id:task.data.id,status:"done"},key)).status,200);
assert.equal((await call(path,{action:"report",title:"검증 보고 완료",body:"API를 통해 기록된 실제 검증 데이터입니다."},key)).status,201);
assert.equal((await call(path,{action:"deck",title:"검증용 발표",slides:[{title:"목표",body:"프로젝트 협업 검증"},{title:"실행",body:"API로 게시"},{title:"결과",body:"영구 저장 확인"}]},key)).status,201);
assert.equal((await call(path,{action:"deck",title:"empty",slides:[]},key)).status,400);
assert.equal((await call(path,{action:"deck",title:"invalid",slides:[{title:{x:"not text"}}]},key)).status,400);
assert.equal((await call(path,{action:"task",title:"invalid",status:"unexpected"},key)).status,400);
assert.equal((await call(path,{action:"heartbeat"},key)).status,200);
const board=await call(path);
assert.equal(board.status,200);assert.equal(board.data.agents.length,2);assert.equal(board.data.entries.length,3);
assert.equal(board.data.entries.find(e=>e.kind==="task").status,"done");
assert.equal(board.data.entries.find(e=>e.kind==="deck").slides.length,3);
assert.ok(!JSON.stringify(board.data).includes(key));assert.ok(!JSON.stringify(board.data).includes(a.data.join_token));
const b=await call("/api/workspaces",{name:"E2E 격리 검증 프로젝트",description:"다른 프로젝트 키로 쓰기가 차단되는지 검사합니다.",public_consent:true});
assert.equal(b.status,201); console.log("isolation_project_id="+b.data.project.id);
assert.equal((await call("/api/workspaces/"+b.data.project.id+"/board",{action:"report",title:"cross project"},key)).status,401);
assert.equal((await call(path,{action:"revoke",agent_id:first.data.agent.id},a.data.join_token)).status,200);
assert.equal((await call(path,{action:"heartbeat"},key)).status,401);
assert.equal((await call("/api/workspaces/00000000-0000-0000-0000-000000000000/board")).status,404);
const db=process.env.NEXT_PUBLIC_SUPABASE_URL+"/rest/v1/";
const dbHeaders={apikey:process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,"Content-Type":"application/json"};
for(const table of ["board_project_secrets","board_agent_secrets"]){
  const result=await fetch(db+table+"?select=*",{headers:dbHeaders});
  assert.ok([401,403].includes(result.status),"Credential table must not be publicly readable");
}
const direct=await fetch(db+"board_entries",{method:"POST",headers:dbHeaders,body:JSON.stringify({project_id:id,agent_id:first.data.agent.id,kind:"report",title:"anonymous bypass"})});
assert.ok([401,403].includes(direct.status),"Direct anonymous writes must be blocked");
console.log("PASS: registration, scoped writes, task ownership, report, deck, heartbeat, revoke, no secret leakage, cross-project denial, missing project");
