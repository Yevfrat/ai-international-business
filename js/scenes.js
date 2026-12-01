// One 3D scene or simulation per slide type, plus the shared renderer.
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const lerp = (a, b, k) => a + (b - a) * k;
  const money = n => '$' + Math.round(n).toLocaleString('en-US');

  function sliderValue(id, onInput) {
    const el = $(id), out = el.parentElement.querySelector('output');
    const read = () => { out.textContent = el.value; onInput?.(Number(el.value)); };
    el.addEventListener('input', read);
    read();
    return { el, get: () => Number(el.value), set(v) { el.value = v; read(); } };
  }

  // Each builder returns { group, view:[x,y,z, lookY], update(t, dt), enter?(), step?(n),
  //   labels?, shadows?, offset?, fit? }
  const builders = {
    // faint network of connected points, behind the wide text and chart slides
    ambient(M) {
      const T = M.THREE, g = M.group();
      const pts = Array.from({ length: 110 }, () => new T.Vector3((Math.random() - .5) * 18, (Math.random() - .5) * 11, (Math.random() - .5) * 7));
      const links = [];
      pts.forEach((a, i) => pts.slice(i + 1).forEach(b => { if (a.distanceTo(b) < 2.4) links.push(a, b); }));
      g.add(new T.Points(new T.BufferGeometry().setFromPoints(pts), new T.PointsMaterial({ color: 0x8fd8ff, size: .07 })),
        new T.LineSegments(new T.BufferGeometry().setFromPoints(links), new T.LineBasicMaterial({ color: 0x4a6bb8, transparent: true, opacity: .28 })));
      return { group: g, view: [0, 0, 10, 0], offset: 0, update(t) { g.rotation.set(Math.sin(t * .05) * .12, Math.sin(t * .08) * .35, 0); } };
    },

    title(M) {
      const g = M.group(), globe = M.globe(2.15);
      const routes = [[[41, 69], [51, 0]], [[40, -74], [35, 139]], [[31, 121], [-23, -46]], [[25, 55], [1, 104]], [[37, -122], [52, 13]], [[41, 69], [39, 116]]]
        .map(([a, b]) => M.arc(a, b, 0x4cc9ff, 2.15));
      routes.forEach(r => globe.add(r.object));
      const brands = ['ups', 'mastercard', 'walmart', 'klarna', 'maersk', 'ebay', 'dhl', 'uber'];
      const labels = brands.map(logo => { const d = { logo, pos: [0, 0, 0], fade: 1 }; d.alpha = () => d.fade; return d; });
      g.add(globe);
      return { group: g, labels, view: [0, 1.2, 9, 0], update(t) {
        globe.rotation.y = t * .12 - 1.2;
        globe.userData.clouds.rotation.y = t * .025;
        routes.forEach((r, i) => r.update(t * .25 + i * .17));
        labels.forEach((d, i) => {
          const a = t * .16 + i / brands.length * Math.PI * 2, x = Math.cos(a) * 3.05, z = Math.sin(a) * 3.05;
          d.pos = [x, -Math.sin(a) * 1.25 + Math.cos(a * 2) * .35, z];
          d.fade = z < -.3 && Math.abs(x) < 2.3 ? .08 : .75 + .25 * Math.max(0, z / 3.05);
        });
      } };
    },

    poll(M) {
      const g = M.group(), colors = [0xff6b5e, 0x4be3a0, 0xffc93c], names = ['Yes', 'No', 'Not sure'];
      const bars = colors.map((c, i) => { const b = M.box(1, 1, 1, c, (i - 1) * 1.7, .5, 0); g.add(b); return b; });
      const you = M.person(), bot = M.robot();
      you.position.set(-2.75, 0, 1); bot.position.set(2.75, 0, -.4);
      g.add(M.box(8.6, .12, 3, 0x1b2a4d, 0, -.07, 0), you, bot);
      const labels = names.map((n, i) => ({ text: n, pos: [(i - 1) * 1.7, -.45, 1.5] }));
      return { group: g, labels, shadows: true, view: [0, 3.2, 8.5, 1.2], update(t) {
        const v = window.Deck.state.votes, max = Math.max(1, ...v);
        bars.forEach((b, i) => {
          b.scale.y = lerp(b.scale.y, .15 + 3 * v[i] / max, .1);
          b.position.y = b.scale.y / 2;
          labels[i].text = `${names[i]}: ${v[i]}`;
        });
        you.rotation.y = .5 + Math.sin(t) * .2; bot.rotation.y = -.5 - Math.sin(t) * .2;
        bot.position.y = Math.abs(Math.sin(t * 2)) * .15;
      } };
    },

    globe(M) {
      const g = M.group(), globe = M.globe(2.3);
      g.add(globe);
      const sets = {
        log: [0x4cc9ff, [[[31, 121], [52, 4]], [[31, 121], [34, -118]], [[19, 73], [25, 55]], [[41, 69], [55, 37]], [[-23, -46], [40, -9]], [[1, 104], [-34, 151]]]],
        mkt: [0xff9de2, [[[37, -122], [35, 139]], [[37, -122], [-23, -46]], [[51, 0], [28, 77]], [[51, 0], [30, 31]], [[37, -122], [41, 69]]]],
        fin: [0xffc93c, [[[40, -74], [51, 0]], [[51, 0], [1, 104]], [[22, 114], [40, -74]], [[47, 8], [25, 55]], [[41, 69], [51, 0]]]],
        srv: [0x4be3a0, [[[59, 18], [40, -74]], [[59, 18], [41, 69]], [[59, 18], [-34, 151]], [[59, 18], [28, 77]]]],
        ret: [0xff8a4c, [[[36, -94], [31, 121]], [[47, -122], [51, 10]], [[47, -122], [35, 139]], [[36, -94], [19, -99]], [[47, -122], [28, 77]]]] };
      const built = {};
      for (const [k, [color, list]] of Object.entries(sets)) {
        built[k] = list.map(([a, b]) => M.arc(a, b, color, 2.3));
        built[k].forEach(r => globe.add(r.object));
      }
      let mode = 'log';
      const show = () => Object.entries(built).forEach(([k, l]) => l.forEach(r => r.object.visible = k === mode));
      $$('.slide[data-scene=globe] .tabs button').forEach(b => b.addEventListener('click', () => { mode = b.dataset.key; show(); }));
      show();
      return { group: g, view: [0, 1.6, 8.2, 0], update(t) {
        globe.rotation.y = t * .18 - .9;
        globe.userData.clouds.rotation.y = t * .02;
        built[mode].forEach((r, i) => r.update(t * .35 + i * .21));
      } };
    },

    routes(M) {
      const g = M.group(), N = 8, S = .72;
      const wx = x => (x - N / 2) * S, wz = z => (z - N / 2) * S;
      g.add(M.box(N * S + .8, .1, N * S + .8, 0x17223f, 0, -.08, 0));
      for (let i = 0; i <= N; i++) {
        g.add(M.box(N * S, .02, .06, 0x39507f, 0, 0, wz(i)), M.box(.06, .02, N * S, 0x39507f, wx(i), 0, 0));
      }
      for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) if ((x * 3 + z * 5) % 4 === 0) {
        const b = M.building(.25 + ((x + z) % 3) * .2); b.scale.set(.6, 1, .6);
        b.position.set(wx(x + .5), 0, wz(z + .5)); g.add(b);
      }
      const truck = M.truck(); truck.scale.setScalar(.85); g.add(truck);
      const pins = M.group(), trail = M.group(); g.add(pins, trail);
      const depot = [0, 0], dist = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
      const length = order => order.reduce((s, p, i) => s + dist(p, order[(i + 1) % order.length]), 0);
      function optimise(stops) {
        const left = stops.slice(), order = [depot];
        while (left.length) {
          const last = order[order.length - 1];
          left.sort((a, b) => dist(last, a) - dist(last, b));
          order.push(left.shift());
        }
        for (let better = true; better;) {
          better = false;
          for (let i = 1; i < order.length - 1; i++) for (let j = i + 1; j < order.length; j++) {
            const c = [...order.slice(0, i), ...order.slice(i, j + 1).reverse(), ...order.slice(j + 1)];
            if (length(c) < length(order)) { order.splice(0, order.length, ...c); better = true; }
          }
        }
        return order;
      }
      let plans, mode = 'random', path = [], travelled = 0;
      function newStops() {
        const used = new Set(['0,0']), stops = [];
        while (stops.length < 10) {
          const p = [Math.floor(Math.random() * (N + 1)), Math.floor(Math.random() * (N + 1))];
          if (!used.has(p + '')) { used.add(p + ''); stops.push(p); }
        }
        plans = { random: [depot, ...stops], smart: optimise(stops) };
        pins.clear();
        stops.forEach(p => pins.add(M.cyl(.02, .13, .45, 0xff6b5e, wx(p[0]), .25, wz(p[1]), { emissive: 0x8a2018 })));
        pins.add(M.box(.4, .2, .4, 0x4be3a0, wx(0), .1, wz(0)));
        draw();
      }
      function draw() {
        const order = plans[mode], color = mode === 'smart' ? 0x4be3a0 : 0xffb020;
        path = [];
        order.forEach((a, i) => {
          const b = order[(i + 1) % order.length], corner = [b[0], a[1]];
          for (const [p, q] of [[a, corner], [corner, b]]) if (dist(p, q)) path.push({ p, q, len: dist(p, q) });
        });
        trail.clear();
        path.forEach(({ p, q }, i) => trail.add(M.box(Math.abs(q[0] - p[0]) * S + .08, .03, Math.abs(q[1] - p[1]) * S + .08, color,
          (wx(p[0]) + wx(q[0])) / 2, .03 + i * .0008, (wz(p[1]) + wz(q[1])) / 2, { emissive: color, emissiveIntensity: .45 })));
        travelled = 0;
        $('#r-dist').textContent = length(order);
        $('#r-save').textContent = Math.round((1 - length(order) / length(plans.random)) * 100) + '%';
      }
      $$('[data-route]').forEach(b => b.addEventListener('click', () => {
        mode = b.dataset.route;
        $$('[data-route]').forEach(x => x.classList.toggle('on', x === b));
        draw();
      }));
      $('[data-act=new]').addEventListener('click', newStops);
      newStops();
      return { group: g, shadows: true, view: [0, 6.6, 6.2, 0], fit: .88, update(t, dt) {
        const total = path.reduce((s, x) => s + x.len, 0);
        travelled = (travelled + dt * 3.2) % total;
        let d = travelled;
        const seg = path.find(x => (d <= x.len ? true : (d -= x.len, false))) || path[0];
        const k = d / seg.len;
        truck.position.set(lerp(wx(seg.p[0]), wx(seg.q[0]), k), .03, lerp(wz(seg.p[1]), wz(seg.q[1]), k));
        truck.rotation.y = Math.atan2(-(seg.q[1] - seg.p[1]), seg.q[0] - seg.p[0]);
      } };
    },

    // A giant AI rises behind the Earth and closes its hands around it.
    fear(M) {
      const T = M.THREE, g = M.group(), globe = M.globe(1.85), head = M.aiHead();
      const left = M.hand(), right = M.hand();
      right.scale.x = -1;
      const count = 320, dust = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) dust.set([(Math.random() - .5) * 13, (Math.random() - .5) * 9, (Math.random() - .5) * 6 - 1], i * 3);
      const dustGeo = new T.BufferGeometry(); dustGeo.setAttribute('position', new T.BufferAttribute(dust, 3));
      const sparks = new T.Points(dustGeo, new T.PointsMaterial({ color: 0xff5d6c, size: .05, transparent: true, opacity: .7, blending: T.AdditiveBlending, depthWrite: false }));
      const redBack = new T.PointLight(0xff2848, 0, 22); redBack.position.set(0, 1, -2.8);
      const blueSide = new T.PointLight(0x4c8dff, 28, 20); blueSide.position.set(-5, 3, 3);
      const aura = M.glow(0xff2848, 11, 0); aura.position.set(0, 1.4, -7.5);
      g.add(aura, head, globe, left, right, sparks, redBack, blueSide);
      const blue = new T.Color(0x4cb8ff), red = new T.Color(0xff3b52);
      const goals = [[.18, 0, 0], [.8, .35, 0], [1, 1, .2], [1, 1, 1]];
      let goal = goals[0], power = 0, reach = 0, grip = 0;
      return { group: g, view: [0, 1.1, 10.6, .55], offset: .21, fit: .98,
        enter() { power = reach = grip = 0; },
        step(n) { goal = goals[n]; },
        update(t, dt) {
          const k = Math.min(1, dt * 1.5);
          power = lerp(power, goal[0], k); reach = lerp(reach, goal[1], k); grip = lerp(grip, goal[2], k * .85);
          head.position.set(Math.sin(t * .35) * .18, lerp(-.2, 2.35, power) + Math.sin(t * .8) * .08, lerp(-8.4, -5.6, power));
          head.rotation.set(lerp(-.15, .14, grip), Math.sin(t * .35) * .13, 0);
          head.scale.setScalar(lerp(.85, 1.22, power));
          head.userData.power(power, t);
          const x = lerp(lerp(-8.6, -3.25, reach), -2.28, grip), y = lerp(-3.6, -.12, reach), z = lerp(lerp(-4.6, -1, reach), -.45, grip);
          const breathe = Math.sin(t * 1.3) * .07 * (1 - grip);
          for (const [h, side] of [[left, 1], [right, -1]]) {
            h.position.set(x * side - breathe * side, y + breathe, z);
            h.rotation.set(0, lerp(-.45, 0, reach) * side, lerp(.55, .04, reach) * side);
            h.userData.pose(grip, t + (side < 0 ? 1.7 : 0));
            h.visible = reach > .02;
          }
          globe.rotation.y = t * .1 - 1.2;
          globe.userData.clouds.rotation.y = t * .03;
          globe.position.set(Math.sin(t * 41) * .014 * grip, Math.cos(t * 33) * .012 * grip, 0);
          globe.userData.air.material.uniforms.tint.value.lerpColors(blue, red, grip);
          redBack.intensity = 6 + power * 22 + grip * 40 + Math.sin(t * 4) * 5 * grip;
          aura.material.opacity = power * .2 + grip * .18;
          for (let i = 0; i < count; i++) { dust[i * 3 + 1] += dt * (.12 + (i % 5) * .05) * (1 + grip * 2); if (dust[i * 3 + 1] > 4.5) dust[i * 3 + 1] = -4.5; }
          dustGeo.attributes.position.needsUpdate = true;
        } };
    },

    meta(M) {
      const g = M.group(), people = [];
      for (let i = 0; i < 100; i++) {
        const p = M.person();
        p.position.set((i % 10 - 4.5) * .68, 0, (Math.floor(i / 10) - 4.5) * .68);
        p.scale.setScalar(.62);
        p.userData.rank = (i * 37) % 100; // spreads the highlighted people over the grid
        people.push(p); g.add(p);
      }
      g.add(M.box(7.4, .1, 7.4, 0x2a1620, 0, -.07, 0));
      const captions = [
        'Press “Next” to run the timeline.',
        'Plan, inside a targeted team: up to 60 of every 100 roles (orange).',
        'Company-wide in May: about 10 of every 100 people leave (red).',
        'November wave: called off. The other people stay.'];
      let step = 0;
      return { group: g, shadows: true, view: [0, 6.2, 7.4, 0], fit: .82,
        step(n) { step = n; $('#meta-cap').textContent = captions[n]; },
        update(t, dt) {
          people.forEach(p => {
            const r = p.userData.rank, gone = step >= 2 && r < 10;
            p.userData.tint(gone ? 0xff3344 : step === 1 && r < 60 ? 0xffa02e : step === 3 ? 0x4be3a0 : 0x4cc9ff);
            const k = Math.min(1, dt * 4);
            p.rotation.z = lerp(p.rotation.z, gone ? -1.5 : 0, k);
            p.position.y = lerp(p.position.y, gone ? .12 : step === 1 && r < 60 ? .18 + Math.sin(t * 4 + r) * .08 : 0, k);
          });
        } };
    },

    cost(M) {
      const g = M.group(), MAX = 34;
      const stack = x => Array.from({ length: MAX }, (_, i) => { const c = M.coin(); c.scale.y = .68; c.position.set(x, .05 + i * .1, 0); g.add(c); return c; });
      const ai = stack(-1.5), human = stack(1.5);
      const bot = M.robot(), man = M.person(0x4be3a0);
      bot.position.set(-3.1, 0, .6); man.position.set(3.1, 0, .6);
      g.add(M.box(8, .1, 3, 0x2a1620, 0, -.07, 0), bot, man);
      const labels = [{ text: 'AI', pos: [-1.5, -.5, 1.4] }, { text: 'Employee', pos: [1.5, -.5, 1.4] }];
      let cost = 0, tasks, tok, rev;
      const calc = () => {
        if (!tasks || !tok || !rev) return;
        const monthly = tasks.get() * 22;
        cost = monthly * tok.get() * 1000 / 1e6 * 10 + monthly * rev.get() / 100 * (10 / 60) * 50;
        $('#c-ai').textContent = money(cost);
        $('#c-ai').style.color = cost > 8000 ? '#ff6b5e' : '#4be3a0';
      };
      tasks = sliderValue('#c-tasks', calc); tok = sliderValue('#c-tok', calc); rev = sliderValue('#c-rev', calc); calc();
      let aiH = 0, huH = 0;
      return { group: g, labels, shadows: true, view: [0, 3.6, 9, 1.9], enter() { aiH = huH = 0; }, update(t, dt) {
        const unit = Math.max(8000, cost) / MAX, k = Math.min(1, dt * 3);
        aiH = lerp(aiH, cost / unit, k); huH = lerp(huH, 8000 / unit, k);
        ai.forEach((c, i) => c.visible = i < Math.round(aiH));
        human.forEach((c, i) => c.visible = i < Math.round(huH));
        bot.rotation.y = .4 + Math.sin(t) * .2; man.rotation.y = -.4;
      } };
    },

    research(M) {
      const g = M.group(), blocks = [];
      for (let i = 0; i < 100; i++) {
        const b = M.building(.55 + ((i * 13) % 7) * .08, 0x2b3b63);
        b.position.set((i % 10 - 4.5) * .82, 0, (Math.floor(i / 10) - 4.5) * .82);
        b.userData.cut = (i * 37) % 100 < 80;
        blocks.push(b); g.add(b);
      }
      g.add(M.box(8.8, .1, 8.8, 0x2a1620, 0, -.07, 0));
      const labels = [{ text: 'About 80 of 100 cut staff', pos: [0, 2.4, 0], from: 1 },
        { text: 'Cutting ≠ higher return', pos: [0, 1.6, 2.4], from: 1 }];
      let step = 0;
      return { group: g, labels, shadows: true, view: [0, 7.4, 8.4, 0], fit: .84, step(n) { step = n; }, update(t, dt) {
        blocks.forEach((b, i) => {
          const cut = step >= 1 && b.userData.cut;
          b.children[0].material.color.set(cut ? 0xff8a2a : 0x2b3b63);
          b.scale.y = lerp(b.scale.y, cut ? .65 : 1, Math.min(1, dt * 3));
          b.position.y = cut ? Math.max(0, Math.sin(t * 2 + i * .4)) * .08 : 0;
        });
      } };
    },

    errors(M) {
      const g = M.group();
      g.add(M.box(9, .25, 1.3, 0x3a2a38, 0, .35, 0));
      for (let x = -4; x <= 4; x += 1) { const r = M.cyl(.18, .18, 1.5, 0x777f99, x, .18, 0); r.rotation.x = Math.PI / 2; g.add(r); }
      const bot = M.robot(); bot.position.set(-3.6, 0, -1.4); bot.scale.setScalar(1.3);
      const checker = M.person(0x4be3a0); checker.position.set(.2, 0, -1.2); checker.scale.setScalar(1.3);
      const client = M.person(0xffc93c); client.position.set(4.7, 0, .2); client.scale.setScalar(1.2);
      const gate = M.group(M.box(.15, 1.6, .15, 0x4be3a0, .2, .9, .85), M.box(.15, 1.6, .15, 0x4be3a0, .2, .9, -.85), M.box(.15, .15, 1.85, 0x4be3a0, .2, 1.7, 0));
      g.add(bot, checker, client, gate);
      const labels = [{ text: 'AI', pos: [-3.6, 2.4, -1.4] }, { text: 'Customer', pos: [4.4, 2.1, .2] }];
      const boxes = [];
      let on = false, wait = 0, good = 0, bad = 0;
      const rate = sliderValue('#e-rate', () => reset());
      function reset() {
        good = bad = 0;
        boxes.splice(0).forEach(b => g.remove(b.m));
        $('#e-good').textContent = 0; $('#e-bad').textContent = 0;
      }
      const button = $('[data-act=check]');
      button.addEventListener('click', () => { on = !on; button.textContent = 'Human check: ' + (on ? 'ON' : 'OFF'); button.classList.toggle('on', on); reset(); });
      return { group: g, labels, shadows: true, view: [0, 3.8, 8.6, .8], fit: .85, enter: reset, update(t, dt) {
        checker.visible = gate.visible = on;
        wait -= dt;
        if (wait <= 0) {
          wait = .55;
          const wrong = Math.random() * 100 < rate.get();
          const m = M.box(.6, .6, .6, wrong ? 0xff3b4a : 0x4be3a0, -3.8, .8, 0);
          m.castShadow = true;
          g.add(m); boxes.push({ m, wrong, checked: false });
        }
        for (let i = boxes.length - 1; i >= 0; i--) {
          const b = boxes[i];
          b.m.position.x += dt * 2.2;
          if (on && !b.checked && b.m.position.x >= .2) {
            b.checked = true;
            if (b.wrong && Math.random() < .9) { b.wrong = false; b.m.material.color.set(0x4cc9ff); }
          }
          if (b.m.position.x > 4.2) {
            b.wrong ? bad++ : good++;
            $('#e-good').textContent = good; $('#e-bad').textContent = bad;
            g.remove(b.m); boxes.splice(i, 1);
          }
        }
        bot.rotation.y = Math.sin(t * 5) * .25;
      } };
    },

    // Two light bulbs: one lives about 1,800 hours, the other stops at 1,000.
    lamp(M) {
      const g = M.group(), lives = [1800, 1000], bulbs = lives.map((_, i) => { const b = M.bulb(); b.position.set(i ? 1.7 : -1.7, 0, 0); g.add(b); return b; });
      g.add(M.cyl(3.9, 4.1, .18, 0x1d1710, 0, -1, 0, { metalness: .6, roughness: .35 }));
      const labels = [{ text: '1926 average', pos: [-1.7, -1.5, 1] }, { text: 'Cartel rule', pos: [1.7, -1.5, 1] }];
      let playing = false;
      const hours = sliderValue('#l-hours', h => {
        ['#l-a', '#l-b'].forEach((id, i) => { const out = h >= lives[i]; $(id).textContent = out ? 'Burnt out' : 'On'; $(id).style.color = out ? '#ff6b5e' : '#ffd278'; });
      });
      hours.el.addEventListener('input', () => playing = false);
      let clockHours = 0;
      $('[data-act=burn]').addEventListener('click', () => { playing = true; clockHours = 0; hours.set(0); });
      return { group: g, labels, view: [0, 2.1, 9.2, .8], enter() { playing = false; hours.set(0); }, update(t, dt) {
        if (playing) {
          clockHours = Math.min(2000, clockHours + dt * 260);
          hours.set(Math.round(clockHours / 50) * 50);
          if (clockHours >= 2000) playing = false;
        }
        bulbs.forEach((b, i) => {
          const h = hours.get(), left = lives[i] - h;
          const flicker = left < 200 ? (Math.sin(t * 47 + i) * Math.sin(t * 19) > 0 ? 1 : .35) : 1;
          b.userData.shine(left <= 0 ? 0 : (.97 + Math.sin(t * 9 + i) * .03) * flicker);
          b.rotation.y = Math.sin(t * .5 + i * 2) * .25;
        });
      } };
    },

    // A phone whose speed drops with a worn battery when power management is on.
    phone(M) {
      const g = M.group(), phone = M.phone(), pivot = M.group(phone);
      pivot.position.y = 2.05;
      const halo = M.glow(0x6a8dff, 7, .22); halo.position.set(0, 2, -1.5);
      g.add(halo, pivot, M.cyl(2.2, 2.4, .16, 0x1c1a24, 0, -.35, 0, { metalness: .7, roughness: .3 }));
      let managed = true, turn = 0;
      const manage = $('[data-act=manage]');
      const show = () => {
        if (!health) return;
        const h = health.get(), worn = h < 85;
        const speed = managed && worn ? Math.round(100 - (85 - h) * 1.8) : 100;
        const risk = !managed && h < 80;
        phone.userData.draw(speed, h, risk);
        $('#p-speed').textContent = speed + '%';
        $('#p-speed').style.color = speed < 90 ? '#ff6b5e' : '';
        $('#p-risk').textContent = risk ? 'High' : 'Low';
        $('#p-risk').style.color = risk ? '#ff6b5e' : '#4be3a0';
      };
      let health;
      health = sliderValue('#p-health', show);
      show();
      manage.addEventListener('click', () => {
        managed = !managed;
        manage.textContent = 'Slowdown update: ' + (managed ? 'ON' : 'OFF');
        manage.classList.toggle('on', managed);
        show();
      });
      $('[data-act=battery]').addEventListener('click', () => { health.set(100); turn = Math.PI * 2; });
      return { group: g, view: [0, 2.4, 8.4, 1.8], enter() { health.set(100); }, update(t, dt) {
        turn = lerp(turn, 0, Math.min(1, dt * 2.5)); // one spin after a new battery
        pivot.rotation.set(0, Math.sin(t * .55) * .42 + turn, 0);
        pivot.position.y = 2.05 + Math.sin(t * 1.2) * .06;
      } };
    },

    // Lamp, phone and AI side by side: each one receives a limit.
    compare(M) {
      const T = M.THREE, g = M.group(), X = [-2.55, 0, 2.55];
      const bulb = M.bulb(); bulb.scale.setScalar(.58); bulb.position.set(X[0], .5, 0);
      const phone = M.phone(); phone.scale.setScalar(.55); phone.position.set(X[1], 1.2, 0);
      const coreMat = M.mat(0x3a2a08, { emissive: 0xffb52e, emissiveIntensity: 1.4, metalness: .6, roughness: .3 });
      const core = M.mesh(new T.IcosahedronGeometry(.62, 1), coreMat, X[2], 1.2, 0);
      const shell = M.mesh(new T.IcosahedronGeometry(.95, 1), new T.MeshBasicMaterial({ color: 0xffd27a, wireframe: true, transparent: true, opacity: .4 }), X[2], 1.2, 0);
      const halo = M.glow(0xffb52e, 3.2, .45); halo.position.set(X[2], 1.2, -.5);
      const locks = X.map(x => { const l = M.padlock(); l.position.set(x, -.02, 1.2); l.scale.setScalar(.001); g.add(l); return l; });
      const rings = X.map(x => { const r = M.torus(1.05, .035, 0x3b4668, x, -.12, 0, { emissive: 0x000000 }); r.rotation.x = Math.PI / 2; g.add(r, M.cyl(1.05, 1.15, .18, 0x161b2e, x, -.24, 0, { metalness: .7, roughness: .35 })); return r; });
      // a line that joins the three: the shared pattern
      const link = M.box(X[2] - X[0], .06, .06, 0xff5d6c, 0, -.12, 1.25, { emissive: 0xff3b52, emissiveIntensity: 1.6 });
      g.add(bulb, phone, core, shell, halo, link);
      const labels = [
        ...['Lamp · 1924', 'iPhone · 2017', 'AI · 2026'].map((text, i) => ({ text, pos: [X[i], -.75, 1] })),
        ...['Fewer hours', 'Lower speed', 'Daily limit'].map((text, i) => ({ text, pos: [X[i], 2.85, 0], from: i + 1 }))];
      let step = 0, speed = 100, drawn = -1;
      return { group: g, labels, view: [0, 2.2, 9.6, 1.05], fit: .9, enter() { speed = 100; drawn = -1; },
        step(n) { step = n; },
        update(t, dt) {
          const k = Math.min(1, dt * 2.5);
          const flicker = step >= 1 ? (.3 + (Math.sin(t * 31) * Math.sin(t * 13) > .2 ? .18 : 0)) : 1;
          bulb.userData.shine(flicker);
          bulb.rotation.y = Math.sin(t * .6) * .3;
          speed = lerp(speed, step >= 2 ? 55 : 100, k);
          if (Math.round(speed) !== drawn) { drawn = Math.round(speed); phone.userData.draw(drawn, step >= 2 ? 70 : 100, false); }
          phone.rotation.y = Math.sin(t * .6 + 1) * .35;
          core.rotation.set(t * .4, t * .6, 0); shell.rotation.set(-t * .2, -t * .3, 0);
          coreMat.emissiveIntensity = lerp(coreMat.emissiveIntensity, step >= 3 ? .25 : 1.4, k);
          halo.material.opacity = lerp(halo.material.opacity, step >= 3 ? .1 : .45, k);
          locks.forEach((l, i) => {
            const on = step >= i + 1;
            l.scale.setScalar(lerp(l.scale.x, on ? .4 : .001, k));
            l.visible = l.scale.x > .02;
            rings[i].material.emissive.setHex(on ? 0xff3b52 : 0x000000);
          });
          link.visible = step >= 4;
          link.scale.x = step >= 4 ? lerp(link.scale.x, 1, k) : .01;
        } };
    },

    // A usage meter: ask questions until the plan's limit is reached.
    limits(M) {
      const T = M.THREE, g = M.group();
      const coreMat = M.mat(0x3a2a08, { emissive: 0xffb52e, emissiveIntensity: 1.4, metalness: .6, roughness: .3 });
      const core = M.mesh(new T.IcosahedronGeometry(.85, 1), coreMat, .2, 1.5, 0);
      const shell = M.mesh(new T.IcosahedronGeometry(1.25, 1), new T.MeshBasicMaterial({ color: 0xffd27a, wireframe: true, transparent: true, opacity: .35 }), .2, 1.5, 0);
      const rings = [0, 1].map(i => M.torus(1.65 + i * .25, .025, 0xffc24a, .2, 1.5, 0, { emissive: 0xffa21f, emissiveIntensity: .8 }));
      const halo = M.glow(0xffb52e, 4.5, .5); halo.position.set(.2, 1.5, -.4);
      const you = M.person(0x4cc9ff); you.position.set(-2.9, -.2, .8); you.scale.setScalar(1.35); you.rotation.y = .7;
      const fill = M.cyl(.36, .36, 1, M.mat(0x4be3a0, { emissive: 0x1f8f5f, emissiveIntensity: 1 }), 2.9, 0, 0);
      const tube = M.cyl(.45, .45, 3.1, new T.MeshPhysicalMaterial({ color: 0xcfe0ff, transparent: true, opacity: .16, roughness: .05, depthWrite: false }), 2.9, 1.5, 0);
      const lock = M.padlock(); lock.position.set(.2, 1.4, 1.5);
      g.add(halo, core, shell, ...rings, you, fill, tube, lock, M.cyl(.52, .52, .14, 0x34405f, 2.9, -.1, 0), M.box(8.2, .12, 3.4, 0x241c10, 0, -.28, 0));
      const labels = [{ text: 'You', pos: [-2.9, -.75, 1.6] }, { text: 'AI', pos: [.2, 3.65, 0] }, { text: 'Questions left', pos: [2.9, 3.45, 0] }];
      const orbs = [];
      let limit = 5, left = 5, plan = 'Free';
      function status() {
        $('#q-status').innerHTML = left ? `<b>${plan} plan:</b> ${left} of ${limit} questions left today.` : `🔒 <b>Limit reached.</b> Wait for a new day, or pay for a higher plan.`;
        $('#q-status').classList.toggle('accent', !left);
        labels[2].text = `${left} / ${limit} left`;
      }
      $$('[data-plan]').forEach(b => b.addEventListener('click', () => {
        limit = left = Number(b.dataset.plan); plan = b.textContent.trim();
        $$('[data-plan]').forEach(x => x.classList.toggle('on', x === b));
        status();
      }));
      $('[data-act=ask]').addEventListener('click', () => {
        if (!left) return;
        left--;
        const orb = M.glow(0x7fd8ff, .7); g.add(orb); orbs.push({ orb, k: 0 });
        status();
      });
      $('[data-act=day]').addEventListener('click', () => { left = limit; status(); });
      status();
      return { group: g, labels, view: [0, 3, 9.4, 1.3], enter() { left = limit; status(); }, update(t, dt) {
        const k = Math.min(1, dt * 4), level = Math.max(.001, left / limit * 3);
        fill.scale.y = lerp(fill.scale.y, level, k); fill.position.y = -.03 + fill.scale.y / 2;
        fill.material.color.set(left / limit > .3 ? 0x4be3a0 : 0xff6b5e);
        fill.material.emissive.set(left / limit > .3 ? 0x1f8f5f : 0x9a2a20);
        core.rotation.set(t * .4, t * .6, 0); shell.rotation.set(-t * .2, -t * .3, 0);
        rings[0].rotation.set(t * .7, t * .3, 0); rings[1].rotation.set(-t * .4, 0, t * .5);
        coreMat.emissiveIntensity = lerp(coreMat.emissiveIntensity, left ? 1.4 : .12, k);
        halo.material.opacity = lerp(halo.material.opacity, left ? .5 : .06, k);
        lock.scale.setScalar(lerp(lock.scale.x, left ? .001 : 1, k));
        lock.visible = lock.scale.x > .02;
        for (let i = orbs.length - 1; i >= 0; i--) {
          const o = orbs[i]; o.k += dt * 1.5;
          o.orb.position.set(lerp(-2.7, .2, o.k), lerp(1.5, 1.5, o.k) + Math.sin(Math.PI * Math.min(1, o.k)) * 1.1, lerp(.8, 0, o.k));
          if (o.k >= 1) { g.remove(o.orb); orbs.splice(i, 1); }
        }
      } };
    },

    teams(M) {
      const g = M.group();
      const A = [100, 82, 68, 62, 60, 63, 67, 72, 76, 80, 83, 86, 88];
      const B = [100, 97, 95, 98, 103, 108, 113, 118, 123, 127, 131, 135, 138];
      const side = (x, color) => {
        g.add(M.box(3.6, .1, 3.4, 0x123532, x, -.07, 0));
        const people = Array.from({ length: 10 }, (_, i) => { const p = M.person(color); p.position.set(x + (i % 5 - 2) * .62, 0, Math.floor(i / 5) * .75 - .1); p.scale.setScalar(.7); g.add(p); return p; });
        const bots = Array.from({ length: 3 }, (_, i) => { const r = M.robot(); r.position.set(x + (i - 1) * .9, 0, -1.15); r.scale.setScalar(.75); g.add(r); return r; });
        const bar = M.box(.45, 1, .45, color, x < 0 ? -.35 : .35, .5, .6); g.add(bar);
        return { people, bots, bar };
      };
      const a = side(-2.3, 0xff6b5e), b = side(2.3, 0x4be3a0);
      const labels = [{ text: 'Replace', pos: [-2.3, -.6, 2] }, { text: 'Redesign', pos: [2.3, -.6, 2] }];
      let playing = false, clock = 0;
      const month = sliderValue('#t-month', m => { $('#t-a').textContent = A[m]; $('#t-b').textContent = B[m]; });
      month.el.addEventListener('input', () => playing = false);
      $('[data-act=play]').addEventListener('click', () => { playing = true; clock = 0; month.set(0); });
      return { group: g, labels, shadows: true, view: [0, 4.6, 8.8, .6], fit: .85, enter() { playing = false; month.set(0); }, update(t, dt) {
        if (playing) {
          clock += dt;
          if (clock > .65) { clock = 0; month.set(month.get() + 1); if (month.get() >= 12) playing = false; }
        }
        const m = month.get(), k = Math.min(1, dt * 5);
        a.people.forEach((p, i) => { const show = m === 0 || i < (m >= 8 ? 6 : 4); p.scale.setScalar(lerp(p.scale.x, show ? .7 : .001, k)); });
        a.bots.forEach(r => r.visible = m >= 1);
        b.bots.forEach((r, i) => r.visible = m >= 1 + i * 2);
        b.people.forEach((p, i) => p.position.y = m > 2 ? Math.max(0, Math.sin(t * 3 + i)) * .1 : 0);
        for (const [s, v] of [[a, A[m]], [b, B[m]]]) { s.bar.scale.y = lerp(s.bar.scale.y, v / 40, k); s.bar.position.y = s.bar.scale.y / 2; }
      } };
    },

    world(M) {
      const g = M.group(), globe = M.globe(2.3);
      g.add(globe);
      const places = { uz: [41.3, 69.3], eu: [50, 9], us: [39, -98] };
      const pins = {};
      for (const [k, [lat, lon]] of Object.entries(places)) {
        const pin = M.group(M.ball(.07, 0x4be3a0, 0, 0, 0, { emissive: 0x4be3a0, emissiveIntensity: 2 }), M.glow(0x4be3a0, .8));
        pin.position.copy(M.latLon(lat, lon, 2.37)); pins[k] = pin; globe.add(pin);
      }
      const names = { uz: 'Uzbekistan', eu: 'European Union', us: 'Global firms' };
      const label = { text: names.uz, pos: [0, 2.95, 0] };
      let place = 'uz';
      $$('.slide[data-scene=world] .tabs button').forEach(b => b.addEventListener('click', () => { place = b.dataset.key; label.text = names[place]; }));
      return { group: g, labels: [label], view: [0, 2.2, 8.2, 0], update(t, dt) {
        const [lat, lon] = places[place], want = -lon * Math.PI / 180;
        const diff = Math.atan2(Math.sin(want - globe.rotation.y), Math.cos(want - globe.rotation.y));
        globe.rotation.y += diff * Math.min(1, dt * 3);
        globe.rotation.x = lerp(globe.rotation.x, lat * Math.PI / 180 * .45, Math.min(1, dt * 3));
        globe.userData.clouds.rotation.y = t * .02;
        Object.entries(pins).forEach(([k, p]) => p.scale.setScalar(k === place ? 1.3 + Math.sin(t * 5) * .4 : .7));
      } };
    },

    final(M) {
      const g = M.group(), disc = M.cyl(3.2, 3.4, .3, 0x123f3a, 0, -.2, 0);
      const team = [M.person(0x4be3a0), M.robot(), M.person(0x4cc9ff), M.robot(), M.person(0xffc93c), M.robot()];
      const earth = M.globe(.75); earth.position.y = 1.85;
      const cage = M.mesh(new M.THREE.IcosahedronGeometry(1.15, 1), new M.THREE.MeshBasicMaterial({ color: 0x4be3a0, wireframe: true, transparent: true, opacity: .45 }), 0, 1.85, 0);
      g.add(disc, earth, cage, ...team);
      let step = 0;
      return { group: g, view: [0, 3.6, 8, .9], step(n) { step = n; }, update(t) {
        team.forEach((m, i) => {
          const a = i / team.length * Math.PI * 2 + t * .25;
          m.position.set(Math.cos(a) * 2.3, Math.max(0, Math.sin(t * 3 + i)) * .08 * step, Math.sin(a) * 2.3);
          m.rotation.y = -a - Math.PI / 2;
          m.scale.setScalar(1.15);
        });
        earth.rotation.y = t * .3;
        cage.rotation.set(t * .2, t * .35, 0);
        cage.scale.setScalar(.85 + step * .09);
      } };
    }
  };

  // soft studio surroundings, so metal and glass have something to reflect
  function studio(THREE, renderer) {
    const room = new THREE.Scene();
    room.background = new THREE.Color(0x0a1024);
    const panel = (color, power, w, h, x, y, z) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
    };
    panel(0xffffff, 3.5, 7, 3, 0, 7, 3); panel(0x55a8ff, 2.2, 3, 7, -8, 1, 1);
    panel(0xff8fa6, 1.4, 3, 6, 8, 0, -2); panel(0xffffff, 1.2, 8, 1.2, 0, -1, 9);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const texture = pmrem.fromScene(room, .035).texture;
    pmrem.dispose();
    return texture;
  }

  function start(THREE) {
    const M = window.makeModels(THREE), canvas = $('#stage'), layer = $('#labels');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1, .1, 100);
    scene.environment = studio(THREE, renderer);
    scene.add(new THREE.HemisphereLight(0xdfeaff, 0x1a1030, 1.15));
    const sun = new THREE.DirectionalLight(0xffffff, 2.3);
    sun.position.set(4, 9, 6); sun.castShadow = true;
    sun.shadow.mapSize.set(1536, 1536);
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
    sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
    scene.add(sun);
    const stars = new THREE.Points(
      new THREE.BufferGeometry().setFromPoints(Array.from({ length: 700 }, () =>
        new THREE.Vector3().randomDirection().multiplyScalar(20 + Math.random() * 20))),
      new THREE.PointsMaterial({ color: 0x9fb6e8, size: .07 }));
    scene.add(stars);
    const pivot = new THREE.Group(); scene.add(pivot);

    // Build every scene now so sliders show their values at once.
    const built = {};
    for (const name of Object.keys(builders)) {
      built[name] = builders[name](M);
      const g = built[name].group;
      if (built[name].shadows) g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
      g.visible = false;
      pivot.add(g);
    }

    let current = null, tags = [], spin = 0, tilt = 0, appear = 0;
    const eye = new THREE.Vector3(0, 2, 9), look = new THREE.Vector3();

    function resize() {
      const w = innerWidth, h = innerHeight, tall = w <= h, offset = current?.offset ?? .235;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Shift the picture to the free side: right of the text, or above it on tall screens.
      camera.setViewOffset(w, h, tall ? 0 : -w * offset, tall && offset ? h * .27 : 0, w, h);
      // Move back when the free area is narrow.
      camera.zoom = !offset ? 1 : (tall ? Math.min(.8, w / h) : Math.min(.92, (w * .48) / (h * .98))) * (current?.fit ?? 1);
      camera.updateProjectionMatrix();
    }

    window.Deck.onChange(state => {
      const slide = window.Deck.slides[state.index];
      const next = built[slide.dataset.scene] || built.ambient;
      if (next !== current) {
        if (current) current.group.visible = false;
        current = next; current.group.visible = true;
        spin = tilt = appear = 0;
        current.enter?.();
        layer.replaceChildren();
        tags = (current.labels || []).map(data => {
          const el = document.createElement('div'); el.className = 'tag';
          if (data.logo) { el.classList.add('brand'); el.append(window.logoElement(data.logo)); }
          layer.append(el);
          return { el, data };
        });
        resize();
      }
      current.step?.(state.step);
      canvas.style.opacity = slide.dataset.scene === 'ambient' ? .75 : 1;
    });
    addEventListener('resize', resize); resize();

    let drag = null;
    canvas.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => {
      if (!drag) return;
      spin += (e.clientX - drag[0]) * .008;
      tilt = Math.max(-.35, Math.min(.6, tilt + (e.clientY - drag[1]) * .004));
      drag = [e.clientX, e.clientY];
    });
    ['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, () => drag = null));

    const clock = new THREE.Clock(), v = new THREE.Vector3();
    let time = 0;
    function frame(dt) {
      time += dt;
      appear = Math.min(1, appear + dt * 2.2);
      pivot.scale.setScalar(.7 + .3 * (1 - (1 - appear) ** 3));
      pivot.rotation.set(tilt, spin + (1 - appear) * -.7, 0);
      current.update(time, dt);
      stars.rotation.y = time * .01;
      const [x, y, z, ly] = current.view, k = Math.min(1, dt * 3);
      eye.lerp(v.set(x, y, z), k); look.lerp(v.set(0, ly, 0), k);
      camera.position.copy(eye); camera.lookAt(look);
      renderer.render(scene, camera);
      const step = window.Deck.state.step;
      tags.forEach(({ el, data }) => {
        v.set(...data.pos); pivot.localToWorld(v).project(camera);
        if (!data.logo) el.textContent = data.text;
        el.style.left = (v.x + 1) / 2 * innerWidth + 'px';
        el.style.top = (1 - v.y) / 2 * innerHeight + 'px';
        if (data.alpha) el.style.opacity = data.alpha();
        el.hidden = step < (data.from || 0);
      });
    }
    renderer.setAnimationLoop(() => frame(Math.min(.05, clock.getDelta())));
    window.Stage.frame = frame; // used for testing
  }

  window.Stage = { start };
})();
