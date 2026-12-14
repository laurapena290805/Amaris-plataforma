const { normalizeHistory } = require('../text');

class SessionStore {
  constructor({ ttlMs, maxSessions, maxMessages, now = Date.now }) {
    Object.assign(this, { ttlMs, maxSessions, maxMessages, now });
    this.map = new Map();          
    this.lastPurge = now();
  }

  key(id, agent) { return `${agent}:${id}`; }

  _live(id, agent) {
    this._purgeSometimes();
    const k = this.key(id, agent);
    const e = this.map.get(k);
    if (!e) return null;
    if (this.now() - e.seen > this.ttlMs) { this.map.delete(k); return null; }
    return e;
  }

  has(id, agent) { return this._live(id, agent) !== null; }

  history(id, agent) {
    const e = this._live(id, agent);
    return e ? e.messages.map((m) => ({ ...m })) : [];
  }

  seed(id, agent, rawHistory) {
    if (this.has(id, agent)) return;
    const messages = normalizeHistory(rawHistory, { maxMessages: this.maxMessages, maxChars: 2000 });
    if (messages.length) this._set(id, agent, messages);
  }

  commit(id, agent, userText, assistantText) {
    const e = this._live(id, agent);
    const messages = e ? e.messages : [];
    messages.push({ role: 'user', content: userText }, { role: 'assistant', content: assistantText });
    while (messages.length > this.maxMessages) messages.shift();
    while (messages.length && messages[0].role !== 'user') messages.shift();
    this._set(id, agent, messages);
  }

  clear(id, agent) {
    if (agent) this.map.delete(this.key(id, agent));
    else for (const a of ['amaris', 'lex']) this.map.delete(this.key(id, a));
  }

  sessionCount() {
    this._purgeSometimes();
    return new Set([...this.map.keys()].map((k) => k.slice(k.indexOf(':') + 1))).size;
  }

  _set(id, agent, messages) {
    const k = this.key(id, agent);
    this.map.delete(k);                                   
    this.map.set(k, { messages, seen: this.now() });
    while (this.map.size > this.maxSessions) this.map.delete(this.map.keys().next().value);
  }

  _purgeSometimes() {
    const t = this.now();
    if (t - this.lastPurge < 60_000) return;
    this.lastPurge = t;
    for (const [k, e] of this.map) if (t - e.seen > this.ttlMs) this.map.delete(k);
  }
}

module.exports = { SessionStore };
