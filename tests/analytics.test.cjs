const test = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const source = fs.readFileSync('analytics.js', 'utf8')
function mount(id, stored) {
  const yes = {dataset:{choice:'yes'}}, no = {dataset:{choice:'no'}}
  const panel = {querySelectorAll:()=>[yes,no]}
  const quote = {inert:true}
  let click, shown, loads = 0, reloads = 0
  const window = {addEventListener(){}}
  const document = {
    currentScript:{dataset:{ga4:id}}, cookie:'rcu_ga=abc',
    querySelector:s=>({'#consent':panel,'#cotizacion':quote}[s]||{}),
    addEventListener:(_,fn)=>click=fn,
    createElement:()=>({}),head:{append:()=>loads++}
  }
  vm.runInNewContext(source, {window, document, location:{reload:()=>reloads++},
    localStorage:{getItem:()=>stored,setItem(){}},
    MutationObserver:class {constructor(fn){shown=fn} observe(){}}})
  return {yes,no,quote,panel,window,document,counts:()=>[loads,reloads],show:()=>shown(),
    click:(protocol,cls='',area='footer')=>{
      const a={protocol,matches:s=>s===cls,closest:s=>s===area}
      click({target:{closest:s=>s==='a'?a:null}})
    }}
}
test('sin ID, sin permiso o con rechazo no carga Analytics',()=>{
  for(const id of ['', 'x'])assert.deepEqual(mount(id,'yes').counts(),[0,0])
  const x=mount('G-123')
  assert.equal(x.panel.hidden,false)
  x.no.onclick()
  assert.deepEqual(x.counts(),[0,0])
  assert.equal(mount('G-123','no').panel.hidden,true)
})
test('un solo script, eventos por canal y retiro del consentimiento',()=>{
  const x=mount('G-123')
  x.yes.onclick()
  x.yes.onclick()
  x.click('https:','.whatsapp','#cotizacion')
  x.click('tel:'); x.click('mailto:'); x.click('https:','.instagram')
  x.click('https:','','#ubicacion')
  x.quote.inert=false; x.show()
  const events=()=>Array.from(x.window.dataLayer).filter(e=>e[0]==='event')
  assert.deepEqual(events().map(e=>e[1]),['contact_click','contact_click','contact_click','instagram_click','directions_click','quote_view'])
  assert.deepEqual(events().slice(0,3).map(e=>e[2].channel),['whatsapp','phone','email'])
  assert.equal(events()[0][2].placement,'quote')
  x.no.onclick(); x.click('tel:')
  assert.equal(events().length,6)
  assert.deepEqual(x.counts(),[1,1])
  assert.match(x.document.cookie,/Max-Age=0/)
})
