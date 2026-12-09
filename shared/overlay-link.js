/* Liga um overlay ao app de controle.
   ligarOverlay('logo', { mostrar(dados), esconder(), visivel() })  */
function ligarOverlay(ID, api) {
  const report = () => RT.send('status', { alvo: ID, visivel: !!api.visivel() });
  RT.presenca({ id: 'overlay-' + ID + '-' + Math.random().toString(36).slice(2, 7), tipo: 'overlay', alvo: ID });
  RT.on('cmd', c => {
    if (c.alvo !== ID && c.alvo !== 'todos') return;
    if (c.acao === 'mostrar') api.mostrar(c.dados || {});
    else if (c.acao === 'esconder') api.esconder();
    setTimeout(report, 150);
  });
  // quando o overlay é (re)carregado, pede ao app o estado atual (ex.: logo fixa ligada)
  RT.on('estado', e => {
    const quer = e && e.overlays && e.overlays[ID];
    if (quer === true && api.persistente && !api.visivel()) api.mostrar({});
    if (quer === false && api.persistente && !api.sempre && api.visivel()) api.esconder();
  });
  RT.on('pergunta', report);
  RT.on('_conectado', () => { RT.send('ola', { alvo: ID }); report(); });
  // avisa o app sempre que o overlay aparece ou some (inclusive quando sai sozinho)
  let last = null;
  setInterval(() => { const v = !!api.visivel(); if (v !== last) { last = v; report(); } }, 300);
  RT.start();
}
