import { paint } from './landscape.js?v=2';

// Keep section links on the current document when assets use a directory base.
for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.href = location.pathname + location.search + link.getAttribute('href');
}

const titles = ['Water the plants', 'Read a chapter', 'Take an evening walk'];
const canvas = document.querySelector('#sky');
const tasks = document.querySelector('#tasks');
const inputs = [];
const dueLabels = [];
const scene = document.querySelector('.scene');
const clouds = scene.querySelectorAll('.task-cloud');
let phase = 'morning';
let overdue = false;

function update() {
  const left = inputs.filter(input=>!input.checked).length;
  document.querySelector('#count').textContent = left ? left+' task'+(left===1?'':'s')+' left' : 'All clear';
  dueLabels.forEach((label,i)=>label.hidden = !(overdue && i<2 && !inputs[i].checked));
  clouds.forEach((cloud, i) => cloud.classList.toggle('complete', inputs[i].checked));
  scene.classList.toggle('raining', overdue && inputs.slice(0, 2).every(input => !input.checked));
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
  const changed = phase !== name;
  phase=name;
  scene.dataset.phase = name;
  document.querySelector('#sky-name').textContent=name[0].toUpperCase()+name.slice(1);
  document.querySelectorAll('[data-phase]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.phase===name)));
  if (changed) paint(canvas, phase);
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
new ResizeObserver(() => {
  const scale = Math.min(devicePixelRatio, 2);
  const width = Math.round(canvas.clientWidth * scale);
  const height = Math.round(canvas.clientHeight * scale);
  if (width === canvas.width && height === canvas.height) return;
  canvas.width = width;
  canvas.height = height;
  paint(canvas, phase);
}).observe(canvas);

let inView = true;
function syncMotion() {
  scene.classList.toggle('paused', document.hidden || !inView);
}
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  syncMotion();
}).observe(scene);
document.addEventListener('visibilitychange', syncMotion);
paint(canvas, phase);
update();
