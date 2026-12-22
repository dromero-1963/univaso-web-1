const test = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const source = fs.readFileSync('analytics.js', 'utf8')
function mount(id, stored) {
  const yes = {dataset:{choice:'yes'}}, no = {dataset:{choice:'no'}}
  const panel = {open:false,showModal(){this.open=true},close(){this.open=false},querySelectorAll:()=>[yes,no]}
  const urls=[]
  const quote = {inert:true}
  let click, shown, loads = 0, reloads = 0
  const window = {addEventListener(){}}
  const document = {
    currentScript:{dataset:{ga4:id,gtm:'GTM-TB3VQQSF'}}, cookie:'rcu_ga=abc',
    querySelector:s=>({'#consent':panel,'#cotizacion':quote}[s]||{}),
    addEventListener:(_,fn)=>click=fn,
    createElement:()=>({}),head:{append:s=>{loads++; urls.push(s.src)}}
  }
  vm.runInNewContext(source, {window, document, location:{reload:()=>reloads++},
    localStorage:{getItem:()=>stored,setItem:(_,value)=>stored=value},
    MutationObserver:class {constructor(fn){shown=fn} observe(){}}})
  return {yes,no,quote,panel,window,document,urls,saved:()=>stored,counts:()=>[loads,reloads],show:()=>shown(),
    click:(protocol,cls='',area='footer')=>{
      const a={protocol,matches:s=>s===cls,closest:s=>s===area}
      click({target:{closest:s=>s==='a'?a:null}})
    }}
}
test('primera visita, rechazo y vencimiento a los 90 días',()=>{
  assert.doesNotMatch(fs.readFileSync('index.html','utf8'),/<script[^>]+googletagmanager/)
  for(const id of ['', 'x','G-123']){
    const x=mount(id)
    assert.equal(x.panel.open,true)
    let canceled=false
    x.panel.oncancel({preventDefault(){canceled=true}})
    assert.ok(canceled)
    x.no.onclick()
    assert.deepEqual(x.counts(),[0,0])
    assert.equal(mount(id,x.saved()).panel.open,false)
    for(const choice of ['yes','no']){
      const expired=mount(id,JSON.stringify({choice,time:Date.now()-90*86400000}))
      assert.equal(expired.panel.open,true)
      assert.deepEqual(expired.urls,[])
    }
  }
})
test('sin GA4 directo, solo GTM tras aceptar',()=>{
  const x=mount('')
  x.yes.onclick()
  assert.deepEqual(x.urls,['https://www.googletagmanager.com/gtm.js?id=GTM-TB3VQQSF'])
  x.click('tel:')
  assert.equal(x.window.dataLayer.at(-1).event,'contact_click')
  const next=mount('',x.saved())
  assert.equal(next.panel.open,false)
  assert.deepEqual(next.urls,x.urls)
})
test('un solo script, eventos por canal y retiro del consentimiento',()=>{
  const x=mount('G-123')
  x.yes.onclick()
  x.yes.onclick()
  assert.deepEqual(x.urls,['https://www.googletagmanager.com/gtag/js?id=G-123'])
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
