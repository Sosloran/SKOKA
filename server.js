// SKOKA · server.js — API demo + servidor estático (Render free tier)
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_FILE = path.join(__dirname, 'data', 'profiles.json');

const MIME = {
  '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8',
  '.js':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8',
  '.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp',
  '.svg':'image/svg+xml','.ico':'image/x-icon','.txt':'text/plain; charset=utf-8'
};

function send(res, code, body, type='application/json'){
  res.writeHead(code, {'Content-Type':type});
  res.end(typeof body==='string'?body:JSON.stringify(body));
}

function readData(){
  try { return JSON.parse(fs.readFileSync(DATA_FILE,'utf-8')); }
  catch(e){ return { profiles:[], stories:[], plans:[] }; }
}

// ---- API routes ----
function handleApi(req, res, url){
  const p = url.pathname;
  if (p === '/api/info') return send(res,200,{ ok:true, app:'skoka', version:'1.0.0' });
  if (p === '/api/profiles' && req.method==='GET'){
    const d = readData();
    let list = d.profiles.slice();
    const q = url.searchParams;
    if (q.get('available')) list = list.filter(x=>x.available);
    if (q.get('verified')) list = list.filter(x=>x.verified);
    if (q.get('plan')) list = list.filter(x=>x.plan.toLowerCase()===q.get('plan').toLowerCase());
    return send(res,200,{ count:list.length, profiles:list });
  }
  if (p === '/api/stories' && req.method==='GET'){
    return send(res,200,{ stories: readData().stories });
  }
  if (p === '/api/plans' && req.method==='GET'){
    return send(res,200,{ plans: readData().plans });
  }
  if (p === '/api/profile' && req.method==='GET'){
    const id = url.searchParams.get('id');
    const prof = readData().profiles.find(x=>x.id===id);
    return prof ? send(res,200,prof) : send(res,404,{ error:'not found' });
  }
  return send(res,404,{ error:'unknown endpoint' });
}

// ---- static ----
function serveStatic(req,res,url){
  let up = decodeURIComponent(url.pathname.split('?')[0]);
  if (up==='/') up='/index.html';
  const safe = path.normalize(up).replace(/^(\.\.[\/\\])+/,'');
  let fp = path.join(PUBLIC_DIR, safe);
  if (!fp.startsWith(PUBLIC_DIR)){ res.writeHead(403); return res.end('Forbidden'); }
  fs.stat(fp,(err,stat)=>{
    if(!err && stat.isFile()){ stream(fp); }
    else if(!err && stat.isDirectory()){ stream(path.join(fp,'index.html')); }
    else { stream(path.join(PUBLIC_DIR,'index.html')); } // SPA fallback
  });
  function stream(file){
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200,{'Content-Type':MIME[ext]||'application/octet-stream','Cache-Control':'public,max-age=3600'});
    fs.createReadStream(file).pipe(res);
  }
}

const server = http.createServer((req,res)=>{
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname.startsWith('/api/')) return handleApi(req,res,url);
  return serveStatic(req,res,url);
});

server.listen(PORT, ()=>console.log(`SKOKA listening on :${PORT}`));
