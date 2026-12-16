import {createServer} from 'node:http'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {extname,resolve,sep} from 'node:path'
import {gzipSync} from 'node:zlib'
import {chromium} from 'playwright'
process.chdir(import.meta.dirname)
mkdirSync('evidence',{recursive:true})
export const executablePath=process.env.QA_CHROME||chromium.executablePath()
export const write=(name,data)=>writeFileSync('evidence/'+name+'.json',JSON.stringify(data,null,2))
export async function serve(fn){
 const base=resolve('../web/dist')
 const server=createServer((req,res)=>{
 const path=resolve(base,'.'+(req.url==='/'?'/index.html':req.url.split('?')[0]))
 try{
 if(!path.startsWith(base+sep))throw Error()
 let body=readFileSync(path)
 const ext=extname(path)
 res.setHeader('Content-Type',({'.js':'application/javascript','.html':'text/html','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml'})[ext]||'application/octet-stream')
 if(ext!=='.webp'&&req.headers['accept-encoding']?.includes('gzip')){res.setHeader('Content-Encoding','gzip');body=gzipSync(body)}
 res.end(body)
 }catch{res.writeHead(404).end()}
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 try{await fn('http://127.0.0.1:'+server.address().port+'/')}finally{server.close();server.closeAllConnections()}
}
