const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
test('service worker serializes writes, isolates pages, persists rename/delete and enforces limit', async () => {
  const data = {}; let listener;
  const chrome = {
    runtime:{onMessage:{addListener(fn){listener=fn;}}},
    storage:{local:{
      async get(key){await new Promise(resolve=>setTimeout(resolve,1));return {[key]:data[key] ? structuredClone(data[key]):undefined};},
      async set(value){Object.assign(data,structuredClone(value));},
      async remove(key){delete data[key];}
    }},
    commands:{onCommand:{addListener(){}}}
  };
  vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../background.js'),'utf8'),{chrome,URL,console});
  const send = (operation,extra={},url='https://example.com/chat/one') => new Promise(resolve => {
    assert.equal(listener({type:'checkpoint-store',url,operation,...extra},{tab:{id:1},url},resolve),true);
  });
  const [one,two] = await Promise.all([send('add',{mark:{id:'one',quote:'first',label:'First'}}),send('add',{mark:{id:'two',quote:'second',label:'Second'}})]);
  assert.equal(two.marks.length,2);
  assert.equal((await send('list',{},'https://example.com/chat/two')).marks.length,0);
  assert.equal((await send('rename',{id:'one',label:'Renamed'})).marks[0].label,'Renamed');
  assert.equal((await send('delete',{id:'one'})).marks.length,1);
  assert.ok((await send('add',{mark:{id:'bad',quote:'x'.repeat(501)}})).error);
  for(let i=0;i<99;i++) assert.ok((await send('add',{mark:{id:'n'+i,quote:'text'}})).marks);
  assert.ok((await send('add',{mark:{id:'over',quote:'limit'}})).error);
  assert.equal((await send('list')).marks.length,100);
  await Promise.all((await send('list')).marks.map(mark=>send('delete',{id:mark.id})));
  assert.equal(data['page:https://example.com/chat/one'],undefined);
  const rejection = await new Promise(resolve => listener({type:'checkpoint-store',url:'https://other.com',operation:'list'},{tab:{id:1},url:'https://example.com'},resolve));
  assert.ok(rejection.error);
});
