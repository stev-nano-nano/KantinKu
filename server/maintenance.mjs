import { openDatabase, defaultFile, backupDatabase, resetDatabase, restoreDatabase, seed, transaction, safetyCopy } from './database.mjs'
const [command, ...args] = process.argv.slice(2)
const file = process.env.KANTINKU_DB || defaultFile
const db = openDatabase(file, {initialize: command === 'init'})
try {
  if (command === 'backup') console.log(await backupDatabase(db,args[0] || safetyCopy(file)))
  else if (command === 'restore' && args[0] && args.includes('--confirm')) await restoreDatabase(db,file,args[0])
  else if (command === 'reset' && args.includes('--confirm')) await resetDatabase(db,file)
  else if (command === 'seed') transaction(db,()=>seed(db))
  else if (command !== 'init') throw new Error('Gunakan init, seed, backup [file], restore <file> --confirm, atau reset --confirm.')
  console.log('Database siap · '+file)
} finally { db.close() }
