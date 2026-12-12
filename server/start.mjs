import { createApplication } from './app.mjs'
import { listenAddress } from './config.mjs'
const {host,port}=listenAddress(process.env,process.argv.includes('--lan'))
const {app,close}=createApplication({staticFiles:true})
const server=app.listen(port,host,()=>{
  console.log('KantinKu · http://'+(host.includes(':')?'['+host+']':host)+':'+server.address().port)
})
const stop=()=>server.close(()=>{close();process.exit(0)})
process.once('SIGTERM',stop)
process.once('SIGINT',stop)
