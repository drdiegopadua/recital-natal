/* =========================================================
   Recital de Natal — ligação em tempo real (Supabase Realtime)
   Usado pela apresentação, pelos overlays e pelo app de controle.
   Mensagens trafegam por "broadcast" num canal; nada é gravado no banco.
   ========================================================= */
(function () {
  const SUPABASE_URL = 'https://syzqaxqwzgcjompqlhjg.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_csL0JsrIatdgCivnI6L58A_T9jFbGQS';
  const params = new URLSearchParams(location.search);
  const SALA = params.get('sala') || 'recital-natal-2026';

  const handlers = {};
  let channel = null, ready = false, queue = [], statusFn = () => {}, presenceFn = null, myPresence = null;

  function emit(evt, payload) { (handlers[evt] || []).forEach(fn => { try { fn(payload || {}); } catch (e) { console.error(e); } }); }

  function connect() {
    if (!window.supabase) { statusFn('erro'); setTimeout(connect, 3000); return; }
    const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
      realtime: { params: { eventsPerSecond: 30 } }
    });
    channel = client.channel('icm-' + SALA, { config: { broadcast: { self: false }, presence: { key: (myPresence && myPresence.id) || ('c' + Math.random().toString(36).slice(2)) } } });
    channel.on('broadcast', { event: 'msg' }, ({ payload }) => emit(payload.t, payload.d));
    channel.on('presence', { event: 'sync' }, () => { if (presenceFn) presenceFn(channel.presenceState()); });
    channel.subscribe(async (st) => {
      if (st === 'SUBSCRIBED') {
        ready = true; statusFn('online');
        if (myPresence) { try { await channel.track(myPresence); } catch (e) {} }
        const q = queue; queue = []; q.forEach(m => send(m.t, m.d));
        emit('_conectado', {});
      } else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED') {
        ready = false; statusFn('offline');
      }
    });
  }

  function send(t, d) {
    if (!ready || !channel) { queue.push({ t, d }); return; }
    channel.send({ type: 'broadcast', event: 'msg', payload: { t, d: d || {} } });
  }

  window.RT = {
    sala: SALA,
    on(evt, fn) { (handlers[evt] = handlers[evt] || []).push(fn); return this; },
    send,
    onStatus(fn) { statusFn = fn; return this; },
    onPresence(fn) { presenceFn = fn; return this; },
    // identifica quem está conectado (ex.: { id:'overlay-logo', tipo:'overlay', nome:'Logo' })
    presenca(info) { myPresence = info; if (ready && channel) channel.track(info); return this; },
    start() { connect(); return this; }
  };

  // reconecta quando a aba volta a ficar visível (celular bloqueado, etc.)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && channel && !ready) { try { channel.unsubscribe(); } catch (e) {} connect(); }
  });
})();
