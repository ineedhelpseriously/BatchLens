const assert=require('node:assert/strict')
const vm=require('node:vm')
const e=vm.runInNewContext(require('node:fs').readFileSync('docs/expiry.js','utf8')+';({expiryInfo,readLabel,dateMatch})')
for(const [input,expected] of [['02/2024','Expires today'],['28/02/2024','Expired'],['02/2025','Expiry date ahead'],['29/02/2023','Invalid expiry'],['13/2025','Invalid expiry'],['','Expiry not read']]){
 assert.equal(e.expiryInfo(input,new Date(2024,1,29,23,59)).label,expected)
}
assert.equal(e.expiryInfo('02/2024',new Date(2024,2,1)).label,'Expired')
assert.equal(e.readLabel('MFG DATE: 04/2024').expiry,'')
assert.equal(e.readLabel('MFG DATE: 04/2024 EXP. DATE: 03/2026').expiry,'03/2026')
assert.equal(e.readLabel('EXP MAR 26').expiry,'03/2026')
assert.equal(e.readLabel('EXP 2027-05-04').expiry,'04/05/2027')
assert.ok(e.dateMatch('MAR 26','03/2026'))
console.log('Expiry and OCR parsing checks passed')
