import { paint } from './landscape.js';

// Keep section links on the current document when assets use a directory base.
for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.href = location.pathname + location.search + link.getAttribute('href');
}

const titles = ['Water the plants', 'Read a chapter', 'Take an evening walk'];
const canvas = document.querySelector('#sky');
const tasks = document.querySelector('#tasks');
const inputs = [];
const dueLabels = [];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const amounts = [1,1,1];
let phase = 'morning';
let overdue = false;
let clock = 0;
let visible = true;
let handle = 0;
let last = 0;

function renderFrame(time) {
  handle = 0;
  const interval = Math.min((time-last)/1000,.1);
  if (time-last >= 45 || motion.matches) {
    last = time;
    if (!motion.matches) clock += interval;
    for (const [i,input] of inputs.entries()) {
      const target = input.checked ? 0 : 1;
      amounts[i] += (target-amounts[i]) * (motion.matches ? 1 : Math.min(1,interval*5));
    }
    paint(canvas,{phase, clouds:amounts, rain:overdue && inputs.slice(0,2).every(input=>!input.checked), clock});
  }
  if(visible && !document.hidden && !motion.matches) requestDraw();
}

function requestDraw() {
  if(!handle) handle = requestAnimationFrame(renderFrame);
}

function update() {
  const left = inputs.filter(input=>!input.checked).length;
  document.querySelector('#count').textContent = left ? left+' task'+(left===1?'':'s')+' left' : 'All clear';
  dueLabels.forEach((label,i)=>label.hidden = !(overdue && i<2 && !inputs[i].checked));
  requestDraw();
}

titles.forEach(title=>{
  const label = document.createElement('label');
  label.className = 'task';
  const input = document.createElement('input');
  input.type = 'checkbox';
  const text = document.createElement('span');
  text.textContent = title;
  const due = document.createElement('span');
  due.className = 'due';
  due.textContent = 'Overdue';
  due.hidden = true;
  label.append(input,text,due);
  tasks.append(label);
  inputs.push(input);
  dueLabels.push(due);
  input.addEventListener('change',update);
});

function setPhase(name) {
  phase=name;
  document.querySelector('#sky-name').textContent=name[0].toUpperCase()+name.slice(1);
  document.querySelectorAll('[data-phase]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.phase===name)));
  requestDraw();
}

document.querySelectorAll('[data-phase]').forEach(button=>button.addEventListener('click',()=>setPhase(button.dataset.phase)));
function focusDemo(){
  document.querySelector('#demo').scrollIntoView({block:'center'});
  inputs[0].focus({preventScroll:true});
}
document.querySelector('#try').addEventListener('click',event=>{event.preventDefault();focusDemo();});
document.querySelector('#rain').addEventListener('click',()=>{
  overdue=true;
  inputs.slice(0,2).forEach(input=>input.checked=false);
  update();
  focusDemo();
});
document.querySelector('#reset').addEventListener('click',()=>{
  overdue=false;
  inputs.forEach(input=>input.checked=false);
  setPhase('morning');
  update();
});
new ResizeObserver(()=>{
  const scale=Math.min(devicePixelRatio,2);
  canvas.width=Math.round(canvas.clientWidth*scale);
  canvas.height=Math.round(canvas.clientHeight*scale);
  requestDraw();
}).observe(canvas);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)requestDraw();}).observe(canvas);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)requestDraw();});
motion.addEventListener('change',requestDraw);
update();
