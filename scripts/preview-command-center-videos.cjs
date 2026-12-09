// Loopback-only preview of the shipped HTML. Synthetic state; no credentials or production writes.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
function fixtureState() {
  return {
    activeProject:'isteri',isteriView:'videos',radasView:'dashboard',dexsatoView:'dashboard',weekStart:'2026-12-07',
    projects:Object.fromEntries(['radas','biscotto','dexsato','isteri','produk','weight'].map(key=>[key,{focus:'',target:'',tasks:[],goals:[],currentWeight:90}])),
    radasProducts:[],productStatuses:{},radasNote:'Local sample only.',radasContentNotes:[],dexsatoContentNotes:[],isteriContentNotes:[],
    radasWanSufiSeedVersion:1,isteriContentSeedVersion:1,dexsatoContentSeedVersion:1,
    produkCategories:[{id:'sample',name:'Sample',items:[]}],activeProdukCategory:'sample',
    isteriVideos:[
      {id:'sample-1',title:'Sample: Portrait YouTube layout',url:'https://www.youtube.com/shorts/K6E5Q8fVCp4',postedTo:{facebook:true}},
      {id:'sample-2',title:'Sample: Landscape YouTube layout',url:'https://www.youtube.com/watch?v=aqz-KE-bpKQ'},
      {id:'sample-3',title:'Sample: Facebook Reel fallback',url:'https://www.facebook.com/reel/4762230610729861',postedTo:{instagram:true,youtube:true}},
      {id:'sample-4',title:'Sample: Direct MP4 fallback',url:'https://example.invalid/sample.mp4'},
      {id:'sample-5',title:'Sample: Very long title to verify readable wrapping in narrow cards without hiding any of the saved title',url:'https://example.invalid/video-page'},
      {id:'sample-6',title:'Sample: Another landscape video',url:'https://example.invalid/sample.webm'}
    ]
  };
}
function createPreview() {
  const html = fs.readFileSync(path.join(__dirname,'../src/lib/command-center/center.html'),'utf8');
  let record = {state:fixtureState(),version:1,mutation_id:randomUUID()}, writes = 0;
  const server = http.createServer(async (req,res) => {
    const reply = (status,body,type='application/json') => {res.writeHead(status,{'content-type':type,'cache-control':'no-store'});res.end(type==='application/json'?JSON.stringify(body):body);};
    try {
      if(req.url==='/command-center' && req.method==='GET')return reply(200,html,'text/html; charset=utf-8');
      if(req.url!=='/api/command-center')return reply(404,{error:'fixture_only'});
      if(req.method==='GET')return reply(200,{record});
      if(req.method!=='PUT')return reply(405,{error:'method'});
      if(req.headers.origin!==`http://127.0.0.1:${server.address().port}`)return reply(403,{error:'origin'});
      let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>2*1024*1024)return reply(413,{error:'too_large'});}
      const input=JSON.parse(raw);
      if(input.version+1===record.version && input.mutationId===record.mutation_id)return reply(200,{version:record.version,mutation_id:record.mutation_id});
      if(input.version!==record.version)return reply(409,{error:'conflict'});
      if(!input.state?.projects?.radas||typeof input.mutationId!=='string')return reply(400,{error:'invalid'});
      record={state:input.state,version:record.version+1,mutation_id:input.mutationId};writes++;
      reply(200,{version:record.version,mutation_id:record.mutation_id});
    } catch {reply(400,{error:'fixture_request'});}
  });
  return {server,getRecord:()=>structuredClone(record),getWrites:()=>writes};
}
module.exports={createPreview,fixtureState};
if(require.main===module){
  const {server}=createPreview();
  server.listen(0,'127.0.0.1',async()=>{
    const url=`http://127.0.0.1:${server.address().port}/command-center`;
    if(process.argv.includes('--check')){
      try {
        const page=await fetch(url),api=await fetch(url.replace('/command-center','/api/command-center'));
        if(page.status!==200||!(await page.text()).includes('isteri-video-poster')||!(await api.json()).record.state.isteriVideos.length)throw Error('fixture');
        console.log('PASS actual shipped Command Center HTML and synthetic-state preview; no production connection');
      } catch(e){console.error(e);process.exitCode=1;}finally{server.close();}
    }else{
      console.log('PREVIEW_URL='+url);
      console.log('SAMPLE DATA ONLY. All edits stay in this temporary local preview. Stop with Ctrl+C.');
      console.log('YouTube thumbnails may load automatically. External players load only after Preview/Play; sample links may be unavailable.');
      for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close(()=>process.exit()));
    }
  });
}
