import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compareInvoice,screenInvoice} from './web/src/review/screen.mjs'
const cases=JSON.parse(readFileSync(new URL('./review-fixtures.json',import.meta.url)))
assert.equal(cases.length,2000)
for(const [a,b,expected] of cases){
  assert.equal(compareInvoice(a,b),expected)
  assert.equal(compareInvoice(b,a),expected)
}
const base=Object.freeze({invoice:'VET-123456',pet:'Luna',shelter:'Hope House',category:'Care'})
const row=(invoice,props={})=>({...base,invoice,...props})
for(const [ref,expected] of [['ＶＥＴ / 123456','same-key'],['VET_123456','same-key'],['VET1234560','one-edit'],['VET12356','one-edit'],['VET123458','one-edit'],['VET123465','clear'],['VET123456AB','clear'],['---','incomplete']])assert.equal(compareInvoice(base,row(ref)),expected)
for(const field of ['pet','shelter','category'])assert.equal(compareInvoice(base,row('VET123457',{[field]:'Other'})),'clear')
assert.equal(compareInvoice(row('A11'),row('A12')),'clear')
assert.equal(compareInvoice(base,row('vet.123456',{shelter:'Another'})),'same-key')
assert.throws(()=>screenInvoice(row('  / - '),[]))
assert.throws(()=>screenInvoice(base,null))
const history=Object.freeze([row('VET123457'),row('Vet.123456'),row('ZZZ999888'),row('')])
assert.deepEqual(screenInvoice(base,history),[{index:1,reason:'same-key'},{index:0,reason:'one-edit'},{index:3,reason:'incomplete'}])
assert.deepEqual(screenInvoice(base,[]),[])
console.log('PASS 2,000 Python/JS pairs in both directions, formatting, context, missing references and review ordering')
