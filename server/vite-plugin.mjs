import { createApplication } from './app.mjs'
export function localApi() {
  function configure(server) {
    const service=createApplication({production:false})
    server.middlewares.use(service.app)
    server.httpServer?.once('close',service.close)
  }
  return {name:'kantinku-local-api',configureServer:configure,configurePreviewServer:configure}
}
