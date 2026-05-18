const messages = [
  { ts: new Date('2026-01-06T17:00:00').getTime(), content: 'Today New' },
  { ts: new Date('2026-01-06T10:00:00').getTime(), content: 'Today Old' },
  { ts: new Date('2026-01-05T15:00:00').getTime(), content: 'Yesterday' }
];

const getDateKey = (ts) => new Date(ts).toISOString().split('T')[0];

const items = [];
for (let i = 0; i < messages.length; i++) {
  const currentMsg = messages[i];
  items.push(currentMsg);
  
  const currentDateKey = getDateKey(currentMsg.ts);
  const nextMsg = messages[i+1];
  const nextDateKey = nextMsg ? getDateKey(nextMsg.ts) : null;
  
  if (!nextMsg || currentDateKey !== nextDateKey) {
    items.push({ type: 'divider', date: currentDateKey });
  }
}

console.log('Items Array (Index 0 is bottom):');
items.forEach((item, idx) => console.log(`[${idx}] ${item.type || 'msg'}: ${item.content || item.date}`));

console.log('\nVisually (Top to Bottom):');
for (let i = items.length - 1; i >= 0; i--) {
  const item = items[i];
  console.log(`${item.type === 'divider' ? '--- ' + item.date + ' ---' : '  ' + item.content}`);
}

