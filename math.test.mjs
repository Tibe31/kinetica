import assert from 'node:assert/strict'
import {joint,stereo,trajectory,decode,timing,train,transfer,replay} from './examples.js'
import {recording} from './signal-demo.js'
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6)
near(joint(-60,-.17453,2.426),-.17453)
near(stereo(260,240,500,.06).depth,1.5)
assert.throws(()=>stereo(1,1,500,.06))
near(trajectory(.4,0,0,4).x,1.6)
near(trajectory(.4,0,.5,Math.PI).y,.8)
assert.equal(decode({motor_state:{25:{q:.2}}},22).slot,25)
assert.throws(()=>decode({motor_state:{}},12))
assert.deepEqual(timing(7,50,20,5),{sample:20,send:26,arrival:46})
near(train(100,.2,.1).theta,1/1.2)
near(transfer(-1.3,750,300,450).error,-1.3/Math.E)
assert.equal(replay([{ms:900,q:0},{ms:1900,q:.5}],1600,200).valid,false)
for(let i=0;i<26;i++){
 const demo=recording(i,0,1,900,Array(26).fill(0))
 near(demo.at(1600,200).q,.45)
 near(demo.at(1600,200).actual,.8)
 assert.equal(demo.at(1600,200).valid,false)
}
console.log('Calcoli e casi limite verificati')
