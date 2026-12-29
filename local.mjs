// Development: run a local signaling server as well as the game.
import {PeerServer} from 'peer'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
PeerServer({port:9000,path:'/room'})
createServer((req,res)=>{
 if(req.url!=='/'&&req.url!=='/index.html'){res.writeHead(404).end();return}
 res.setHeader('Content-Type','text/html; charset=utf-8')
 res.end(readFileSync('public/index.html','utf8').replace('name="signal" content="cloud"','name="signal" content="local"'))
}).listen(8080,()=>console.log('http://localhost:8080'))
