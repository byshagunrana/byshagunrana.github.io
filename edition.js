(() => {
  const $ = s => document.querySelector(s);
  const nav = $('#main-menu'), toggle = $('.mobile-tools button');
  if (nav && toggle) {
    const setMenu = on => {
      toggle.setAttribute('aria-expanded',String(on));
      toggle.firstChild.textContent = on ? 'Close ' : 'Menu ';
      nav.classList.toggle('is-open',on);
    };
    toggle.hidden=false;
    nav.classList.add('enhanced');
    toggle.addEventListener('click',()=>setMenu(!nav.classList.contains('is-open')));
    document.addEventListener('click',event=>{
      if (!toggle.contains(event.target)) setMenu(false);
    });
    document.addEventListener('keydown',event=>{
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        toggle.focus();
      }
    });
    document.addEventListener('focusin',event=>{
      if (!event.target.closest('.mast')) setMenu(false);
    });
    window.addEventListener('pageshow',()=>setMenu(false));
  }
  const year=$('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
  const filters = $('.filters');
  if (filters) {
    const options = [...filters.querySelectorAll('button')];
    const projects = [...document.querySelectorAll('[data-topics]')];
    const update = (topic) => {
      let count = 0;
      for (const row of projects) {
        row.hidden = topic !== 'all' && !row.dataset.topics.split(' ').includes(topic);
        if (!row.hidden) count++;
      }
      for (const button of options) button.setAttribute('aria-pressed',String(topic === button.dataset.filter));
      $('#filter-result').textContent = count + (count===1 ? ' project shown' : ' projects shown');
    };
    const fromURL = () => {
      const req = new URLSearchParams(location.search).get('focus');
      update(options.some(b=>b.dataset.filter===req) ? req : 'all');
    };
    options.forEach(button=>button.addEventListener('click',()=>{
      const topic=button.dataset.filter;
      update(topic);
      const url=new URL(location.href);
      if (topic==='all') url.searchParams.delete('focus');
      else url.searchParams.set('focus',topic);
      url.hash='project-library-title';
      history.replaceState(null,'',url);
    }));
    fromURL();
    window.addEventListener('pageshow',fromURL);
    filters.hidden=false;
  }
  const model = $('[data-model]');
  if (model) {
    const input=$('#lift');
    const euro = v => (v<0?'−':v>0?'+':'')+'€'+Math.round(Math.abs(v)).toLocaleString('en-GB');
    const change = () => {
      const lift=input.valueAsNumber/100;
      const scent=model.dataset.model==='scent';
      const net = n => n*(90*lift-3)-12000;
      $('#out-a').textContent=scent ? euro(net(560)) : '€952';
      $('#out-b').textContent=euro(scent ? net(10000) : 163*(lift*190*.65-4)-300);
      $('#amount').textContent=input.value+' pp';
      input.setAttribute('aria-valuetext',input.value+' percentage points');
    };
    input.addEventListener('input',change);
    window.addEventListener('pageshow',change);
    input.disabled=false;
    change();
  }
  const checks = $('#sample-checks');
  if (checks) {
    const choices = [
      'Keep all three notes private. Start the appointment with an open question.',
      'Try a drier wood on skin and revisit it after lunch.',
      'Offer a second sample for a warmer day and let her choose when to return.',
      'Try a drier wood today. Save the fresher scent for a warmer day.',
      'Revisit the musk she wore three days running. Ask how it changed over a full day.',
      'Start with the musk she wore three days running. Offer a drier wood alongside it.',
      'Revisit the musk first. Offer a fresh sample to try in warmer weather.',
      'Start with the musk, compare a drier wood and set aside a fresh sample for warmer weather.'
    ];
    const inputs=[...checks.querySelectorAll('input')];
    const update = () => {
      const active=inputs.filter(i=>i.checked);
      const mask=inputs.reduce((sum,x,i)=>sum+(x.checked ? 1<<i : 0),0);
      $('#brief').textContent=active.map((x,i)=>i ? x.value.toLowerCase() : x.value).join(' & ') || 'No notes selected';
      $('#advisor').textContent=choices[mask];
      $('#shared').textContent=active.length+' of 3 notes selected · Nothing sent';
    };
    checks.addEventListener('change',update);
    window.addEventListener('pageshow',update);
    checks.disabled=false;
    update();
  }
})();
/* Each arm has twenty strips. The filled count comes from the study table. */
(() => {
  const chart = document.querySelector('[data-ratings]');
  if (!chart) return;
  const tabs = chart.querySelector('.ticks');
  const controls = [...tabs.querySelectorAll('button')];
  const groups = [0,1].map(i => ({
    output: chart.querySelector('[data-val="'+i+'"]'),
    strips: [...chart.querySelectorAll('.arm-'+i+' .strip')]
  }));
  let active = 0;
  function choose(index) {
    active = (index + controls.length) % controls.length;
    const {a,b,title} = controls[active].dataset;
    chart.querySelector('.dial-title').textContent=title;
    chart.querySelector('[data-subject]').textContent=title+', ratings of 4 or 5 out of 5.';
    groups.forEach(({output,strips},i) => {
      const count = Number(i ? b : a);
      output.textContent = count;
      strips.forEach((item,j)=>item.classList.toggle('lit',j<count));
    });
    controls.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===active)));
  }
  controls.forEach((button,i)=>button.addEventListener('click',()=>choose(i)));
  for(const step of chart.querySelectorAll('[data-spin]')) {
    step.addEventListener('click',()=>choose(active+Number(step.dataset.spin)));
    step.hidden = false;
  }
  tabs.hidden=false;
})();
