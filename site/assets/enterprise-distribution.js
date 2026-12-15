/* Home distribution directory: local image files, progressive rendering, keyboard tabs. */
(function(){
function buildGroups(data){
  const preferred=[5,4,2,1,0,0],featured=[],rest=[];
  data.groups.forEach((group,index)=>{featured.push(...group.items.slice(0,preferred[index]));rest.push(...group.items.slice(preferred[index]));});
  return [{id:'all',title:'全部',items:[...featured,...rest]},...data.groups];
}
function initDirectory(root,data,doc,win){
  if(!root)return;
  const count=root.querySelector('[data-channel-count]');
  if(!data||!Array.isArray(data.groups)){count.textContent='渠道目录暂不可用';return;}
  const tabs=root.querySelector('.dsp-tabs'),panel=root.querySelector('.dsp-panel'),grid=root.querySelector('[data-channel-grid]'),actions=root.querySelector('[data-channel-actions]'),more=root.querySelector('[data-channel-more]'),all=root.querySelector('[data-channel-all]'),collapse=root.querySelector('[data-channel-collapse]');
  const preview=12,step=24,groups=buildGroups(data);
  // Monochrome or low-contrast transparent logos need a neutral backing.
  const contrast=new Set(['a5','a7','a48','a51','a59','a60','a85']);
  let active=0,limit=preview;
  const tabButtons=[];
  const reduceMotion=()=>win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fallback(mark){
    mark.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l12-2v13M9 8l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="18" cy="16" rx="3" ry="2"/></svg>';
  }
  function card(item){
    const article=doc.createElement('article');article.className='dsp-card';article.tabIndex=-1;
    const mark=doc.createElement('span');mark.className='dsp-mark';mark.setAttribute('aria-hidden','true');fallback(mark);
    const label=doc.createElement('div');label.className='dsp-label';
    const name=doc.createElement('strong');name.textContent=item.name;label.appendChild(name);
    if(item.entry||item.consult){const note=doc.createElement('small');note.textContent=item.entry||'交付前需确认';label.appendChild(note)}
    article.append(mark,label);
    const file=data.artworkFiles?.[item.artwork];
    if(!file||!/^a\d+\.(svg|png|jpg)$/.test(file))return article;
    if(contrast.has(item.artwork)||item.spriteOffset!==undefined||item.verticalSprite)mark.classList.add('dsp-contrast');
    const image=doc.createElement('img');image.alt='';image.loading='lazy';image.decoding='async';image.width=36;image.height=36;
    image.addEventListener('error',()=>fallback(mark),{once:true});
    if(item.spriteOffset!==undefined||item.verticalSprite){
      const sprite=doc.createElement('span');sprite.className='dsp-sprite';
      if(item.verticalSprite){image.style.width='36px';image.style.height='180px';image.style.top='-72px';}
      else{image.style.width='396px';image.style.height='36px';image.style.left=-(item.spriteOffset*36)+'px';}
      sprite.appendChild(image);mark.replaceChildren(sprite);
    }else{
      if(item.wideLogo)image.className='dsp-wide';
      mark.replaceChildren(image);
    }
    image.src='/assets/enterprise-dsp/'+file;
    return article;
  }
  function keepTabVisible(button){
    const a=tabs.getBoundingClientRect(),b=button.getBoundingClientRect();
    const left=b.left<a.left?b.left-a.left:b.right>a.right?b.right-a.right:0;
    if(left)tabs.scrollBy({left,behavior:reduceMotion()?'auto':'smooth'});
  }
  function draw(reset=false){
    const group=groups[active],shown=Math.min(limit,group.items.length);
    if(reset)grid.replaceChildren();
    while(grid.children.length>shown)grid.lastElementChild.remove();
    if(grid.children.length<shown)grid.append(...group.items.slice(grid.children.length,shown).map(card));
    count.textContent='已展示 '+shown+' / '+group.items.length+' 项';
    tabButtons.forEach((button,index)=>{button.setAttribute('aria-selected',String(index===active));button.tabIndex=index===active?0:-1;});
    panel.setAttribute('aria-labelledby',tabButtons[active].id);
    panel.removeAttribute('aria-label');
    more.hidden=shown>=group.items.length;
    all.hidden=group.items.length-shown<=step;
    collapse.hidden=shown<=preview;
    actions.hidden=more.hidden&&all.hidden&&collapse.hidden;
    more.querySelector('span').textContent='查看更多渠道（'+Math.max(0,group.items.length-shown)+'）';
    all.textContent='查看全部 '+group.items.length+' 项';
  }
  function select(index,focus=false){
    if(index!==active){active=index;limit=preview;draw(true);}
    const button=tabButtons[index];
    if(focus)button.focus({preventScroll:true});
    keepTabVisible(button);
  }
  groups.forEach((group,index)=>{
    const button=doc.createElement('button');button.type='button';button.id='enterprise-channel-tab-'+group.id;button.setAttribute('role','tab');button.setAttribute('aria-controls','enterprise-channel-panel');
    const text=doc.createElement('span');text.textContent=group.title;const size=doc.createElement('small');size.textContent=String(group.items.length);
    button.append(text,size);button.addEventListener('click',()=>select(index,true));
    button.addEventListener('keydown',event=>{
      let next=index;
      if(event.key==='ArrowRight')next=(index+1)%groups.length;
      else if(event.key==='ArrowLeft')next=(index+groups.length-1)%groups.length;
      else if(event.key==='Home')next=0;
      else if(event.key==='End')next=groups.length-1;
      else return;
      event.preventDefault();select(next,true);
    });
    tabs.appendChild(button);tabButtons.push(button);
  });
  function expand(toAll){
    const previous=grid.children.length;
    limit=toAll?groups[active].items.length:Math.min(groups[active].items.length,limit+step);
    draw();
    const next=grid.children[previous];
    if(next){next.focus({preventScroll:true});next.scrollIntoView({behavior:reduceMotion()?'auto':'smooth',block:'nearest'});}
  }
  more.addEventListener('click',()=>expand(false));
  all.addEventListener('click',()=>expand(true));
  collapse.addEventListener('click',()=>{
    limit=preview;draw();tabButtons[active].focus({preventScroll:true});
    tabs.scrollIntoView({behavior:reduceMotion()?'auto':'smooth',block:'start'});keepTabVisible(tabButtons[active]);
  });
  draw(true);
}
initDirectory(document.querySelector('[data-enterprise-channels]'),window.enterpriseChannelDirectory,document,window);
})();
