// 3D models built from code. Only the Earth pictures are loaded from the web.
window.makeModels = THREE => {
  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .5, metalness: .2, envMapIntensity: .45, ...extra });
  const mesh = (geo, color, x = 0, y = 0, z = 0, extra) => {
    const m = new THREE.Mesh(geo, color.isMaterial ? color : mat(color, extra));
    m.position.set(x, y, z);
    return m;
  };
  const box = (w, h, d, c, x, y, z, e) => mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z, e);
  const ball = (r, c, x, y, z, e) => mesh(new THREE.SphereGeometry(r, 24, 18), c, x, y, z, e);
  const cyl = (rt, rb, h, c, x, y, z, e) => mesh(new THREE.CylinderGeometry(rt, rb, h, 32), c, x, y, z, e);
  const capsule = (r, len, c, x, y, z) => mesh(new THREE.CapsuleGeometry(r, len, 6, 18), c, x, y, z);
  const torus = (r, tube, c, x, y, z, e) => mesh(new THREE.TorusGeometry(r, tube, 12, 48), c, x, y, z, e);
  const group = (...items) => { const g = new THREE.Group(); if (items.length) g.add(...items); return g; };
  const vec = (x, y, z) => new THREE.Vector3(x, y, z);
  // a tapered rod from point a to point b
  function rod(a, b, ra, rb, material) {
    const dir = b.clone().sub(a);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rb, ra, dir.length(), 28), material);
    m.position.copy(a).addScaledVector(dir, .5);
    m.quaternion.setFromUnitVectors(vec(0, 1, 0), dir.normalize());
    return m;
  }

  // soft round light, used instead of heavy post-processing
  const dot = document.createElement('canvas');
  dot.width = dot.height = 128;
  const ctx = dot.getContext('2d'), grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(.25, 'rgba(255,255,255,.55)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 128, 128);
  const dotTexture = new THREE.CanvasTexture(dot);
  function glow(color, size, opacity = 1) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture, color, opacity, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    s.scale.setScalar(size);
    return s;
  }

  function person(color = 0x4cc9ff) {
    const shirt = mat(color, { roughness: .65 });
    const torso = capsule(.21, .34, shirt, 0, .66, 0);
    const leftArm = capsule(.065, .34, shirt, -.29, .66, 0), rightArm = capsule(.065, .34, shirt, .29, .66, 0);
    leftArm.rotation.z = -.16; rightArm.rotation.z = .16;
    const skin = mat(0xf1c7a5, { roughness: .8 }), dark = mat(0x222b45);
    const hair = mesh(new THREE.SphereGeometry(.182, 20, 12, 0, Math.PI * 2, 0, Math.PI * .4), 0x33231c, 0, 1.18, -.015);
    hair.rotation.x = -.45; // tipped back so the face shows
    const g = group(torso, leftArm, rightArm, ball(.17, skin, 0, 1.16, 0), hair,
      ball(.023, dark, -.062, 1.17, .16), ball(.023, dark, .062, 1.17, .16),
      ball(.04, skin, -.325, .43, 0), ball(.04, skin, .325, .43, 0),
      capsule(.075, .25, dark, -.1, .2, 0), capsule(.075, .25, dark, .1, .2, 0));
    g.userData.tint = c => shirt.color.set(c);
    return g;
  }
  function robot(color = 0xc7d2ea) {
    const body = mat(color, { metalness: .8, roughness: .28, envMapIntensity: 1.1 });
    const joint = mat(0x55648a, { metalness: .85, roughness: .35, envMapIntensity: 1 });
    const eye = mat(0x2ad4ff, { emissive: 0x2ad4ff, emissiveIntensity: 1.8 });
    return group(
      capsule(.23, .16, body, 0, .61, 0),
      capsule(.17, .1, body, 0, 1.07, 0),
      box(.28, .12, .1, mat(0x0b1020, { roughness: .1, metalness: .6 }), 0, 1.09, .14),
      ball(.042, eye, -.07, 1.09, .19), ball(.042, eye, .07, 1.09, .19),
      cyl(.014, .014, .18, joint, 0, 1.38, 0),
      ball(.042, mat(0xff6b5e, { emissive: 0xff6b5e, emissiveIntensity: 1.4 }), 0, 1.49, 0),
      capsule(.065, .3, joint, -.32, .62, 0), capsule(.065, .3, joint, .32, .62, 0),
      capsule(.08, .2, joint, -.12, .19, 0), capsule(.08, .2, joint, .12, .19, 0));
  }
  function truck() {
    const g = group(
      box(.55, .36, .38, 0xe8eefc, -.1, .34, 0),
      box(.26, .28, .36, 0xffb020, .33, .3, 0),
      box(.02, .12, .3, mat(0x9fd8ff, { metalness: .9, roughness: .1 }), .47, .35, 0));
    for (const x of [-.27, .05, .34]) for (const z of [-.2, .2]) {
      const w = cyl(.1, .1, .07, 0x10141f, x, .1, z);
      w.rotation.x = Math.PI / 2;
      g.add(w);
    }
    return g;
  }
  function building(h, color = 0x23355f) {
    const g = group(box(.62, h, .62, mat(color, { metalness: .55, roughness: .3 }), 0, h / 2, 0));
    const light = mat(0xffd870, { emissive: 0xffc040, emissiveIntensity: .7 });
    for (let y = .2; y < h - .1; y += .26) g.add(box(.64, .045, .4, light, 0, y, 0));
    return g;
  }
  function coin() { return cyl(.62, .62, .13, 0xffc93c, 0, 0, 0, { metalness: .9, roughness: .24, envMapIntensity: 1.4 }); }

  // ---------- realistic Earth ----------
  const EARTH = 'https://raw.githubusercontent.com/mrdoob/three.js/r160/examples/textures/planets/';
  const loader = new THREE.TextureLoader(), textures = {};
  function load(file, isColour, use) {
    textures[file] ||= new Promise((ok, fail) => loader.load(EARTH + file, t => {
      if (isColour) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8; ok(t);
    }, undefined, fail));
    textures[file].then(use, () => console.warn('Earth picture not loaded:', file));
  }
  function atmosphere(radius, color) {
    return new THREE.Mesh(new THREE.SphereGeometry(radius, 64, 40), new THREE.ShaderMaterial({
      uniforms: { tint: { value: new THREE.Color(color) } },
      vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 p = modelViewMatrix * vec4(position,1.); n = normalize(normalMatrix * normal); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
      fragmentShader: 'uniform vec3 tint; varying vec3 n; varying vec3 v; void main(){ float a = pow(clamp(abs(dot(n,v)) / .5, 0., 1.), 2.4); gl_FragColor = vec4(tint, a * .85); \n#include <colorspace_fragment>\n }',
      side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  }
  function latLon(lat, lon, r) {
    const a = THREE.MathUtils.degToRad(lat), o = THREE.MathUtils.degToRad(lon);
    return vec(r * Math.cos(a) * Math.sin(o), r * Math.sin(a), r * Math.cos(a) * Math.cos(o));
  }
  function globe(r = 2.2) {
    const surface = mat(0x15386e, { roughness: .68, metalness: .05, envMapIntensity: .2 });
    load('earth_atmos_2048.jpg', true, t => { surface.map = t; surface.color.set(0xffffff); surface.needsUpdate = true; });
    load('earth_lights_2048.png', true, t => { surface.emissiveMap = t; surface.emissive.set(0xffb766); surface.needsUpdate = true; });
    load('earth_normal_2048.jpg', false, t => { surface.normalMap = t; surface.needsUpdate = true; });
    const earth = mesh(new THREE.SphereGeometry(r, 72, 52), surface);
    earth.rotation.y = -Math.PI / 2; // lines the picture up with latLon()
    const cloudMat = mat(0xffffff, { transparent: true, opacity: 0, depthWrite: false, roughness: 1 });
    load('earth_clouds_1024.png', true, t => { cloudMat.map = t; cloudMat.opacity = .7; cloudMat.needsUpdate = true; });
    const clouds = mesh(new THREE.SphereGeometry(r * 1.012, 64, 40), cloudMat);
    const air = atmosphere(r * 1.15, 0x4cb8ff);
    const g = group(earth, clouds, air);
    g.userData = { clouds, air };
    return g;
  }
  function arc(from, to, color, r = 2.2) {
    const a = latLon(...from, r * 1.012), b = latLon(...to, r * 1.012);
    const mid = a.clone().add(b).normalize().multiplyScalar(r + a.distanceTo(b) * .38);
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const line = mesh(new THREE.TubeGeometry(curve, 48, .012, 6), color, 0, 0, 0, { emissive: color, emissiveIntensity: 1.2 });
    const runner = glow(color, .38);
    return { object: group(line, runner), update: t => curve.getPoint(t % 1, runner.position) };
  }

  // ---------- giant AI ----------
  const redLight = () => mat(0x22060c, { emissive: 0xff2f4f, emissiveIntensity: 1.6 });
  function hand() {
    const metal = mat(0x39466b, { metalness: .92, roughness: .3, envMapIntensity: 1.35 });
    const plate = mat(0x7684ad, { metalness: .88, roughness: .24, envMapIntensity: 1.5 });
    const light = redLight();
    const g = group();

    const shape = new THREE.Shape(), w = .62, h = 1.1, c = .34;
    shape.moveTo(-w + c, -h); shape.lineTo(w - c, -h); shape.quadraticCurveTo(w, -h, w, -h + c);
    shape.lineTo(w, h - c); shape.quadraticCurveTo(w, h, w - c, h); shape.lineTo(-w + c, h);
    shape.quadraticCurveTo(-w, h, -w, h - c); shape.lineTo(-w, -h + c); shape.quadraticCurveTo(-w, -h, -w + c, -h);
    const slab = new THREE.ExtrudeGeometry(shape, { depth: .26, bevelEnabled: true, bevelThickness: .15, bevelSize: .13, bevelSegments: 5, curveSegments: 14 });
    slab.center(); slab.rotateY(Math.PI / 2);
    g.add(mesh(slab, metal, -.02, 0, -.78), box(.1, 1.65, .8, plate, -.32, 0, -.8));
    for (const y of [-.55, 0, .55]) g.add(box(.03, .045, .62, light, -.385, y, -.8));

    function finger(lengths, radius) {
      const root = group(), joints = [];
      let parent = root;
      lengths.forEach((len, i) => {
        const j = group(), r = radius * (1 - i * .13);
        j.position.z = i ? lengths[i - 1] : 0;
        const bone = capsule(r * .82, len - r * 1.1, metal, 0, 0, len / 2);
        const shell = capsule(r, len * .26, plate, 0, 0, len * .52);
        bone.rotation.x = shell.rotation.x = Math.PI / 2;
        j.add(bone, shell, ball(r * 1.02, metal, 0, 0, 0), torus(r * 1.04, .02, light, 0, 0, 0));
        parent.add(j); joints.push(j); parent = j;
      });
      const tip = glow(0xff3b52, .5, .7);
      tip.position.z = lengths[lengths.length - 1];
      parent.add(tip);
      return { root, joints };
    }
    const fingers = [.84, .28, -.28, -.84].map(y => {
      const f = finger([1, .82, .66], .23);
      f.root.position.set(.24 * (y / .84) ** 2, y, -.05);
      g.add(f.root);
      return f;
    });
    const thumb = finger([.9, .72], .27);
    thumb.root.position.set(.05, -1.15, -.85);
    g.add(thumb.root);

    const wrist = vec(0, 0, -1.55), elbow = vec(-1.5, -.75, -4.7);
    g.add(ball(.55, metal, wrist.x, wrist.y, wrist.z), torus(.6, .035, light, 0, 0, -1.5),
      rod(wrist, elbow, .46, .78, metal), rod(vec(0, .55, -1.5), vec(-1.4, .1, -4.4), .09, .09, plate),
      rod(vec(0, -.55, -1.5), vec(-1.2, -1.5, -4.2), .09, .09, plate), ball(.85, plate, elbow.x, elbow.y, elbow.z));

    // grip: 0 = open hand, 1 = closed around the globe
    g.userData.pose = (grip, t) => {
      const open = [-.3, .14, .2], closed = [.1, .42, .5], mix = THREE.MathUtils.lerp;
      fingers.forEach((f, n) => f.joints.forEach((j, i) => j.rotation.y = mix(open[i], closed[i], grip) + Math.sin(t * 2.2 + n * .9 + i) * .045 * (1 - grip * .6)));
      thumb.root.rotation.set(mix(.15, -.28, grip), mix(-.35, .22, grip), 0);
      thumb.joints[1].rotation.y = mix(.05, .55, grip);
      light.emissiveIntensity = 1.2 + grip * 1.6 + Math.sin(t * 5) * .3;
    };
    return g;
  }
  function aiHead() {
    const profile = [[.01, -2.6], [.85, -2.45], [1.45, -1.9], [1.92, -.9], [2.22, .35], [2.2, 1.3], [1.8, 2.1], [1, 2.62], [.01, 2.82]];
    const shell = new THREE.LatheGeometry(new THREE.SplineCurve(profile.map(p => new THREE.Vector2(...p))).getPoints(40), 56);
    const skull = mesh(shell, mat(0x232b48, { metalness: .9, roughness: .34, envMapIntensity: 1.1 }));
    const wire = mesh(shell, new THREE.MeshBasicMaterial({ color: 0xff4466, wireframe: true, transparent: true, opacity: .08, blending: THREE.AdditiveBlending, depthWrite: false }));
    skull.scale.z = .84; wire.scale.set(1.015, 1.015, .853);
    const g = group(skull, wire), eyeMat = redLight(), halos = [];
    for (const side of [-1, 1]) {
      const eye = ball(.4, eyeMat, side * .86, .32, 1.78);
      eye.scale.set(1.2, .3, .4); eye.rotation.z = side * .24;
      const brow = box(1.2, .17, .35, mat(0x56648f, { metalness: .9, roughness: .25, envMapIntensity: 1.4 }), side * .85, .72, 1.76);
      brow.rotation.z = side * .27; brow.rotation.y = side * .36;
      const halo = glow(0xff2f4f, 2.5, .8);
      halo.position.set(side * .86, .32, 2.05); halos.push(halo);
      const ear = cyl(.58, .58, .45, mat(0x56648f, { metalness: .9, roughness: .3, envMapIntensity: 1.2 }), side * 2.2, .1, 0);
      ear.rotation.z = Math.PI / 2;
      const ring = torus(.4, .035, eyeMat, side * 2.45, .1, 0);
      ring.rotation.y = Math.PI / 2;
      g.add(eye, brow, halo, ear, ring);
    }
    for (let i = -3; i <= 3; i++) g.add(box(.09, .42 - Math.abs(i) * .055, .12, eyeMat, i * .23, -1.28, 1.5 - Math.abs(i) * .045));
    const gem = mesh(new THREE.OctahedronGeometry(.24), eyeMat, 0, 1.5, 1.84);
    gem.scale.z = .35;
    g.add(gem, cyl(.8, 1.15, 1.9, mat(0x1b2238, { metalness: .85, roughness: .45 }), 0, -3.1, -.2));
    g.userData = { power(p, t) {
      eyeMat.emissiveIntensity = .25 + p * 2.4 + Math.sin(t * 7) * .2 * p;
      halos.forEach(h => h.material.opacity = p * .85);
      wire.material.opacity = .03 + p * .09 + Math.sin(t * 1.7) * .025;
      gem.rotation.z = t;
    } };
    return g;
  }

  // ---------- light bulb ----------
  function bulb() {
    const profile = [[.5, 0], [.54, .25], [.78, .68], [1.18, 1.33], [1.32, 1.9], [1.18, 2.47], [.74, 2.88], [.01, 3.06]];
    const shell = new THREE.LatheGeometry(new THREE.SplineCurve(profile.map(p => new THREE.Vector2(...p))).getPoints(48), 56);
    const glass = mesh(shell, new THREE.MeshPhysicalMaterial({ color: 0xfff4dd, transparent: true, opacity: .13, roughness: .03, clearcoat: 1, envMapIntensity: 2.4, side: THREE.DoubleSide, depthWrite: false }));
    const silver = mat(0xb9c0cf, { metalness: .95, roughness: .28, envMapIntensity: 1.3 });
    const g = group(cyl(.52, .48, .72, silver, 0, -.34, 0), cyl(.3, .13, .22, 0x15171f, 0, -.8, 0));
    for (const y of [-.08, -.25, -.42, -.59]) { const t = torus(.52, .045, silver, 0, y, 0); t.rotation.x = Math.PI / 2 + .06; g.add(t); }
    g.add(cyl(.05, .15, .95, new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .35, roughness: .1 }), 0, .45, 0));
    for (const s of [-1, 1]) g.add(rod(vec(s * .13, .05, 0), vec(s * .17, .92, 0), .018, .018, silver), rod(vec(s * .17, .92, 0), vec(s * .48, 1.66, 0), .018, .018, silver));
    const path = Array.from({ length: 241 }, (_, i) => {
      const k = i / 240, turn = k * Math.PI * 2 * 20;
      return vec(-.48 + .96 * k + Math.sin(turn) * .012, 1.66 + Math.sin(Math.PI * k) * .2 + Math.sin(turn) * .065, Math.cos(turn) * .065);
    });
    const wireMat = mat(0x553322, { emissive: 0xffa238, emissiveIntensity: 3 });
    const filament = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path), 480, .014, 6), wireMat);
    const halo = glow(0xff9d2e, 4.6, .7), core = glow(0xffedbc, 1.7, .9), light = new THREE.PointLight(0xffa640, 9, 8);
    for (const o of [halo, core, light]) o.position.set(0, 1.8, 0);
    g.add(filament, core, halo, light, glass);
    g.userData.shine = k => { // k: 0 = burnt out, 1 = full light
      wireMat.emissiveIntensity = 3.2 * k;
      halo.material.opacity = .65 * k; core.material.opacity = .85 * k; light.intensity = 9 * k;
      filament.rotation.z = k === 0 ? -.07 : 0;
    };
    return g;
  }
  // ---------- smartphone with a live screen ----------
  function roundedShape(w, h, r) {
    const s = new THREE.Shape(), x = w / 2, y = h / 2;
    s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r);
    s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y);
    s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
    return s;
  }
  function slab(w, h, r, depth, bevel, material) {
    const geo = new THREE.ExtrudeGeometry(roundedShape(w, h, r), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 16 });
    geo.center();
    return new THREE.Mesh(geo, material);
  }
  function phone() {
    const frame = mat(0x9aa0b0, { metalness: .95, roughness: .26, envMapIntensity: 1.4 });
    const dark = mat(0x05060a, { metalness: .3, roughness: .15, envMapIntensity: .8 });
    const g = group(slab(2.04, 4.24, .34, .15, .05, frame));
    const front = slab(2.0, 4.2, .32, .02, .008, dark); front.position.z = .122;
    g.add(front);
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 1100;
    const picture = new THREE.CanvasTexture(canvas);
    picture.colorSpace = THREE.SRGBColorSpace;
    picture.anisotropy = 8;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.88, 4.04), new THREE.MeshBasicMaterial({ map: picture, transparent: true, toneMapped: false }));
    screen.position.z = .147;
    const island = capsule(.075, .34, dark, 0, 1.82, .152);
    island.rotation.z = Math.PI / 2; island.scale.z = .15;
    g.add(screen, island);
    // camera block on the back, and side buttons
    const block = slab(.95, .95, .22, .03, .025, frame); block.position.set(-.42, 1.45, -.15);
    g.add(block);
    for (const [x, y] of [[-.62, 1.66], [-.62, 1.24], [-.22, 1.45]]) {
      const ring = cyl(.17, .17, .09, frame, x, y, -.2), glass = cyl(.12, .12, .1, dark, x, y, -.21);
      ring.rotation.x = glass.rotation.x = Math.PI / 2;
      g.add(ring, glass);
    }
    g.add(box(.05, .5, .1, frame, 1.09, .8, 0), box(.05, .32, .1, frame, -1.09, 1.05, 0), box(.05, .32, .1, frame, -1.09, .62, 0));

    // speed and battery in percent
    g.userData.draw = (speed, health, warn) => {
      const c = canvas.getContext('2d'), good = speed >= 90 ? '#4be3a0' : speed >= 70 ? '#ffc24a' : '#ff6b5e';
      c.clearRect(0, 0, 512, 1100);
      const back = c.createLinearGradient(0, 0, 0, 1100);
      back.addColorStop(0, '#1b2b63'); back.addColorStop(1, '#070b1c');
      c.fillStyle = back; c.beginPath(); c.roundRect(0, 0, 512, 1100, 70); c.fill();
      c.textAlign = 'center'; c.fillStyle = '#a8b6da'; c.font = '600 40px Inter, Segoe UI, sans-serif';
      c.fillText('PHONE SPEED', 256, 215);
      c.lineWidth = 38; c.lineCap = 'round';
      c.strokeStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.arc(256, 450, 165, Math.PI * .75, Math.PI * 2.25); c.stroke();
      c.strokeStyle = good; c.beginPath(); c.arc(256, 450, 165, Math.PI * .75, Math.PI * (.75 + 1.5 * speed / 100)); c.stroke();
      c.fillStyle = '#fff'; c.font = '700 112px Space Grotesk, Segoe UI, sans-serif';
      c.fillText(speed + '%', 256, 488);
      c.fillStyle = '#a8b6da'; c.font = '600 40px Inter, Segoe UI, sans-serif';
      c.fillText('BATTERY HEALTH', 256, 740);
      c.strokeStyle = '#e8eeff'; c.lineWidth = 8; c.beginPath(); c.roundRect(96, 780, 300, 120, 26); c.stroke();
      c.fillStyle = '#e8eeff'; c.fillRect(408, 815, 18, 50);
      c.fillStyle = health >= 85 ? '#4be3a0' : health >= 75 ? '#ffc24a' : '#ff6b5e';
      c.beginPath(); c.roundRect(112, 796, 268 * health / 100, 88, 16); c.fill();
      c.fillStyle = '#fff'; c.font = '700 58px Space Grotesk, Segoe UI, sans-serif';
      c.fillText(health + '%', 256, 968);
      if (warn) { c.fillStyle = '#ff6b5e'; c.font = '700 38px Inter, Segoe UI, sans-serif'; c.fillText('⚠ May shut down', 256, 1040); }
      picture.needsUpdate = true;
    };
    g.userData.draw(100, 100, false);
    return g;
  }

  function padlock() {
    const gold = mat(0xffc24a, { metalness: .9, roughness: .25, envMapIntensity: 1.4 });
    const shackle = mesh(new THREE.TorusGeometry(.36, .1, 14, 40, Math.PI), gold, 0, .42, 0);
    return group(box(1.05, .82, .36, gold, 0, 0, 0), shackle, ball(.12, 0x2a1a05, 0, .06, .19), box(.08, .24, .06, 0x2a1a05, 0, -.11, .19));
  }

  return { THREE, mat, mesh, box, ball, cyl, torus, group, glow, rod, person, robot, truck, building, coin, globe, arc, latLon, hand, aiHead, bulb, phone, padlock };
};
