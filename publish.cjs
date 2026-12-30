// Run only after reviewing the PDF extraction. Keep private/ off the server.
const fs=require('node:fs'),crypto=require('node:crypto')
const path='private/release.pem'
if(!fs.existsSync(path)&&process.argv.includes('--init')){
 fs.mkdirSync('private',{recursive:true})
 const {privateKey}=crypto.generateKeyPairSync('ec',{namedCurve:'prime256v1'})
 fs.writeFileSync(path,privateKey.export({type:'pkcs8',format:'pem'}),{flag:'wx',mode:0o600})
}
const key=crypto.createPrivateKey(fs.readFileSync(path))
const pub=crypto.createPublicKey(key).export({format:'jwk'})
const records=require('./docs/alerts.json')
const payload=JSON.stringify({revision:Date.now(),records})
const signature=crypto.sign('sha256',Buffer.from(payload),{key,dsaEncoding:'ieee-p1363'}).toString('base64')
fs.writeFileSync('docs/release-key.js','const publisherKey='+JSON.stringify(pub)+'\n')
fs.writeFileSync('docs/release.json',JSON.stringify({payload,signature}))
