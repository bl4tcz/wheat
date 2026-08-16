const MARGIN = 14;
const CARD_GAP = 18;

/* Tutorial de una sola pasada: resalta un trozo del HUD, lo explica y pasa al
   siguiente. No recorta la pantalla ni bloquea nada: el juego está en pausa
   mientras dura, así que basta con enmarcar y contar. */
export function createTutorial(onDone) {
  const root = document.getElementById('tutorial');
  const box = document.getElementById('tuBox');
  const card = document.getElementById('tuCard');
  const title = document.getElementById('tuTitle');
  const text = document.getElementById('tuText');
  const step = document.getElementById('tuStep');
  const next = document.getElementById('tuNext');
  const skip = document.getElementById('tuSkip');
  let list = [];
  let index = 0;

  function frame(target) {
    const r = target.getBoundingClientRect();
    box.style.left = `${r.left - MARGIN}px`;
    box.style.top = `${r.top - MARGIN}px`;
    box.style.width = `${r.width + MARGIN * 2}px`;
    box.style.height = `${r.height + MARGIN * 2}px`;
    return r;
  }

  function placeCard(r) {
    card.style.left = '0px';
    card.style.top = '0px';
    const c = card.getBoundingClientRect();
    const below = r.bottom + CARD_GAP + c.height < innerHeight - MARGIN;
    const top = below ? r.bottom + CARD_GAP : r.top - CARD_GAP - c.height;
    const left = r.left + r.width / 2 - c.width / 2;
    card.style.left = `${Math.max(MARGIN, Math.min(innerWidth - c.width - MARGIN, left))}px`;
    card.style.top = `${Math.max(MARGIN, Math.min(innerHeight - c.height - MARGIN, top))}px`;
  }

  function render() {
    const current = list[index];
    const target = document.getElementById(current.target);
    if (!target) { advance(); return; }
    const last = index === list.length - 1;
    title.textContent = current.title;
    text.textContent = current.text;
    step.textContent = `${index + 1} / ${list.length}`;
    next.textContent = last ? 'Empezar a trabajar' : 'Siguiente';
    // en el último paso saltar y seguir serían el mismo botón
    skip.style.display = last ? 'none' : '';
    placeCard(frame(target));
  }

  function close() {
    root.classList.remove('show');
    onDone();
  }

  function advance() {
    index++;
    if (index >= list.length) { close(); return; }
    render();
  }

  next.addEventListener('click', advance);
  skip.addEventListener('click', close);

  return {
    run(steps) {
      list = steps;
      index = 0;
      root.classList.add('show');
      render();
    },
  };
}
