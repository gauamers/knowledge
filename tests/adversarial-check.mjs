import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const js = await readFile(new URL('../assets/scripts/knowledge-studio.js', import.meta.url), 'utf8');
const helperStart = js.indexOf('function safeIdentifier(');
const normaliserEnd = js.indexOf('\nfunction readLibrary()', helperStart);
assert.ok(helperStart >= 0 && normaliserEnd > helperStart, 'normalisation helpers must remain extractable');
const source = js.slice(helperStart, normaliserEnd);
let generated = 0;
const build = new Function('uid','FORMAT_PRESETS','BOOK_TEMPLATES', source + ';return {safeIdentifier,safeText,normaliseProject};');
const api = build(() => 'generated_' + (++generated), {a4p:true,a4l:true,a5p:true,letter:true,square:true,wide:true}, {encyclopedia:true,dictionary:true,handbook:true,fieldguide:true,monograph:true});

const hostile = api.normaliseProject({
  title: {toString(){throw new Error('hostile coercion')}}, format:'__proto__', template:'constructor', model:'unexpected',
  chapters:[null,[],{id:'<img src=x onerror=alert(1)>',name:'<svg onload=alert(1)>',groups:[
    null,[],{id:'same-id-123',name:'Group',entries:[
      {id:'same-id-123',title:'Entry',blocks:[null,[],{id:'same-id-123',label:'<script>',content:'safe'}]},
      {id:'bad id with spaces',title:42,blocks:'not-an-array'}
    ]}
  ]}]
});
assert.equal(hostile.title,'Untitled book');
assert.equal(hostile.format,'a4p');
assert.equal(hostile.template,'encyclopedia');
assert.equal(hostile.model,'compendium');
assert.equal(hostile.chapters.length,3,'malformed chapter rows are repaired instead of crashing');
const ids=[];
for(const chapter of hostile.chapters){ids.push(chapter.id);for(const group of chapter.groups){ids.push(group.id);for(const entry of group.entries){ids.push(entry.id);for(const block of entry.blocks)ids.push(block.id)}}}
assert.equal(new Set(ids).size,ids.length,'identifiers must be unique across the complete hierarchy');
assert.ok(ids.every(id=>/^[A-Za-z0-9_-]{6,80}$/.test(id)),'identifiers must be safe in HTML attributes');
assert.equal(hostile.chapters[0].groups.length,0,'null and array group records must be harmless');
assert.equal(hostile.chapters[2].groups[2].entries[1].title,'42','primitive text is converted safely');
assert.equal(hostile.chapters[2].groups[2].entries[1].blocks.length,0,'malformed block collections become empty arrays');

for(let i=0;i<250;i++){
  const content='x'.repeat(i*500);
  const p=api.normaliseProject({chapters:[{id:'duplicate',groups:[{id:'duplicate',entries:[{id:'duplicate',blocks:[{id:'duplicate',content}]}]}]}]});
  const e=p.chapters[0].groups[0].entries[0],all=[p.chapters[0].id,p.chapters[0].groups[0].id,e.id,e.blocks[0].id];
  assert.equal(new Set(all).size,4,'duplicate imported IDs are regenerated');
  assert.ok(e.blocks[0].content.length<=100000,'individual block size is bounded');
}
const oversized=api.normaliseProject({title:'T'.repeat(500000),subtitle:'S'.repeat(500000),chapters:Array.from({length:200},(_,i)=>({name:'C'+i,description:'D'.repeat(50000),groups:[]}))});
const textSize=JSON.stringify(oversized).length;
assert.ok(textSize<=21*1024*1024,'normalised text must remain within the global safety budget plus JSON overhead');
for(const invalid of [null,undefined,42,'text',[],true]){const p=api.normaliseProject(invalid);assert.ok(Array.isArray(p.chapters),'every malformed root value must produce a usable project');}
const csvStart = js.indexOf('function csvCell(v){');
const csvEnd = js.indexOf('\nfunction downloadText', csvStart);
assert.ok(csvStart >= 0 && csvEnd > csvStart, 'CSV escaping helper must remain isolated and testable');
const csvCell = new Function(js.slice(csvStart,csvEnd) + ';return csvCell;')();
for (const dangerous of ['=1+1','+SUM(A1:A2)','-2+3','@SUM(A1:A2)','   =HYPERLINK("https://example.invalid","click")']) {
  assert.ok(csvCell(dangerous).startsWith('"\''), 'CSV formula prefixes must be neutralised');
}
assert.equal(csvCell('ordinary text'), '"ordinary text"');
console.log('Knowledge adversarial data checks passed: 250 generated cases, malformed payload probes and CSV formula-injection tests.');
