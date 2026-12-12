import assert from "node:assert/strict";
process.loadEnvFile(".env.local");
const base=process.env.TEST_BASE||"http://localhost:3000";
async function submit(data){
 const r=await fetch(base+"/api/projects",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
 return {status:r.status,data:await r.json()};
}
const empty=await submit({});
assert.equal(empty.status,400);
assert.ok(empty.data.missing_fields.includes("email"));
assert.ok(empty.data.missing_fields.includes("public_consent"));
const payload={creator_name:"E2E 테스트 제출자",email:"submission-check@example.invalid",github_url:"https://github.com/missol0702",title:"E2E 입력 검증용 제출",summary:"실제 이용자의 정보 없이 입력 및 비공개 저장 동작을 확인하는 테스트입니다.",category:"교육",tools:["Next.js"],repo_url:"https://github.com/missol0702/busan-automation-dock",demo_url:"https://www.youtube.com/watch?v=tlu5e0TxSzo",privacy_consent:true,public_consent:true};
assert.equal((await submit({...payload,privacy_consent:false})).status,400);
assert.equal((await submit({...payload,email:"invalid"})).status,400);
assert.equal((await submit({...payload,demo_url:"javascript:alert(1)"})).status,400);
for(const name of ["E2E 테스트 제출자 A","E2E 테스트 제출자 B"]){
 assert.equal((await submit({...payload,creator_name:name})).status,201);
}
const publicResponse=await fetch(base+"/api/projects");const data=await publicResponse.json();
assert.equal(data.source,"supabase");
assert.ok(!data.projects.some(p=>p.title===payload.title));
const privateResponse=await fetch(process.env.NEXT_PUBLIC_SUPABASE_URL+"/rest/v1/automation_submissions?select=email",{headers:{apikey:process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}});
assert.ok([401,403].includes(privateResponse.status));
console.log("PASS: missing-fields questionnaire, consent required, email validation, safe URL, two independent login-free submissions, pending records hidden, direct email read denied.");
