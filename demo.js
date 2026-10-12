let counter = 0;
const messages = document.querySelector('#messages');
const topics = ['A good idea starts with a question.','This is the detail you will want to revisit.','The conversation takes a different direction.','A checkpoint keeps the important bit close.','More context, without losing your place.'];
function message() {
  const id = ++counter; const article = document.createElement('article');
  article.dataset.messageId = 'demo-message-'+id;
  const small = document.createElement('small'); small.textContent = (id % 2 ? 'YOU' : 'ASSISTANT')+' / MESSAGE '+id;
  const h2 = document.createElement('h2'); h2.textContent = topics[(id-1)%topics.length];
  const p = document.createElement('p'); p.textContent = 'Message '+id+': imagine this passage in a long chat. You can mark this sentence, continue reading, and find this same passage after more messages arrive. Checkpointer looks for the content at its current position.';
  article.append(small,h2,p); return article;
}
document.querySelector('#append').onclick = () => {for(let i=0;i<10;i++) messages.append(message());};
document.querySelector('#prepend').onclick = () => {for(let i=0;i<5;i++) messages.prepend(message());};
document.querySelector('#replace').onclick = () => {messages.innerHTML = messages.innerHTML;};
for(let i=0;i<20;i++) messages.append(message());
