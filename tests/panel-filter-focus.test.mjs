import assert from 'node:assert/strict';
import test from 'node:test';
import { translator } from '../custom_components/setup_code_manager/www/i18n.js';

// Small DOM adapter: innerHTML replaces nodes, and removing an open popover
// closes it. This models the two browser lifecycle boundaries, not panel logic.
const definitions = new Map();
let currentState;
const decode = value => value.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
const encode = value => String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const voidTags = new Set(['input','link','meta','img','br','hr','col','source']);
class Node {
  constructor(tag, state) { this.tagName = tag.toUpperCase(); this.localName = tag; this.state = state; this.attributes = new Map(); this.childNodes = []; this.parentNode = null; this.style = {}; this.listeners = new Map(); this.scrollTop = 0; }
  get children() { return this.childNodes.filter(node => node instanceof Node); }
  get parentElement() { return this.parentNode; }
  get firstChild() { return this.childNodes[0] ?? null; }
  get firstElementChild() { return this.children[0] ?? null; }
  get id() { return this.getAttribute('id') || ''; }
  get dataset() { return Object.fromEntries([...this.attributes].filter(([key]) => key.startsWith('data-')).map(([key,value]) => [key.slice(5).replace(/-([a-z])/g,(_,letter)=>letter.toUpperCase()),value])); }
  get hidden() { return this.attributes.has('hidden'); }
  set hidden(value) { value ? this.setAttribute('hidden','') : this.removeAttribute('hidden'); }
  get classList() { const self=this; return {contains:name=>(self.getAttribute('class')||'').split(/\s+/).includes(name),toggle(name,force){const classes=new Set((self.getAttribute('class')||'').split(/\s+/).filter(Boolean));const add=force===undefined?!classes.has(name):force;add?classes.add(name):classes.delete(name);self.setAttribute('class',[...classes].join(' '));return add;},add(...names){for(const name of names)this.toggle(name,true);},remove(...names){for(const name of names)this.toggle(name,false);}}; }
  get disabled() { return this.attributes.has('disabled'); }
  set disabled(value) { value ? this.setAttribute('disabled','') : this.removeAttribute('disabled'); }
  get isConnected() { return this === this.state.root || !!this.parentNode?.isConnected; }
  get value() { if (this.localName === 'select') return (this.options.find(option => option.selected) || (!this._noSelection && this.options[0]))?.value || ''; return this._value ?? this.getAttribute('value') ?? ''; }
  set value(value) { this._value = String(value); if (this.localName === 'select') { for (const option of this.options) option.selected = option.value === this._value; this._noSelection = !this.options.some(option => option.selected); } }
  get options() { return this.querySelectorAll('option'); }
  get label() { return this.getAttribute('label') ?? this.textContent; }
  get selected() { return this.attributes.has('selected'); }
  set selected(value) { value ? this.setAttribute('selected','') : this.removeAttribute('selected'); }
  get open() { return this.attributes.has('open'); }
  set open(value) { value ? this.setAttribute('open','') : this.removeAttribute('open'); }
  get textContent() { return this.childNodes.map(node => node instanceof Node ? node.textContent : node).join(''); }
  set textContent(value) { this.replaceChildren(String(value)); }
  setAttribute(name,value) { this.attributes.set(name,String(value)); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  removeAttribute(name) { this.attributes.delete(name); }
  addEventListener(type,listener) { if (!this.listeners.has(type)) this.listeners.set(type,new Set()); this.listeners.get(type).add(listener); }
  removeEventListener(type,listener) { this.listeners.get(type)?.delete(listener); }
  dispatchEvent(event) { event.target ??= this; for (const listener of this.listeners.get(event.type) || []) listener(event); if (event.bubbles) this.parentNode?.dispatchEvent(event); return true; }
  disconnect() { if (this.popoverOpen) { this.popoverOpen = false; this.state.popoverCloses++; } for (const child of this.children) child.disconnect(); if (this.state.activeElement === this) this.state.activeElement = null; }
  remove() { if (!this.parentNode) return; this.disconnect(); this.parentNode.childNodes = this.parentNode.childNodes.filter(node => node !== this); this.parentNode = null; }
  appendChild(node) { if (node instanceof Node) { node.remove(); node.parentNode = this; } this.childNodes.push(node); return node; }
  append(...nodes) { nodes.forEach(node => this.appendChild(node)); }
  replaceChildren(...nodes) { for (const child of this.children) { child.disconnect(); child.parentNode = null; } this.childNodes = []; this.append(...nodes); }
  replaceWith(node) { const parent = this.parentNode; if (!parent) return; const index = parent.childNodes.indexOf(this); this.disconnect(); this.parentNode = null; if (node instanceof Node) { node.remove(); node.parentNode = parent; } parent.childNodes.splice(index,1,node); }
  contains(node) { return node === this || this.children.some(child => child.contains(node)); }
  matches(selector) {
    if (selector === ':popover-open') return !!this.popoverOpen;
    if (selector === ':focus') return this.state.activeElement === this;
    if (selector.endsWith(':last-child')) { if (this.parentElement?.children.at(-1) !== this) return false; selector = selector.slice(0,-11); }
    const attrs = [...selector.matchAll(/\[([^=\]]+)(?:=["']?([^\]"']*)["']?)?\]/g)];
    let rest = selector.replace(/\[[^\]]*\]/g,'');
    for (const [,name,value] of attrs) if (!this.attributes.has(name) || value !== undefined && this.getAttribute(name) !== value) return false;
    const id = rest.match(/#([\w-]+)/)?.[1]; if (id && this.id !== id) return false;
    for (const name of [...rest.matchAll(/\.([\w-]+)/g)].map(match => match[1])) if (!(this.getAttribute('class') || '').split(/\s+/).includes(name)) return false;
    rest = rest.replace(/[#.][\w-]+/g,'');
    return !rest || rest === '*' || this.localName === rest;
  }
  querySelectorAll(selector) { const alternatives = selector.split(',').map(item => item.trim()); const all = []; const visit = root => { for (const child of root.children) { all.push(child); visit(child); } }; visit(this); return all.filter(node => alternatives.some(item => { const parts = item.replace(/>/g,' > ').split(/\s+/); if (!node.matches(parts.pop())) return false; let parent = node.parentNode; while (parts.length) { const direct = parts.at(-1) === '>'; if (direct) parts.pop(); const part = parts.pop(); if (direct) { if (!parent?.matches(part)) return false; } else { while (parent && !parent.matches(part)) parent = parent.parentNode; if (!parent) return false; } parent = parent.parentNode; } return true; })); }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  getElementById(id) { return this.querySelectorAll('[id]').find(node => node.id === id) || null; }
  closest(selector) { return this.matches(selector) ? this : this.parentNode?.closest(selector) || null; }
  getClientRects() { return this.hidden ? [] : [{}]; }
  getBoundingClientRect() { return {left:20,right:490,top:200,bottom:244,width:470,height:this.id === 'filter-panel' ? 380 : 44}; }
  focus() { this.state.activeElement = this; this.state.focusCalls.push(this); if (this.localName === 'select') this.state.selectFocuses++; }
  scrollIntoView() { this.state.scrolledTo = this; }
  showModal() { this.open = true; (this.querySelector('[autofocus]') || this.querySelector('button,input,textarea,select'))?.focus(); }
  close() { this.open = false; }
  showPopover() { if (!this.popoverOpen) { this.popoverOpen = true; this.state.popoverOpens++; } }
  hidePopover() { if (this.popoverOpen) { this.popoverOpen = false; this.state.popoverCloses++; } }
  get outerHTML() { const attrs = [...this.attributes].map(([name,value]) => ` ${name}="${encode(value)}"`).join(''); return `<${this.localName}${attrs}>${voidTags.has(this.localName) ? '' : `${this.innerHTML}</${this.localName}>`}`; }
  get innerHTML() { return this.childNodes.map(node => node instanceof Node ? node.outerHTML : encode(node)).join(''); }
  set innerHTML(html) {
    html = html === null ? '' : String(html);
    if (this.localName === 'select') this._noSelection = false;
    if (this.id === 'app') this.state.appReplacements++;
    this.replaceChildren(); const stack = [this];
    for (const token of html.match(/<!--[\s\S]*?-->|<[^>]+>|[^<]+/g) || []) {
      if (token.startsWith('<!--')) continue;
      if (token.startsWith('</')) { if (stack.length > 1) stack.pop(); continue; }
      if (!token.startsWith('<')) { stack.at(-1).appendChild(decode(token)); continue; }
      const tag = token.match(/^<([\w-]+)/)?.[1]; if (!tag) continue;
      const element = new Node(tag,this.state);
      for (const match of token.slice(tag.length+1,-1).matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) element.setAttribute(match[1],decode(match[2] ?? match[3] ?? match[4] ?? ''));
      stack.at(-1).appendChild(element);
      if (!voidTags.has(tag) && !token.endsWith('/>')) stack.push(element);
    }
  }
}
globalThis.customElements = {get:name => definitions.get(name),define:(name,Panel)=>definitions.set(name,Panel)};
globalThis.window = {};
globalThis.HTMLElement = class {
  attachShadow() { const state = currentState; const root = new Node('shadow-root',state); state.root = root; Object.defineProperty(root,'activeElement',{get:()=>state.activeElement}); this.shadowRoot = root; }
  getBoundingClientRect() { return {width:window.innerWidth}; }
};
await import('../custom_components/setup_code_manager/www/panel.js');
const Panel = definitions.get('setup-code-manager-panel');
function fixture({desktop=false}={}) {
  const state = currentState = {root:null,activeElement:null,focusCalls:[],selectFocuses:0,popoverOpens:0,popoverCloses:0,appReplacements:0};
  globalThis.window = {innerWidth:desktop?1280:390,innerHeight:844};
  globalThis.document = {createElement:tag => new Node(tag,state)};
  const panel = new Panel(); panel._loading = false; panel._hass = {language:'en'};
  panel._devices = [
    {id:'a',name:'Alpha',location:'Office',archived:false,notes:'',codes:[],links:[{active:true,location:'Office',areas:[{id:'office',name:'Office',floor_id:'upper',floor_name:'Upstairs'}],labels:[]}]},
    {id:'b',name:'Beta',location:'Kitchen',archived:false,notes:'',codes:[],links:[]},
  ];
  panel._renderMain();
  return {panel,state};
}
const control = (panel,field) => panel.shadowRoot.querySelector(`[data-field="${field}"]`);
const renderedRecords = panel => panel.shadowRoot.querySelectorAll('.row-open').map(row => row.dataset.id);
const missingToggle = panel => panel.shadowRoot.querySelector('[data-action="toggle-missing"]');

test('the toolbar shortcut and menu share one code status across tabs and refreshes', async () => {
  const {panel} = fixture();
  panel._devices.push({...panel._devices[1],id:'stored',codes:[{protocol:'matter',stored:true}]});
  panel._devices.push({...panel._devices[1],id:'archive',archived:true});
  panel._renderMain();
  const count = () => missingToggle(panel).querySelector('.count').textContent;
  assert.equal(count(),'2');
  panel._selection.add('stored');
  missingToggle(panel).focus();
  await panel._onClick({target:missingToggle(panel)});
  assert.equal(panel.shadowRoot.activeElement,missingToggle(panel));
  assert.equal(panel._selection.size,0);
  assert.equal(control(panel,'code-status-filter').value,'missing');
  assert.deepEqual(renderedRecords(panel),['a','b']);

  await panel._onClick({target:panel.shadowRoot.querySelector('[data-tab="unlinked"]')});
  assert.equal(count(),'1');
  assert.deepEqual(renderedRecords(panel),['b']);
  const status = control(panel,'code-status-filter');
  status.value = 'has';
  panel._onChange({target:status});
  assert.equal(missingToggle(panel).getAttribute('aria-pressed'),'false');
  assert.equal(count(),'1');
  assert.deepEqual(renderedRecords(panel),['stored']);
  await panel._onClick({target:missingToggle(panel)});
  panel._devices[1].codes = [{protocol:'matter',stored:true}];
  panel._renderMain();
  assert.equal(count(),'0');
  assert.equal(missingToggle(panel).getAttribute('aria-pressed'),'true');
  assert.equal(panel.shadowRoot.querySelector('.empty h2').textContent,'No codes are missing in this view.');
  panel._selectedId = 'b';
  panel._closeDetails();
  assert.equal(panel.shadowRoot.activeElement,missingToggle(panel));
  await panel._onClick({target:missingToggle(panel)});
  assert.equal(control(panel,'code-status-filter').value,'all');
  assert.deepEqual(renderedRecords(panel),['b','stored']);
});

test('pending and failed searches do not report a misleading zero and counts use the returned record IDs', () => {
  const {panel} = fixture();
  panel._summaries = true;
  panel._query = 'synthetic label';
  panel._searchPending = true;
  panel._renderMain();
  const badge = () => missingToggle(panel).querySelector('.count').textContent;
  assert.equal(badge(),'…');
  panel._searchPending = false;
  panel._searchError = true;
  panel._renderMain();
  assert.equal(badge(),'—');
  panel._searchError = false;
  panel._searchTerm = panel._query;
  panel._searchIds = new Set(['b']);
  panel._renderMain();
  assert.equal(badge(),'1');
  assert.deepEqual(renderedRecords(panel),['b']);
});

async function openFilters(panel) {
  const trigger = panel.shadowRoot.querySelector('[data-action="toggle-filters"]');
  trigger.focus();
  await panel._onClick({target:trigger});
}
async function refreshDevices(panel,devices) {
  panel._connected = true;
  panel._hass.callWS = async request => {
    assert.equal(request.type,'setup_code_manager/list');
    return {devices,revision:1,instance_id:'test-instance'};
  };
  await panel._refresh(false);
}

test('opening mobile filters keeps native pickers closed until a select is chosen', async () => {
  const {panel,state} = fixture();
  await openFilters(panel);
  assert.equal(panel._filtersOpen,true);
  assert.equal(state.selectFocuses,0,'Opening Filter must not focus a native select and launch its iOS picker.');
  assert.notEqual(panel.shadowRoot.activeElement?.localName,'select');
  assert.equal(panel.shadowRoot.activeElement?.isConnected,true,'Opening filters must retain a connected keyboard-focus target.');
  assert.ok(control(panel,'room-filter'));
});

for (const [field,value] of [['room-filter','room:Office'],['floor-filter','floor:upper']]) {
  test(`${field} selection keeps the same open filter controls without re-opening a native picker`, async () => {
    const {panel,state} = fixture();
    panel._filtersOpen = true; panel._advancedFiltersOpen = true; panel._renderMain();
    const section = panel.shadowRoot.getElementById('filter-panel'), select = control(panel,field);
    // Native interaction already focuses the original select; selecting an item
    // must not subsequently focus a replacement select from a rebuilt form.
    state.activeElement = select; select.value = value;
    panel._onChange({target:select});
    assert.deepEqual(panel._visibleDevices().map(record => record.id),['a']);
    assert.deepEqual(renderedRecords(panel),['a'],'The displayed results must update while preserving the controls.');
    assert.equal(panel.shadowRoot.getElementById('filter-panel') === section,true,'Choosing a filter must preserve the live filter panel.');
    assert.equal(control(panel,field) === select,true,'Choosing a filter must preserve its native select node.');
    assert.equal(state.selectFocuses,0,'A completed selection must not launch the native picker again.');
    assert.equal(panel.shadowRoot.activeElement === select,true,'Keyboard focus stays on the original select without another focus call.');
    assert.equal(select.isConnected,true);
  });
}

test('desktop filter changes leave the existing top-layer popover open without hide/show', async () => {
  const {panel,state} = fixture({desktop:true});
  panel._filtersOpen = true; panel._renderMain();
  assert.equal(state.popoverOpens,1);
  const section = panel.shadowRoot.getElementById('filter-panel'), select = control(panel,'room-filter');
  state.activeElement = select; select.value = 'room:Office';
  panel._onChange({target:select});
  assert.deepEqual(panel._visibleDevices().map(record => record.id),['a']);
  assert.deepEqual(renderedRecords(panel),['a']);
  assert.equal(panel.shadowRoot.getElementById('filter-panel') === section,true,'The same desktop popover must stay connected.');
  assert.equal(section.popoverOpen,true);
  assert.equal(state.popoverCloses,0,'Filtering must not remove or hide the open popover.');
  assert.equal(state.popoverOpens,1,'Filtering must not create and show another popover.');
});

test('background HA refresh updates records without replacing an active picker or its unchanged options', async () => {
  const {panel,state} = fixture({desktop:true});
  await openFilters(panel);
  const section = panel.shadowRoot.getElementById('filter-panel');
  const select = control(panel,'room-filter');
  const options = [...select.options];
  state.activeElement = select;
  const devices = panel._devices.map(record => record.id === 'a' ? {...record,name:'Alpha updated'} : record);
  await refreshDevices(panel,devices);
  assert.equal(panel.shadowRoot.querySelector('.row-open').textContent,'Alpha updated');
  assert.equal(panel.shadowRoot.getElementById('filter-panel') === section,true);
  assert.equal(control(panel,'room-filter') === select,true);
  assert.equal(select.options.every((option,index) => option === options[index]),true,'Unchanged options must remain connected during a native selection.');
  assert.equal(panel.shadowRoot.activeElement === select,true);
  assert.equal(state.selectFocuses,0);
  assert.equal(state.popoverCloses,0);
  assert.equal(state.popoverOpens,1);
});

for (const desktop of [false,true]) {
  test(`${desktop ? 'desktop' : 'mobile'} viewport-height changes preserve live controls and picker focus`, async () => {
    const {panel,state} = fixture({desktop});
    await openFilters(panel);
    const section = panel.shadowRoot.getElementById('filter-panel');
    const select = control(panel,'room-filter');
    const appReplacements = state.appReplacements;
    state.activeElement = select;
    window.innerHeight = 500;
    panel._resizeFilters();
    assert.equal(panel.shadowRoot.getElementById('filter-panel') === section,true);
    assert.equal(control(panel,'room-filter') === select,true);
    assert.equal(panel.shadowRoot.activeElement === select,true);
    assert.equal(state.appReplacements,appReplacements);
    assert.equal(state.selectFocuses,0);
    assert.equal(state.popoverCloses,0);
    assert.equal(state.popoverOpens,desktop ? 1 : 0);
    if (desktop) assert.equal(section.style.maxHeight,'236px');
  });
}

test('crossing the inline filter breakpoint preserves form nodes and performs one necessary top-layer transition', async () => {
  const {panel,state} = fixture({desktop:true});
  await openFilters(panel);
  const section = panel.shadowRoot.getElementById('filter-panel');
  const select = control(panel,'room-filter');
  state.activeElement = select;
  window.innerWidth = 390;
  panel._resizeFilters();
  assert.equal(panel.shadowRoot.getElementById('filter-panel') === section,true);
  assert.equal(control(panel,'room-filter') === select,true);
  assert.equal(section.classList.contains('inline'),true);
  assert.equal(section.getAttribute('popover'),null);
  assert.equal(section.hidden,false);
  assert.equal(panel._filtersOpen,true);
  assert.equal(state.popoverCloses,1);
  assert.equal(state.popoverOpens,1);
  // Native toggle events from changing presentation must not close the inline form.
  section.dispatchEvent({type:'toggle',newState:'closed'});
  assert.equal(panel._filtersOpen,true);
  window.innerWidth = 1280;
  panel._resizeFilters();
  assert.equal(panel.shadowRoot.getElementById('filter-panel') === section,true);
  assert.equal(control(panel,'room-filter') === select,true);
  assert.equal(section.classList.contains('floating'),true);
  assert.equal(section.popoverOpen,true);
  assert.equal(section.hidden,false);
  assert.equal(state.popoverCloses,1);
  assert.equal(state.popoverOpens,2);
  assert.equal(state.selectFocuses,0,'A responsive presentation change must not explicitly launch a select picker.');
});

test('metadata options defer changes until the active native select loses focus', async () => {
  const {panel,state} = fixture({desktop:true});
  await openFilters(panel);
  const section = panel.shadowRoot.getElementById('filter-panel');
  const select = control(panel,'room-filter');
  const options = [...select.options];
  state.activeElement = select;
  await refreshDevices(panel,[...panel._devices,{id:'c',name:'Gamma',location:'Garage',archived:false,codes:[],links:[]}]);
  assert.deepEqual(renderedRecords(panel),['a','b','c'],'Records should update while the picker options remain stable.');
  assert.equal(control(panel,'room-filter') === select,true);
  assert.equal(select.options.length,options.length);
  assert.equal(select.options.every((option,index) => option === options[index]),true);
  assert.equal(select.options.some(option => option.value === 'room:Garage'),false);
  const trigger = panel.shadowRoot.querySelector('[data-action="toggle-filters"]');
  state.activeElement = trigger;
  select.dispatchEvent({type:'focusout',bubbles:true});
  await Promise.resolve();
  assert.equal(control(panel,'room-filter') === select,true);
  assert.equal(select.options.some(option => option.value === 'room:Garage'),true,'New metadata must become available after the native picker is left.');
  assert.equal(panel.shadowRoot.activeElement === trigger,true);
  assert.equal(select.isConnected,true);
  assert.equal(panel.shadowRoot.getElementById('filter-panel') === section,true);
  assert.equal(state.selectFocuses,0);
  assert.equal(state.popoverCloses,0);
  assert.equal(state.popoverOpens,1);
});

test('HA language changes translate retained filter and tab labels without reopening the active native picker', async () => {
  const {panel,state} = fixture({desktop:true});
  await openFilters(panel);
  const section = panel.shadowRoot.getElementById('filter-panel');
  const tabs = panel.shadowRoot.getElementById('inventory-tabs');
  const select = control(panel,'room-filter');
  const de = translator('de');
  assert.notEqual(section.getAttribute('aria-label'),de('filters'));
  assert.notEqual(tabs.getAttribute('aria-label'),de('device'));
  state.activeElement = select;
  panel._started = true;
  panel.hass = {language:'de'};
  assert.equal(panel.shadowRoot.getElementById('filter-panel') === section,true);
  assert.equal(panel.shadowRoot.getElementById('inventory-tabs') === tabs,true);
  assert.equal(control(panel,'room-filter') === select,true);
  assert.equal(section.getAttribute('aria-label'),de('filters'));
  assert.equal(tabs.getAttribute('aria-label'),de('device'));
  assert.equal(panel.shadowRoot.activeElement === select,true);
  assert.equal(state.selectFocuses,0);
  assert.equal(state.popoverCloses,0);
  assert.equal(state.popoverOpens,1);
});

test('adding a code from details opens the new code card without focusing an input and returns to its button', async () => {
  const {panel,state} = fixture();
  panel._devices[0].codes = [{id:'existing',protocol:'homekit',value:'03145154',label:'Synthetic'}];
  panel._selectedId = 'a';
  panel._renderMain();
  const trigger = panel.shadowRoot.querySelector('[data-action="edit-codes"]');
  window.confirm = () => true;
  trigger.focus();
  await panel._onClick({target:trigger});
  const card = panel.shadowRoot.querySelector('[data-field="code-value"][data-index="1"]').closest('.editor-code');
  assert.equal(panel.shadowRoot.activeElement === card,true,'Focus belongs to the new code card.');
  assert.equal(card.getAttribute('tabindex'),'-1');
  assert.equal(card.getAttribute('aria-label'),'Matter');
  assert.equal(state.scrolledTo === card,true,'Scroll the new card into view.');
  assert.equal(state.focusCalls.some(node => ['input','textarea','select'].includes(node.localName)),false);

  await panel._onClick({target:panel.shadowRoot.querySelector('dialog [data-action="close-modal"]')});
  assert.equal(panel.shadowRoot.activeElement === trigger,true);
  panel._renderMain();
  assert.equal(panel.shadowRoot.activeElement === panel.shadowRoot.querySelector('[data-action="edit-codes"]'),true,'Keep the return focus when the details rerender.');
});

test('guided capture focuses each target card without opening the keyboard', async () => {
  const {panel,state} = fixture({desktop:true});
  panel._devices[0].codes = [{id:'existing',protocol:'homekit',value:'03145154',label:'Synthetic'}];
  await panel._onClick({target:panel.shadowRoot.querySelector('[data-action="capture-start"]')});
  await panel._onClick({target:panel.shadowRoot.querySelector('[data-action="capture-begin"]')});
  for (const [id,index] of [['a',1],['b',0]]) {
    assert.equal(panel._draft.id,id);
    const card = panel.shadowRoot.querySelector(`[data-field="code-value"][data-index="${index}"]`).closest('.editor-code');
    assert.equal(panel.shadowRoot.activeElement === card,true);
    assert.equal(state.scrolledTo === card,true);
    if (id === 'a') {
      panel._receiveScan('X-HM://SYNTHETIC');
      assert.match(dialogFeedback(panel).querySelector('[role="alert"]').textContent,/requires a Matter code/);
      assert.equal(panel.shadowRoot.activeElement?.getAttribute('aria-label'),'Matter');
      assert.equal(panel._draft.codes[index].value,'');
      await panel._onClick({target:panel.shadowRoot.querySelector('[data-action="capture-skip"]')});
    }
  }
  assert.equal(state.focusCalls.some(node => ['input','textarea','select'].includes(node.localName)),false);
});

test('ordinary edit keeps its initial focus on the linked device note', async () => {
  const {panel} = fixture();
  panel._selectedId = 'a';
  panel._renderMain();
  await panel._onClick({target:panel.shadowRoot.querySelector('[data-action="edit"]')});
  assert.equal(panel.shadowRoot.activeElement?.dataset.field,'notes');
});

test('rerendering the code editor preserves a code field the user focused and its scroll position', async () => {
  const {panel} = fixture();
  panel._selectedId = 'a';
  panel._renderMain();
  await panel._onClick({target:panel.shadowRoot.querySelector('[data-action="edit-codes"]')});
  control(panel,'code-value').focus();
  panel.shadowRoot.querySelector('.dialog-body').scrollTop = 230;
  panel._renderModal();
  assert.equal(panel.shadowRoot.activeElement === control(panel,'code-value'),true);
  assert.equal(panel.shadowRoot.querySelector('.dialog-body').scrollTop,230);
});

function dialogFeedback(panel) {
  const feedback = panel.shadowRoot.querySelector('dialog .dialog-shell > .dialog-feedback');
  assert.ok(feedback,'Feedback belongs outside the scrolling dialog body.');
  const siblings = feedback.parentElement.children;
  assert.equal(siblings[siblings.indexOf(feedback) + 1]?.classList.contains('dialog-foot'),true);
  return feedback;
}

function stubPhotoReader(t, read) {
  for (const [key,value] of Object.entries({
    Image:undefined,
    createImageBitmap:async () => ({width:1,height:1,close() {}}),
    jsQR:read,
  })) {
    const original = Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{configurable:true,writable:true,value});
    t.after(() => original ? Object.defineProperty(globalThis,key,original) : delete globalThis[key]);
  }
  const createElement = document.createElement;
  t.mock.method(document,'createElement',tag => tag === 'canvas' ? {
    getContext() {
      return {
        drawImage() {},
        getImageData:() => ({width:1,height:1,data:new Uint8ClampedArray(4)}),
      };
    },
  } : createElement(tag));
}

const syntheticMatter = 'MT:00000CQM00KA0648G00';
const action = (panel,name) => panel.shadowRoot.querySelector(`[data-action="${name}"]`);
const editableFocus = node => ['input','textarea','select'].includes(node.localName);

test('a photo retry replaces the save or scan error with footer feedback and keeps the code card in place', async t => {
  const {panel,state} = fixture();
  panel._selectedId = 'a';
  panel._renderMain();
  await panel._onClick({target:action(panel,'edit')});
  await panel._onClick({target:action(panel,'add-slot')});
  panel.shadowRoot.getElementById('record-form').reportValidity = () => true;
  panel._api = async command => {
    assert.equal(command,'save');
    throw {code:'conflict'};
  };
  await panel._save();
  const saveFeedback = dialogFeedback(panel);
  assert.ok(saveFeedback.querySelector('[role="alert"] [data-action="compare-revision"]'));

  let decoded = null, onFile;
  stubPhotoReader(t,() => decoded);
  panel._chooseFile = (_accept, select) => { onFile = select; };
  state.focusCalls.length = 0;
  const takePhoto = async () => {
    const photo = action(panel,'code-photo');
    photo.focus();
    panel.shadowRoot.querySelector('.dialog-body').scrollTop = 230;
    await panel._onClick({target:photo});
    const pending = onFile({name:'synthetic.jpg',type:'image/jpeg',size:12});
    const progress = dialogFeedback(panel);
    assert.match(progress.querySelector('[role="status"]').textContent,/Looking for a QR code/);
    assert.equal(progress.querySelector('[data-action="compare-revision"]'),null);
    assert.equal(panel.shadowRoot.querySelector('.dialog-body').scrollTop,230);
    await pending;
    assert.equal(panel.shadowRoot.querySelector('.dialog-body').scrollTop,230);
    assert.equal(panel.shadowRoot.activeElement === control(panel,'code-value').closest('.editor-code'),true);
    return dialogFeedback(panel);
  };
  const error = await takePhoto();
  assert.match(error.querySelector('[role="alert"]').textContent,/No setup code detected/);
  assert.equal(error.querySelector('[data-action="compare-revision"]'),null);
  assert.equal(error.querySelector('.success'),null);

  decoded = {data:syntheticMatter};
  const success = await takePhoto();
  assert.match(success.querySelector('[role="status"].success').textContent,/Matter code detected/);
  assert.equal(success.querySelector('[role="alert"]'),null);
  assert.equal(control(panel,'code-value').value,syntheticMatter);

  decoded = null;
  const failedRetry = await takePhoto();
  assert.ok(failedRetry.querySelector('[role="alert"]'));
  assert.equal(panel.shadowRoot.querySelector('dialog .notice.success'),null);
  assert.equal(control(panel,'code-value').value,syntheticMatter);
  assert.equal(state.focusCalls.some(editableFocus),false);
});

test('a new device receives live-scan feedback even before it has a code card', async () => {
  const {panel,state} = fixture();
  await panel._onClick({target:action(panel,'add')});
  panel._openModal('scanner');
  panel._receiveScan('unsupported synthetic value');
  assert.ok(dialogFeedback(panel).querySelector('[role="alert"]'));
  assert.equal(panel.shadowRoot.querySelector('.editor-code'),null);
  assert.equal(panel.shadowRoot.activeElement === panel.shadowRoot.querySelector('.editor-section h3'),true);

  panel._openModal('scanner');
  panel._receiveScan(syntheticMatter);
  assert.match(dialogFeedback(panel).querySelector('[role="status"].success').textContent,/Matter code detected/);
  assert.equal(panel.shadowRoot.activeElement === control(panel,'code-value').closest('.editor-code'),true);
  assert.notEqual(control(panel,'name').getAttribute('required'),null);
  assert.equal(state.focusCalls.some(editableFocus),false);

  const code = control(panel,'code-value');
  code.focus();
  code.value = 'MT:SYNTHETIC-EDITED';
  code.selectionStart = code.selectionEnd = code.value.length;
  code.dispatchEvent({type:'input',bubbles:true});
  assert.equal(panel._draft.codes[0].value,code.value);
  assert.equal(panel.shadowRoot.querySelector('dialog .notice.success'),null);
  assert.equal(control(panel,'code-value') === code,true,'Typing keeps the same input element.');
  assert.equal(panel.shadowRoot.activeElement === code,true);
  assert.equal(code.selectionStart,code.value.length);
  assert.equal(code.selectionEnd,code.value.length);
});

for (const [decision,acceptsCode] of [['keep-code',false],['replace-code',true]]) {
  test(`choosing ${decision} reports success only when the scanned code was accepted`, async () => {
    const {panel,state} = fixture();
    const previousCode = 'MT:Y.K9042C00KA0648G00';
    panel._devices[0].codes = [{id:'stored',protocol:'matter',value:previousCode,label:'Synthetic'}];
    panel._selectedId = 'a';
    panel._renderMain();
    await panel._onClick({target:action(panel,'edit')});
    state.focusCalls.length = 0;
    panel._openModal('scanner');
    panel._receiveScan(syntheticMatter);
    assert.equal(panel._modal.kind,'code-conflict');
    await panel._onClick({target:action(panel,decision)});
    const code = control(panel,'code-value');
    assert.equal(code.value,acceptsCode ? syntheticMatter : previousCode);
    assert.equal(code.getAttribute('type'),'password');
    const success = panel.shadowRoot.querySelector('dialog .notice.success');
    assert.equal(!!success,acceptsCode);
    if (acceptsCode) assert.equal(dialogFeedback(panel).contains(success),true);
    assert.equal(panel.shadowRoot.activeElement === code.closest('.editor-code'),true);
    assert.equal(state.focusCalls.some(editableFocus),false);

    if (acceptsCode) {
      await panel._onClick({target:action(panel,'remove-code')});
      assert.equal(control(panel,'code-value'),null);
      assert.equal(panel.shadowRoot.querySelector('dialog .notice.success'),null);
    }
  });
}

test('missing badge opens the selected record and returns focus after a rerender', async () => {
  const {panel,state}=fixture();
  const badge=panel.shadowRoot.querySelector('[data-action="add-missing"]');
  await panel._onClick({target:badge});
  assert.equal(panel._draft.id,badge.dataset.id);
  assert.equal(panel._dirty,false);
  assert.equal(state.focusCalls.some(editableFocus),false);
  panel._renderMain();
  await panel._onClick({target:action(panel,'close-modal')});
  assert.equal(panel.shadowRoot.activeElement.dataset.action,'add-missing');
  assert.equal(panel.shadowRoot.activeElement.dataset.id,badge.dataset.id);
  panel._selecting=true; panel._renderMain();
  assert.equal(panel.shadowRoot.querySelector('[data-action="add-missing"]'),null);
});

test('menu and desktop dialog chains restore the outer initiating button', async () => {
  for (const desktop of [true,false]) {
    const {panel}=fixture({desktop});
    const root=desktop?'import':'menu';
    await panel._onClick({target:action(panel,root)});
    if (!desktop) await panel._onClick({target:panel.shadowRoot.querySelector('dialog [data-action="import"]')});
    panel._renderMain();
    panel._closeModal(true);
    assert.equal(panel.shadowRoot.activeElement.dataset.action,root);
  }
});

test('late reveal response after a background event never unmasks a code', async () => {
  const {panel}=fixture();
  panel._connected=true; panel._summaries=true;
  const record=panel._devices[0]; record.codes=[{id:'sample',protocol:'matter',stored:true,has_qr:true,has_manual:true}];
  panel._selectedId=record.id; panel._renderMain();
  let complete;
  panel._api=()=>new Promise(resolve=>{complete=resolve;});
  const pending=panel._onClick({target:action(panel,'reveal')});
  document.hidden=true;
  try { panel._onVisibility(); }
  finally { document.hidden=false; }
  complete({code:{id:'sample',value:syntheticMatter,protocol:'matter'}});
  await pending;
  assert.equal(panel._shownCodes.size,0);
  assert.equal(panel._revealed.size,0);
  assert(!panel.shadowRoot.innerHTML.includes(syntheticMatter));
});

test('a changed filter lets the user reapply the same saved view from the toolbar', async () => {
  const {panel}=fixture();
  panel._viewsReady=true;
  panel._savedViews=[{id:'home',name:'Home',settings:panel._viewSettings()}];
  panel._applyView('home');
  assert.equal(control(panel,'quick-view').value,'home');
  panel._codeStatusFilter='missing'; panel._renderMain();
  assert.equal(control(panel,'quick-view').value,'');
  const quick=control(panel,'quick-view'); quick.value='home';
  panel._onChange({target:quick});
  assert.equal(panel._codeStatusFilter,'all');
  assert.equal(control(panel,'quick-view').value,'home');
});

test('a missing Matter code remains actionable on a device that already has HomeKit', async () => {
  const {panel}=fixture();
  const record=panel._devices[0];
  record.codes=[{id:'existing',protocol:'homekit',value:'03145154',label:''}];
  panel._protocol='matter'; panel._codeStatusFilter='missing'; panel._renderMain();
  const badge=panel.shadowRoot.querySelector(`button[data-action="add-missing"][data-id="${record.id}"]`);
  assert.match(badge.getAttribute('aria-label'),/Matter/);
  await panel._onClick({target:badge});
  assert.equal(panel._draft.id,record.id);
  assert.equal(panel._draft.codes[0].value,'03145154');
  assert.equal(panel._draft.codes[1].protocol,'matter');
});
