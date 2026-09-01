import { DRAW_CALL_CEILING, LIGHT_CEILING, MIN_FRAMES, BOOT_TIMEOUT } from './smoke-limits.mjs';

/* El guión de la prueba: los primeros minutos de partida, paso a paso. Cada
   paso comprueba una cosa y explica en su mensaje qué significa que falle.
   La fontanería (servidor, navegador, informe) está en smoke.mjs. */
export async function playFirstMinutes({ page, server, snapshot, visible, step }) {
  await step('el juego arranca y expone el arnés', async () => {
    // ?harness=1: sin eso el juego no publica la ventana de diagnóstico
    await page.goto(`${server.url}?harness=1`, { waitUntil: 'load', timeout: BOOT_TIMEOUT });
    await page.waitForFunction(() => Boolean(window.__harness), null, { timeout: BOOT_TIMEOUT });
    const info = await snapshot();
    if (!info) throw new Error('window.__harness no devolvió datos');
    /* Cada luz puntual añade un bucle al shader de CADA material: pasado el
       presupuesto los cuadros se desploman sin que nada dé error. */
    if (info.lights > LIGHT_CEILING) {
      throw new Error(`${info.lights} luces en escena (techo ${LIGHT_CEILING}): usa material emisivo + bloom`);
    }
    return `${info.objects} objetos en escena, ${info.lights} luces`;
  });

  await step('la pantalla de carga desaparece y sale la portada', async () => {
    await page.waitForSelector('#gate.show', { timeout: BOOT_TIMEOUT });
    if (await visible('#loading')) throw new Error('#loading sigue tapando la pantalla');
  });

  await step('WebGL crea el canvas del juego', async () => {
    const size = await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      return canvas ? { w: canvas.width, h: canvas.height } : null;
    });
    if (!size) throw new Error('no hay canvas: el contexto WebGL no se creó');
    if (size.w < 100 || size.h < 100) throw new Error(`canvas de ${size.w}x${size.h}`);
    return `${size.w}x${size.h} interno`;
  });

  await step('la escena se dibuja de verdad', async () => {
    /* Se mide dos veces y vale la mejor: el render por software comparte CPU
       con lo que haya corriendo, y un arnés que falla porque la máquina está
       ocupada deja de ser creíble en dos días. */
    let frames = 0;
    let after;
    for (let intento = 0; intento < 2 && frames < MIN_FRAMES; intento++) {
      const before = await snapshot();
      await page.waitForTimeout(1200);
      after = await snapshot();
      frames = Math.max(frames, after.frames - before.frames);
    }
    if (frames <= 0) throw new Error('el bucle de render no avanza');
    if (frames < MIN_FRAMES) {
      throw new Error(`sólo ${frames} cuadros en 1,2 s con la escena quieta: algo hundió el rendimiento`);
    }
    if (after.drawCalls < 20) throw new Error(`sólo ${after.drawCalls} draw calls: la escena está vacía`);
    if (after.triangles < 5000) throw new Error(`sólo ${after.triangles} triángulos: falta geometría`);
    /* Techo de rendimiento: cada draw call es una llamada al driver. Si un
       cambio los dispara, el juego se arrastra en máquinas modestas. */
    if (after.drawCalls > DRAW_CALL_CEILING) {
      throw new Error(`${after.drawCalls} draw calls (techo ${DRAW_CALL_CEILING}): agrupa en InstancedMesh`);
    }
    return `${frames} cuadros en 1,2 s · ${after.drawCalls} draw calls y ${after.triangles} triángulos por cuadro`;
  });

  /* El viewmodel (la mano) va en MeshBasicMaterial sin luz: si alguien le
     quita la textura, vuelve a color liso y el juego lo aguanta sin error. */
  await step('la mano y las herramientas llevan textura', async () => {
    const info = await page.evaluate(() => window.__harness.debug.vmInfo());
    const missing = ['scythe', 'hoe', 'pouch'].filter((name) => !info.tools.includes(name));
    if (missing.length) throw new Error(`faltan herramientas en la mano: ${missing.join(', ')}`);
    const plain = info.meshes.filter((hasMap) => !hasMap).length;
    if (plain) throw new Error(`${plain} malla(s) del viewmodel sin textura`);
    return `${info.meshes.length} mallas del viewmodel con textura`;
  });

  await step('al empezar la partida sale la bienvenida', async () => {
    await page.click('#gate');
    await page.waitForSelector('#welcome.show', { timeout: 10_000 });
    const title = (await page.locator('#wcT').textContent()).trim();
    if (!title) throw new Error('la bienvenida salió sin título');
    return `bienvenida: "${title}"`;
  });

  await step('la bienvenida ofrece empezar la guía o saltarla', async () => {
    const go = (await page.locator('#wcGo').textContent()).trim();
    const skip = (await page.locator('#wcSkip').textContent()).trim();
    if (!go || !skip) throw new Error(`botones de la bienvenida: "${go}" / "${skip}"`);
    return `"${go}" · "${skip}"`;
  });

  /* Se salta la guía para jugar los primeros minutos como siempre; la secuencia
     reactiva de la guía se comprueba aparte en tests/coach.test.mjs. Saltarla
     cierra el onboarding y deja que llegue la primera carta del Rey. */
  await step('saltar la guía cierra la bienvenida y devuelve el control', async () => {
    await page.click('#wcSkip');
    await page.waitForSelector('#welcome.show', { state: 'hidden', timeout: 5000 })
      .catch(() => { throw new Error('la bienvenida sigue tapando la pantalla'); });
    const info = await snapshot();
    if (info.welcomeOpen) throw new Error('el juego se quedó con la bienvenida abierta');
    /* El control vuelve por el evento de pointer lock, que es asíncrono. */
    await page.waitForFunction(() => window.__harness.snapshot().playing, null, { timeout: 5000 })
      .catch(() => { throw new Error('al saltar la guía la partida no arrancó'); });
  });

  await step('el HUD muestra el oro', async () => {
    const coins = (await page.locator('#hCoins').textContent()).trim();
    if (!/^\d+$/.test(coins)) throw new Error(`#hCoins dice "${coins}"`);
    return `${coins} de oro`;
  });

  /* La carta es donde el Rey da el objetivo: si no llega o no se puede cerrar,
     el jugador se queda sin saber qué hacer o directamente sin control. */
  await step('la carta del Rey llega y se puede cerrar', async () => {
    await page.waitForSelector('#letter.show', { timeout: 15_000 });
    const goal = (await page.locator('#ltGoal').textContent()).trim();
    await page.click('#ltClose');
    await page.waitForFunction(() => !window.__harness.snapshot().letterOpen, null, { timeout: 5000 });
    /* El estado interno no basta: si la carta se queda pintada encima, tapa
       media pantalla y se come los clics del resto de la prueba. */
    await page.waitForSelector('#letter.show', { state: 'hidden', timeout: 5000 })
      .catch(() => { throw new Error('la carta sigue tapando la pantalla aunque el juego la dé por cerrada'); });
    await page.waitForSelector('#boss.show', { timeout: 5000 });
    return goal;
  });

  /* Sin poder apuntar al suelo no hay juego: es el gesto de todo el bucle. */
  await step('el jugador puede mirar al suelo y apuntar a una parcela', async () => {
    for (let i = 0; i < 12; i++) {
      await page.mouse.move(640, 360 + i * 30);
      if ((await snapshot()).aimingTile) return 'parcela bajo el punto de mira';
      await page.waitForTimeout(120);
    }
    throw new Error('mirando abajo no se apunta a ninguna parcela');
  });

  /* Arar es la primera acción del juego y la que enseña el tutorial. */
  await step('mantener el clic ara la parcela apuntada', async () => {
    await page.evaluate(() => { window.__harness.debug.addCoins(200); window.__harness.debug.focusFarm(); });
    await page.waitForTimeout(300);
    const before = await snapshot();
    if (before.aimingState !== 'untreated') throw new Error(`la parcela apuntada está "${before.aimingState}"`);
    await page.mouse.down();
    await page.waitForTimeout(500);
    await page.mouse.up();
    const after = await snapshot();
    if (after.aimingState !== 'tilled') throw new Error(`tras arar sigue en "${after.aimingState}"`);
    if (after.coins >= before.coins) throw new Error('arar no cobró nada');
    return `arada por ${before.coins - after.coins} de oro`;
  });

  await step('se compra una máquina en el taller y se coloca en la granja', async () => {
    await page.keyboard.press('e');
    await page.waitForSelector('#catalog.show', { timeout: 5000 });
    await page.click('#machShop .item');
    await page.waitForFunction(() => window.__harness.snapshot().placing, null, { timeout: 5000 });
    // el taller se cierra y el puntero vuelve a capturarse: sin eso el clic se ignora
    await page.waitForFunction(() => window.__harness.snapshot().playing, null, { timeout: 5000 });
    /* Con el puntero capturado, mover el ratón gira la cámara: por eso se
       recoloca la vista y se pulsa sin desplazar. */
    await page.evaluate(() => window.__harness.debug.focusFarm());
    await page.waitForTimeout(200);
    const before = await snapshot();
    await page.mouse.down();
    await page.waitForTimeout(120);
    await page.mouse.up();
    await page.waitForTimeout(400);
    const after = await snapshot();
    if (after.machines !== before.machines + 1) throw new Error('el clic no dejó la máquina puesta');
    if (after.coins >= before.coins) throw new Error('la máquina no se cobró');
    return `${after.machines} máquina puesta por ${before.coins - after.coins} de oro`;
  });

  /* La primera cosechadora dispara el relato que explica cómo funciona todo. */
  await step('la primera cosechadora cuenta su historia y devuelve el control', async () => {
    await page.waitForSelector('#story.show', { timeout: 5000 });
    const title = (await page.locator('#stT').textContent()).trim();
    await page.click('#stClose');
    await page.waitForFunction(() => window.__harness.snapshot().playing, null, { timeout: 5000 });
    return `"${title}"`;
  });

  /* El guardado de la cosechadora es el corazón del rework de producción: si
     no se llena, la máquina trabaja para nadie. Se madura el campo por el
     arnés porque esperar el crecimiento real haría la prueba lenta y frágil.
     La cosechadora guarda el trigo dentro hasta que una cinta lo saque: no
     tira nada al suelo. */
  await step('la cosechadora guarda lo recogido hasta que una cinta lo saque', async () => {
    await page.evaluate(() => window.__harness.debug.ripen());
    await page.waitForFunction(() => window.__harness.snapshot().deposito > 0, null, { timeout: 10_000 })
      .catch(() => { throw new Error('con el campo maduro, la cosechadora sigue vacía'); });
    return `${(await snapshot()).deposito} de trigo guardado en la cosechadora`;
  });

  /* La cinta se desbloquea con la primera cosechadora. Se colocan dos: la
     prueba de desarmar se comerá la que quede bajo el punto de mira y la otra
     sobrevive hasta la captura, donde se ve con el estilo del juego. */
  await step('la cinta se compra en el taller y se coloca en la granja', async () => {
    for (const yawOff of [0.8, -0.8]) {
      await page.keyboard.press('e');
      await page.waitForSelector('#catalog.show', { timeout: 5000 });
      // texto exacto: "Cinta" a secas también aparece dentro de otras fichas
      await page.locator('#machShop .item').filter({ has: page.locator('b:text-is("Cinta")') }).click();
      await page.waitForFunction(() => window.__harness.snapshot().placing === 'cinta', null, { timeout: 5000 });
      await page.waitForFunction(() => window.__harness.snapshot().playing, null, { timeout: 5000 });
      /* focusFarm con desvío: un cuadro vecino libre, sin adivinar píxeles. */
      await page.evaluate((off) => window.__harness.debug.focusFarm(off), yawOff);
      await page.waitForTimeout(250);
      const before = await snapshot();
      await page.mouse.down(); await page.waitForTimeout(120); await page.mouse.up();
      await page.waitForTimeout(300);
      const after = await snapshot();
      if (after.machines !== before.machines + 1) throw new Error('el clic no dejó la cinta puesta');
      if (after.coins >= before.coins) throw new Error('la cinta no se cobró');
    }
    /* La cinta se queda en la mano (trazo en cadena): se suelta con el clic
       derecho antes de comprobar que la colocada se puede apuntar. */
    await page.waitForFunction(() => window.__harness.snapshot().placing === 'cinta', null, { timeout: 5000 })
      .catch(() => { throw new Error('tras colocar, la cinta tendría que seguir en la mano (trazo en cadena)'); });
    await page.mouse.down({ button: 'right' });
    await page.waitForTimeout(80);
    await page.mouse.up({ button: 'right' });
    await page.waitForFunction(() => !window.__harness.snapshot().placing, null, { timeout: 5000 })
      .catch(() => { throw new Error('el clic derecho no soltó la cinta de la mano'); });
    await page.waitForFunction(() => window.__harness.snapshot().aimingMachine, null, { timeout: 5000 })
      .catch(() => { throw new Error('la cinta colocada no se puede apuntar'); });
    return 'dos cintas colocadas en cadena, sueltas con el clic derecho y apuntables';
  });

  /* El momento del rework: una línea completa montada por el arnés en cuadros
     conocidos. Cuando el primer trigo llega solo a la carreta, el juego lo
     celebra con su relato — y ese relato es la prueba. */
  await step('el trigo viaja solo y se reparte entre dos molinos', async () => {
    /* cosechadora → cinta → repartidor → dos ramas con molino → se juntan
       empujando de costado a una cinta normal (el embudo se retiró en la
       historia 17) → granero → carreta: la línea de referencia del rework.
       Rotaciones: 0 = norte, π/2 = oeste, π = sur, -π/2 = este. */
    const built = await page.evaluate(() => {
      const build = window.__harness.debug.build;
      const N = 0, E = -Math.PI / 2, O = Math.PI / 2;
      return [build('harvester', 4, 9, N), build('cinta', 4, 8, N), build('repartidor', 4, 7, N),
        build('cinta', 3, 7, N), build('cinta', 5, 7, N),
        build('cinta', 3, 6, N), build('cinta', 5, 6, N),
        build('mill', 3, 5, N), build('mill', 5, 5, N),
        build('cinta', 3, 4, E), build('cinta', 5, 4, O),
        build('cinta', 4, 4, N), build('cinta', 4, 3, N),
        build('granero', 4, 2, N), build('cinta', 4, 1, N), build('carreta', 4, 0, N),
        build('gallinero', 6, 12, N),   // el corral, a la vista de la captura
        build('cinta', 6, 13, N), build('cinta', 6, 11, N),   // sus cintas de trigo y de huevos
        /* la pastelería con sus tres líneas convergiendo, a la vista */
        build('pasteleria', 2, 12, N), build('cinta', 2, 13, N),
        build('cinta', 1, 12, E), build('cinta', 3, 12, O), build('cinta', 2, 11, N)];
    });
    if (built.some((ok) => !ok)) throw new Error(`no se pudo montar la línea: ${JSON.stringify(built)}`);
    await page.evaluate(() => window.__harness.debug.ripen());
    /* Con render por software el tiempo de juego corre a un cuarto del real:
       una línea de ~10 tics necesita minuto y medio de margen. */
    await page.waitForSelector('#story.show', { timeout: 90_000 })
      .catch(() => { throw new Error('el trigo no llegó: no salió el relato de la primera línea'); });
    const title = (await page.locator('#stT').textContent()).trim();
    await page.click('#stClose');
    await page.waitForFunction(() => window.__harness.snapshot().playing, null, { timeout: 5000 });
    return `"${title}"`;
  });

  /* La panadería nueva se ve y se juega: se corta el paso a la cinta de harina
     del molino (3,4), hornea pan por el oeste y una hilera de cintas se lo
     lleva. El pan tarda 6 s (60/10 por minuto); con margen para el render. */
  await step('la panadería hornea y los duendes trabajan', async () => {
    const built = await page.evaluate(() => {
      const build = window.__harness.debug.build;
      return [build('bakery', 2, 4, Math.PI / 2), build('cinta', 1, 4, 0),
        build('cinta', 1, 3, 0), build('cinta', 1, 2, 0),
        build('cinta', 1, 1, 0), build('cinta', 1, 0, 0)];
    });
    if (built.some((ok) => !ok)) throw new Error(`la panadería no se pudo montar: ${JSON.stringify(built)}`);
    await page.evaluate(() => window.__harness.debug.ripen());
    await page.waitForFunction(() => {
      const b = window.__harness.debug.machina(2, 4);
      const out = window.__harness.debug.cinta(1, 4);
      return b && (b.fuera > 0 || (out && out.kind === 'pan'));
    }, null, { timeout: 40_000 }).catch(() => { throw new Error('la panadería no horneó ningún pan'); });
    /* Mientras hornea, el cuadro del duende cambia: la animación es la prueba.
       Se muestrean varias poses; con el horno en marcha deben verse al menos
       dos distintas. */
    const visto = new Set();
    for (let k = 0; k < 8; k++) {
      const b = await page.evaluate(() => window.__harness.debug.machina(2, 4));
      if (b && b.cuadro.length) visto.add(b.cuadro.join(','));
      await page.waitForTimeout(450);
    }
    if (visto.size < 2) throw new Error(`los duendes no animan: ${[...visto].join(' | ') || 'sin duendes'}`);
    return `pan al horno y duendes en marcha (${visto.size} poses distintas)`;
  });

  /* La pastelería nueva es la de la historia 18: registra sus dos pasteleros
     en el arnés (cuadro con dos entradas). La animación en marcha se ve en la
     captura dedicada; aquí se afirma que el montaje quedó enganchado. */
  await step('la pastelería registra sus dos pasteleros', async () => {
    const p = await page.evaluate(() => window.__harness.debug.machina(2, 12));
    if (!p || p.type !== 'pasteleria') throw new Error(`sin pastelería en (2,12): ${JSON.stringify(p)}`);
    if (p.cuadro.length !== 2) throw new Error(`la pastelería debería llevar 2 pasteleros, lleva ${p.cuadro.length}`);
    return `pastelería con ${p.cuadro.length} pasteleros en escena`;
  });

  /* Por si llegara la carta del Rey en mitad de la prueba: se despacha antes
     de seguir. Ya no caduca por tiempo, pero si el jugador cumple la entrega,
     la siguiente carta llega sola. */
  const cerrarCarta = async () => {
    if (await visible('#letter.show')) {
      await page.click('#ltClose');
      await page.waitForFunction(() => window.__harness.snapshot().playing, null, { timeout: 5000 }).catch(() => {});
    }
  };

  await step('desarmar una máquina devuelve el oro', async () => {
    await cerrarCarta();
    /* Se vuelve a mirar a la cosechadora, y se espera a que la mira DIGA
       cosechadora: pulsar antes de que el juego reapunte fija la presa del
       desarme a la máquina del cuadro anterior y el gesto se cancela solo. */
    await page.evaluate(() => window.__harness.debug.focusFarm());
    await page.waitForFunction(() => window.__harness.snapshot().aimingType === 'harvester', null, { timeout: 5000 })
      .catch(() => { throw new Error('la cosechadora no queda bajo el punto de mira'); });
    const before = await snapshot();
    await page.mouse.down({ button: 'right' });
    /* El progreso se acumula por cuadro, y con render por software el navegador
       da pocos cuadros: se espera al resultado, no a un reloj. */
    await page.waitForFunction((n) => window.__harness.snapshot().machines < n, before.machines, { timeout: 15_000 })
      .catch(() => {});
    await page.mouse.up({ button: 'right' });
    const after = await snapshot();
    if (after.machines !== before.machines - 1) throw new Error('mantener el clic derecho no la desarmó');
    if (after.coins <= before.coins) throw new Error('no devolvió el oro');
    return `devueltos ${after.coins - before.coins} de oro`;
  });

  await step('E abre y cierra el taller', async () => {
    await cerrarCarta();
    await page.keyboard.press('e');
    await page.waitForSelector('#catalog.show', { timeout: 5000 });
    const items = await page.locator('#machShop .item').count();
    if (items < 1) throw new Error('el taller salió sin máquinas');
    await page.click('#catClose');
    if (await visible('#catalog.show')) throw new Error('el taller no se cerró');
    return `${items} máquina(s) en venta`;
  });

  /* La pausa congela al jugador, no a la granja (historia 26). La vara es una
     cosechadora nueva, lejos y sin cinta de salida: su guardado empieza en
     cero y sólo crece si la simulación corre con el taller abierto — la línea
     vieja no sirve de vara porque a estas alturas ya está saturada. */
  await step('la granja sigue trabajando con el taller abierto', async () => {
    await page.keyboard.press('e');
    await page.waitForSelector('#catalog.show', { timeout: 5000 });
    const built = await page.evaluate(() => window.__harness.debug.build('harvester', 12, 12, 0));
    if (!built) throw new Error('no se pudo poner la cosechadora de la vara en (12,12)');
    const before = await snapshot();
    if (before.playing) throw new Error('con el taller abierto el jugador tendría que estar pausado');
    await page.evaluate(() => window.__harness.debug.ripen());
    await page.waitForFunction((piso) => {
      const s = window.__harness.snapshot();
      return !s.playing && s.deposito + s.pila > piso;
    }, before.deposito + before.pila, { timeout: 20_000 })
      .catch(() => { throw new Error('con el taller abierto la cosechadora no recogió nada: la granja se paró'); });
    await page.click('#catClose');
    if (await visible('#catalog.show')) throw new Error('el taller no se cerró');
    const after = await snapshot();
    return `lo recogido pasó de ${before.deposito + before.pila} a ${after.deposito + after.pila} en pausa`;
  });

  /* El guardado automático (historia 25): se fuerza la foto por el arnés (el
     reloj de CFG.autoguardado tardaría) y se recarga la pestaña de verdad. La
     partida tiene que volver entera; aquí se afirman el oro y las máquinas,
     que ya arrastran campo, cintas e interiores (los contratos finos están en
     tests/guardado.test.mjs). */
  await step('la partida guardada sobrevive a la recarga', async () => {
    const before = await snapshot();
    await page.evaluate(() => window.__harness.debug.guardar());
    await page.goto(`${server.url}?harness=1`, { waitUntil: 'load', timeout: BOOT_TIMEOUT });
    await page.waitForFunction(() => Boolean(window.__harness), null, { timeout: BOOT_TIMEOUT });
    const after = await snapshot();
    if (after.coins !== before.coins) throw new Error(`el oro no volvió: ${before.coins} → ${after.coins}`);
    if (after.machines !== before.machines) {
      throw new Error(`las máquinas no volvieron: ${before.machines} → ${after.machines}`);
    }
    if (after.manos !== before.manos) throw new Error(`las manos no volvieron: ${before.manos} → ${after.manos}`);
    /* Se limpia el guardado y se vuelve a entrar: el tutorial ya está visto,
       así que el clic en la portada devuelve el control directo — y las
       capturas del final enseñan la granja restaurada, no el menú. */
    await page.evaluate(() => window.__harness.debug.borrarGuardado());
    await page.waitForSelector('#gate.show', { timeout: BOOT_TIMEOUT });
    await page.click('#gate');
    await page.waitForFunction(() => window.__harness.snapshot().playing, null, { timeout: 10_000 })
      .catch(() => { throw new Error('tras recargar, el clic en la portada no devolvió el control'); });
    return `${after.coins} de oro y ${after.machines} máquinas tras recargar`;
  });
}
