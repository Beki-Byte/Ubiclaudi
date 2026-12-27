// Datenspeicher: ein Eintrag pro Sache, gebündelt nach Tag.
// Lokal sofort, in die Cloud (falls vorhanden) im Hintergrund, optional verschlüsselt.
//
// Rohform eines Eintrags:  { id, u, k, d }  offen
//                          { id, u, e }     verschlüsselt (Art und Inhalt)
//                          { id, u, x: 1 }  gelöscht

const enc = new TextEncoder();
const dec = new TextDecoder();
export const b64 = (buf) => {
  let s = '';
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s);
};
export const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export const dayKey = (t = Date.now()) => {
  const d = new Date(t);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const bucketOf = (id) => id.split('_')[0];
const PREFIX = 'anl:b:';
const ITER = 310_000;

export class MemoryLocal {
  constructor() { this.m = new Map(); }
  keys() { return [...this.m.keys()]; }
  get(k) { return this.m.has(k) ? this.m.get(k) : null; }
  set(k, v) { this.m.set(k, v); }
  del(k) { this.m.delete(k); }
}

export class BrowserLocal {
  constructor(ls) { this.ls = ls; }
  keys() { return Object.keys(this.ls); }
  get(k) { return this.ls.getItem(k); }
  set(k, v) { this.ls.setItem(k, v); }
  del(k) { this.ls.removeItem(k); }
}

export function openLocal() {
  try {
    const ls = globalThis.localStorage;
    ls.setItem('anl:probe', '1');
    ls.removeItem('anl:probe');
    return new BrowserLocal(ls);
  } catch {
    return new MemoryLocal();
  }
}

export class Store {
  constructor(local = new MemoryLocal(), { now = Date.now, iterations = ITER } = {}) {
    this.local = local;
    this.now = now;
    this.iterations = iterations;
    this.raw = new Map();
    this.items = new Map();
    this.listeners = new Set();
    this.key = null;        // CryptoKey, nur im Arbeitsspeicher
    this.lock = null;       // { salt, iv, wrapped }
    this.cloud = null;
    this.dirty = new Set();
    this.chain = Promise.resolve();
    this.localOk = !(local instanceof MemoryLocal);
    this.lastU = 0;
  }

  get locked() { return !!this.lock && !this.key; }

  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit(what) { for (const fn of this.listeners) fn(what); }

  // Arbeitsschritte strikt nacheinander, damit nie zwei Fassungen gegeneinander schreiben.
  run(fn) {
    const p = this.chain.then(fn);
    this.chain = p.catch(() => {});
    return p;
  }
  idle() { return this.chain; }

  stamp() {
    this.lastU = Math.max(this.now(), this.lastU + 1);
    return this.lastU;
  }

  async load() {
    return this.run(async () => {
      const buckets = [];
      for (const k of this.local.keys()) {
        if (!k.startsWith(PREFIX)) continue;
        try { buckets.push([k.slice(PREFIX.length), JSON.parse(this.local.get(k))]); } catch { /* beschädigter Tag: Rest trotzdem laden */ }
      }
      buckets.sort((a) => (a[0] === 'meta' ? -1 : 1));
      for (const [, recs] of buckets) await this.absorb(recs, false);
      this.emit('load');
    });
  }

  // --- Lesen ---
  all(kind) {
    const out = [];
    for (const it of this.items.values()) if (it.k === kind) out.push(it);
    return out.sort((a, b) => a.d.t - b.d.t);
  }
  get(id) { return this.items.get(id) || null; }
  one(name) { return this.items.get(`meta_${name}`)?.d || null; }

  // --- Schreiben ---
  add(kind, data = {}) {
    const t = data.t ?? this.now();
    const rnd = b64(globalThis.crypto.getRandomValues(new Uint8Array(9))).replace(/\W/g, 'x');
    return this.write(`${dayKey(t)}_${rnd}`, kind, { ...data, t });
  }
  patch(id, data) {
    const it = this.items.get(id);
    if (!it) return null;
    return this.write(id, it.k, { ...it.d, ...data });
  }
  setOne(name, data) {
    return this.write(`meta_${name}`, 'one', { ...(this.one(name) || {}), ...data });
  }
  write(id, k, d) {
    if (this.locked) throw new Error('gesperrt');
    const it = { id, k, d, u: this.stamp() };
    this.items.set(id, it);
    this.emit('change');
    this.run(async () => {
      if (this.items.get(id) !== it) return;         // schon überholt
      this.raw.set(id, await this.seal(it));
      this.saveBucket(bucketOf(id), true);
    });
    return it;
  }
  remove(id) {
    const u = this.stamp();
    this.items.delete(id);
    this.emit('change');
    this.run(async () => {
      this.raw.set(id, { id, u, x: 1 });
      this.saveBucket(bucketOf(id), true);
    });
  }

  bucket(name) {
    const out = {};
    for (const r of this.raw.values()) if (bucketOf(r.id) === name) out[r.id] = r;
    return out;
  }
  saveBucket(name, push) {
    try { this.local.set(PREFIX + name, JSON.stringify(this.bucket(name))); this.localOk = !(this.local instanceof MemoryLocal); }
    catch { this.localOk = false; this.emit('storage'); }
    if (push) { this.dirty.add(name); this.push(); }
  }

  // --- Zusammenführen ---
  async absorb(recs, save) {
    let changed = false;
    const touched = new Set();
    for (const r of Object.values(recs || {})) {
      if (!r || typeof r.id !== 'string' || typeof r.u !== 'number') continue;
      const mine = this.raw.get(r.id);
      if (mine && mine.u >= r.u) continue;
      const pending = this.items.get(r.id);
      if (pending && pending.u > r.u) continue;
      this.raw.set(r.id, r);
      this.lastU = Math.max(this.lastU, Math.min(r.u, this.now() + 60_000));
      changed = true;
      touched.add(bucketOf(r.id));
      if (r.id === 'meta_lock') { await this.takeLock(r); continue; }
      await this.openRec(r);
    }
    if (save) for (const b of touched) this.saveBucket(b, false);
    return changed;
  }
  async openRec(r) {
    if (r.x) { this.items.delete(r.id); return; }
    if (r.e) {
      if (!this.key) { this.items.delete(r.id); return; }
      try {
        const [iv, data] = r.e.split('.').map(unb64);
        const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(r.id) }, this.key, data);
        const { k, d } = JSON.parse(dec.decode(plain));
        this.items.set(r.id, { id: r.id, u: r.u, k, d });
      } catch { this.items.delete(r.id); }
      return;
    }
    if (r.k && r.d) this.items.set(r.id, { id: r.id, u: r.u, k: r.k, d: r.d });
  }
  async seal(it) {
    if (!this.key) return { id: it.id, u: it.u, k: it.k, d: it.d };
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(it.id) }, this.key, enc.encode(JSON.stringify({ k: it.k, d: it.d })));
    return { id: it.id, u: it.u, e: `${b64(iv)}.${b64(data)}` };
  }

  // --- Schloss ---
  async takeLock(r) {
    const next = r.x ? null : r.lock;
    const same = next && this.lock && next.wrapped === this.lock.wrapped;
    this.lock = next || null;
    if (!same) {
      this.key = null;
      if (this.lock) this.items.clear();
      this.emit('lock');
    }
  }
  async wrapKey(pass, salt) {
    const base = await crypto.subtle.importKey('raw', enc.encode(pass.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: this.iterations }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  enableLock(pass) {
    return this.run(async () => {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const master = crypto.getRandomValues(new Uint8Array(32));
      const wrapped = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await this.wrapKey(pass, salt), master);
      this.key = await crypto.subtle.importKey('raw', master, 'AES-GCM', false, ['encrypt', 'decrypt']);
      this.lock = { salt: b64(salt), iv: b64(iv), wrapped: b64(wrapped) };
      this.raw.set('meta_lock', { id: 'meta_lock', u: this.stamp(), lock: this.lock });
      await this.resealAll();
      this.emit('lock');
    });
  }
  disableLock() {
    return this.run(async () => {
      if (!this.key) throw new Error('gesperrt');
      this.key = null;
      this.lock = null;
      this.raw.set('meta_lock', { id: 'meta_lock', u: this.stamp(), x: 1 });
      await this.resealAll();
      this.emit('lock');
    });
  }
  async resealAll() {
    const names = new Set(['meta']);
    for (const it of this.items.values()) {
      const next = { ...it, u: this.stamp() };
      this.items.set(it.id, next);
      this.raw.set(it.id, await this.seal(next));
      names.add(bucketOf(it.id));
    }
    this.saveBucket('meta', true);
    for (const n of names) if (n !== 'meta') this.saveBucket(n, true);
  }
  unlock(pass) {
    return this.run(async () => {
      if (!this.lock) return true;
      try {
        const wrap = await this.wrapKey(pass, unb64(this.lock.salt));
        const master = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(this.lock.iv) }, wrap, unb64(this.lock.wrapped));
        this.key = await crypto.subtle.importKey('raw', master, 'AES-GCM', false, ['encrypt', 'decrypt']);
      } catch { return false; }
      for (const r of this.raw.values()) if (r.id !== 'meta_lock') await this.openRec(r);
      // Offene Reste (z. B. vor dem Sperren auf einem anderen Gerät geschrieben) jetzt mit verschließen.
      const plain = [...this.raw.values()].filter((r) => r.k);
      const names = new Set();
      for (const r of plain) {
        const it = { ...this.items.get(r.id), u: this.stamp() };
        this.items.set(r.id, it);
        this.raw.set(r.id, await this.seal(it));
        names.add(bucketOf(r.id));
      }
      for (const n of names) this.saveBucket(n, true);
      this.emit('lock');
      this.emit('change');
      return true;
    });
  }
  relock() {
    if (!this.lock) return;
    this.run(async () => { this.key = null; this.items.clear(); this.emit('lock'); });
  }

  // --- Cloud: { put(name, body), watch(cb) } ---
  connect(cloud) {
    this.cloud = cloud;
    cloud.watch((buckets, settled) => this.run(async () => {
      const names = Object.keys(buckets).sort((a) => (a === 'meta' ? -1 : 1));
      let changed = false;
      for (const n of names) changed = (await this.absorb(buckets[n], true)) || changed;
      if (settled) {
        // Was hier neuer ist als dort, hochladen.
        for (const r of this.raw.values()) {
          const there = buckets[bucketOf(r.id)]?.[r.id];
          if (!there || there.u < r.u) this.dirty.add(bucketOf(r.id));
        }
        this.settled = true;
        this.push();
      }
      if (changed) this.emit('change');
      this.emit('cloud');
    }));
  }
  push() {
    if (!this.cloud || !this.settled || this.pushing || !this.dirty.size) return;
    clearTimeout(this.pushTimer);
    this.pushTimer = setTimeout(async () => {
      this.pushing = true;
      try {
        while (this.dirty.size) {
          const name = this.dirty.has('meta') ? 'meta' : this.dirty.values().next().value;
          this.dirty.delete(name);
          try { await this.cloud.put(name, this.bucket(name)); this.cloudError = null; }
          catch (e) { this.dirty.add(name); this.cloudError = e; break; }
        }
      } finally {
        this.pushing = false;
        this.emit('cloud');
      }
      if (this.dirty.size) { clearTimeout(this.retry); this.retry = setTimeout(() => this.push(), 15_000); }
    }, 400);
  }

  // --- Mitnehmen ---
  export() {
    return { app: 'anlehnen', version: 1, saved: new Date(this.now()).toISOString(), items: [...this.items.values()].map(({ id, u, k, d }) => ({ id, u, k, d })) };
  }
  async import(data) {
    if (data?.app !== 'anlehnen' || !Array.isArray(data.items)) throw new Error('Diese Datei stammt nicht von hier.');
    const ok = data.items.filter((i) => typeof i?.id === 'string' && /^(\d{4}-\d\d-\d\d|meta)_\w+$/.test(i.id) && i.id !== 'meta_lock' && typeof i.k === 'string' && i.d && typeof i.d === 'object');
    let n = 0;
    for (const i of ok) {
      const mine = this.items.get(i.id);
      if (mine && mine.u >= i.u) continue;
      this.write(i.id, i.k, i.d);
      n++;
    }
    await this.idle();
    return n;
  }
  async wipe() {
    return this.run(async () => {
      for (const id of [...this.raw.keys()]) this.raw.set(id, { id, u: this.stamp(), x: 1 });
      this.items.clear();
      this.key = null; this.lock = null;
      const names = new Set([...this.raw.keys()].map(bucketOf));
      for (const n of names) this.saveBucket(n, true);
      this.emit('lock'); this.emit('change');
    });
  }
}

// Cloud-Anbindung, wenn die Seite als Claude-Artefakt läuft.
export async function claudeCloud() {
  const claude = globalThis.claude;
  if (!claude?.use) return null;
  const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
  const id = db && user && (await user.id());
  if (!id) return null;
  const col = db.collection(`data/users/${id}`);
  return {
    put: (name, body) => col.doc(`d-${name}`).set({ r: body }),
    watch: (cb, onError) => col.onSnapshot((snap) => {
      const buckets = {};
      for (const doc of snap.docs) if (doc.id.startsWith('d-')) buckets[doc.id.slice(2)] = doc.data()?.r || {};
      cb(buckets, !snap.metadata.fromCache && !snap.metadata.hasPendingWrites);
    }, onError || (() => {})),
  };
}
