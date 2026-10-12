(async () => {
  const results = [];
  const assert = (condition,label) => { if (!condition) throw new Error(label); results.push('PASS '+label); };
  const fixture = document.querySelector('#fixture');
  const fill = () => { fixture.innerHTML = '<div id="scroller" style="height:320px;overflow:auto"><div style="height:500px"></div><article data-message-id="turn-42"><p id="passage">A specific passage worth returning to after the conversation grows. More details about a stable checkpoint.</p></article><div style="height:1500px"></div></div>'; };
  try {
    fill();
    const A = CheckpointAnchors;
    const saved = A.capture(document.querySelector('#passage'));
    assert(saved.mark.quote.includes('specific passage'),'capture text anchor');
    document.querySelector('#scroller').prepend(Object.assign(document.createElement('div'),{textContent:'New content above the checkpoint.'}));
    document.querySelector('#scroller').lastElementChild.style.height = '3000px';
    let range = A.resolve(saved.mark,saved.range);
    assert(range.startContainer.parentElement.id === 'passage','preserve anchor after growth above and below');
    document.querySelector('article').innerHTML = '<p id="passage">A specific passage worth returning to after the conversation grows. More details about a stable checkpoint.</p>';
    range = A.resolve(saved.mark,saved.range);
    assert(range?.startContainer.parentElement.id === 'passage','recover from replaced DOM using durable anchor');
    A.jump(range,120);
    assert(Math.abs(range.getBoundingClientRect().top-120) < 4,'jump within nested scrolling container');
    document.querySelector('article').removeAttribute('data-message-id');
    document.querySelector('#passage').removeAttribute('id');
    range = A.resolve(saved.mark);
    assert(!!range,'recover when stable attribute disappears');
    fixture.innerHTML = '<p>Repeated identical passage.</p><p>Repeated identical passage.</p>';
    const ambiguous = {quote:'Repeated identical passage.',prefix:'',suffix:'',selector:null};
    assert(A.resolve(ambiguous) === null,'refuse ambiguous duplicate text');
    fixture.innerHTML = '<article data-message-id="first"><p>Repeated identical passage.</p></article><article data-message-id="second"><p>Repeated identical passage.</p></article>';
    const repeated = A.capture(document.querySelector('[data-message-id="second"] p'));
    assert(A.resolve(repeated.mark)?.startContainer.parentElement.parentElement.dataset.messageId === 'second','stable message identity resolves duplicate content');
    fixture.innerHTML = '<p id="whitespace">Before <b>the marked</b> passage with whitespace.</p>';
    const formatted = A.capture(document.querySelector('#whitespace'));
    fixture.innerHTML = '<p id="whitespace">Before   the marked\\n passage with whitespace.</p>'.replace('\\n','\n');
    assert(!!A.resolve(formatted.mark),'resolve across formatting and whitespace changes');
    assert(A.resolve({quote:'This passage no longer exists',selector:null,prefix:'',suffix:''}) === null,'report removed content');
    fill();
    const point = document.createRange(); point.setStart(document.querySelector('#passage').firstChild,35); point.collapse(true);
    const precise = A.capture(document.querySelector('#passage'),point);
    assert(precise.range.toString() === precise.mark.quote,'caret capture maps to text range');
    // Exercise the floating panel against a mock extension bridge.
    const storage = new Map(); const listeners = [];
    window.chrome = {runtime:{
      onMessage:{addListener:listener => listeners.push(listener)},
      async sendMessage(message) {
        let marks = storage.get(message.url) || [];
        if (message.operation === 'add') marks = [...marks,message.mark];
        if (message.operation === 'delete') marks = marks.filter(mark => mark.id !== message.id);
        if (message.operation === 'rename') marks = marks.map(mark => mark.id === message.id ? {...mark,label:message.label} : mark);
        storage.set(message.url,marks); return {marks};
      }
    }};
    await new Promise((resolve,reject) => {
      const script = document.createElement('script'); script.src = '../content.js'; script.onload = resolve; script.onerror = reject; document.body.append(script);
    });
    listeners[0]({type:'checkpoint-open'});
    await new Promise(resolve => setTimeout(resolve,10));
    const panel = document.querySelector('[data-checkpointer-root]').shadowRoot;
    assert(panel.querySelector('.empty') !== null,'open empty checkpoint panel');
    panel.querySelector('#pick').click();
    document.querySelector('#passage').dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:40,clientY:150}));
    await new Promise(resolve => setTimeout(resolve,10));
    assert(panel.querySelectorAll('.mark').length === 1,'pick and save checkpoint through UI');
    panel.querySelector('.tools button').click();
    const input = panel.querySelector('input'); input.value = 'My saved point'; input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
    await new Promise(resolve => setTimeout(resolve,10));
    assert(panel.querySelector('.label').textContent === 'My saved point','rename saved checkpoint');
    panel.querySelector('.jump').click();
    assert(panel.querySelector('.status').textContent.includes('Back at'),'jump from saved checkpoint button');
    panel.querySelectorAll('.tools button')[1].click();
    await new Promise(resolve => setTimeout(resolve,10));
    assert(panel.querySelectorAll('.mark').length === 0,'delete checkpoint from UI');
    panel.querySelector('.close').click();
    assert(document.querySelector('[data-checkpointer-root]').style.display === 'none','close panel');
    document.querySelector('#results').textContent = results.join('\n')+'\nALL PASSED ('+results.length+')';
  } catch(error) { document.querySelector('#results').textContent = results.join('\n')+'\nFAIL '+error.stack; }
})();