// Fixed snapshot, November 2026. Each market and segment combination is
// computed from the same simulated order history, retaining its own denominators.
(() => {
  const byId = id => document.getElementById(id);
  const market = byId('market'), segment = byId('segment');
  const names = Array.from(segment.options, opt => opt.text).slice(1);
  const service = ['A private preview', 'A complementary scent consultation', 'Care and usage advice', 'An appointment to explore the range', 'Review one personal invitation', 'Check relevance before outreach'];
  const eur = n => n.toLocaleString('en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0});
  const number = n => n.toLocaleString('en-GB');
  const rate = ([a,b]) => b ? (100*a/b).toFixed(1)+'%' : '—';
  const ratio = ([a,b]) => number(a)+' of '+number(b);
  const months = 'Dec Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov'.split(' ');
  const el = (tag, txt, cls) => {
    const item = document.createElement(tag);
    if (txt !== undefined) item.textContent = txt;
    if (cls) item.className = cls;
    return item;
  };
  function rows(id, values) {
    const body = byId(id);
    const labels = [...body.closest('table').querySelectorAll('thead th')].map(h => h.textContent);
    body.replaceChildren(...values.map(row => {
      const tr = el('tr');
      for (let i=0; i<row.length; i++) {
        const cell = el(i ? 'td' : 'th',row[i]);
        if (!i) cell.scope = 'row';
        cell.dataset.label = labels[i];
        tr.append(cell);
      }
      return tr;
    }));
  }
  function draw(d) {
    const list = [
      ['Net revenue',eur(d.rev),number(d.n)+' client profiles'],
      ['Active clients',number(d.active),'At least one order'],
      ['12-month retention',rate(d.retention),ratio(d.retention)],
      ['90-day repeat',rate(d.repeat),ratio(d.repeat)],
      ['Average order',d.orders ? eur(d.rev/d.orders) : '—',number(d.orders)+' orders']
    ];
    byId('kpis').replaceChildren(...list.map(([label,figure,note]) => {
      const item = el('div',label);
      item.append(el('strong',figure),el('small',note));
      return item;
    }));
    byId('status').textContent = market.value+' · '+segment.value+' · '+number(d.n)+' simulated profiles';
    const bars = document.querySelector('.trend');
    const peak = Math.max(1,...d.months);
    const choose = (btn, msg) => {
      for (const x of bars.children) x.setAttribute('aria-pressed',String(x===btn));
      byId('trend-value').textContent=msg;
    };
    bars.replaceChildren(...d.months.map((v,i) => {
      const btn = el('button');
      const msg = months[i] + (i?' 2026':' 2025') + ' · ' + eur(v);
      btn.type='button';
      btn.setAttribute('aria-label',msg);
      btn.style.setProperty('--value', (100*v/peak)+'%');
      btn.append(el('span',months[i]));
      btn.addEventListener('click',()=>choose(btn,msg));
      btn.addEventListener('focus',()=>choose(btn,msg));
      return btn;
    }));
    bars.children[Math.max(0,d.months.indexOf(peak))].click();
    const max = Math.max(1,...d.segments.map(r=>r[1]));
    byId('bars').replaceChildren(...d.segments.map(([n,rev],i) => {
      const line = el('div',names[i]);
      const track=el('span');
      track.style.setProperty('--value',(rev/max*100)+'%');
      line.append(track,el('b',eur(rev)));
      return line;
    }));
    const selection = d.segments.map(([n,rev,opt],i)=>[names[i],number(n),eur(rev),number(opt),service[i]]);
    rows('segments',segment.selectedIndex ? [selection[segment.selectedIndex-1]] : selection);
    byId('review').textContent=d.eligible ?
      'Showing '+d.queue.length+' of '+d.eligible+' opted-in clients who are at risk or dormant, ordered by prior-year spending. These are candidates for review only.' :
      'No opted-in clients in this selection meet the at-risk or dormant criteria.';
    byId('worklist').hidden=!d.eligible;
    rows('queue',d.queue.map(([id,market,s,days,prior,cat])=>[id,market,s,days,eur(prior),cat]));
  }
  fetch('return-data.json').then(res=>{
    if (!res.ok) throw Error('Data unavailable');
    return res.json();
  }).then(data => {
    const redraw = () => draw(data[market.selectedIndex][segment.selectedIndex]);
    redraw();
    for (const select of [market,segment]) {
      select.disabled=false;
      select.addEventListener('change',redraw);
    }
    byId('reset').addEventListener('click',()=>{
      market.selectedIndex=segment.selectedIndex=0;
      redraw();
    });
    byId('explorer').hidden=false;
    document.querySelector('.controlset').hidden=false;
  }).catch(()=>{
    byId('status').textContent = 'The interactive data could not load. The full-market summary and complete PDF are available here.';
  });
})();
