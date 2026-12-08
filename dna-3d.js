/* Método DRAS — símbolo molecular 3D nas seções finais.
   Carrega Three.js como módulo e mantém um fallback visual se WebGL/CDN não estiver disponível. */
(async () => {
  const wrapper = document.querySelector('.closing-experience');
  const host = document.querySelector('.dna-3d-scene');
  const canvas = document.getElementById('dna-3d-canvas');
  if (!wrapper || !host || !canvas) return;

  const fallback = (error) => {
    wrapper.classList.add('dna-fallback-active');
    host.classList.remove('ready');
    console.warn('Método DRAS: cena 3D indisponível; símbolo de apoio ativado.', error);
  };

  let THREE;
  try {
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
  } catch (firstError) {
    try {
      THREE = await import('https://unpkg.com/three@0.160.0/build/three.module.js');
    } catch (secondError) {
      fallback(secondError);
      return;
    }
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = window.matchMedia('(max-width: 760px)').matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'default' });
  } catch (error) {
    fallback(error);
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.8));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(0, 0, 9.4);

  const emblem = new THREE.Group();
  emblem.position.set(mobile ? 0 : 1.65, 0, 0);
  emblem.rotation.set(0.04, -0.22, -0.10);
  emblem.scale.setScalar(mobile ? 0.82 : 1.02);
  scene.add(emblem);

  scene.add(new THREE.AmbientLight(0xffffff, 1.05));
  const keyLight = new THREE.PointLight(0xffe1ad, 30, 24);
  keyLight.position.set(-3.8, 3.8, 5.5); scene.add(keyLight);
  const oliveLight = new THREE.PointLight(0x9aaa68, 19, 20);
  oliveLight.position.set(4, -2.2, 2.5); scene.add(oliveLight);
  const rimLight = new THREE.PointLight(0xffffff, 14, 18);
  rimLight.position.set(0, 1, -4); scene.add(rimLight);

  const goldMetal = new THREE.MeshPhysicalMaterial({
    color: 0xc5a36b, metalness: 0.88, roughness: 0.2,
    clearcoat: 1, clearcoatRoughness: 0.16
  });
  const oliveMetal = new THREE.MeshPhysicalMaterial({
    color: 0x84936a, metalness: 0.82, roughness: 0.24,
    clearcoat: 0.9, clearcoatRoughness: 0.2
  });
  const darkGold = new THREE.MeshPhysicalMaterial({
    color: 0x80683f, metalness: 0.9, roughness: 0.27,
    clearcoat: 0.8
  });

  // Dupla hélice de DNA: duas fitas de esferas entrelaçadas e pontes transversais.
  // A estrutura fica exclusivamente na experiência de encerramento do site.
  const helixHeight = 5.8;
  const helixRadius = 0.82;
  const turns = 1.35;
  const steps = mobile ? 48 : 68;
  const backbonePoints = [[], []];
  const backboneMaterials = [goldMetal, oliveMetal];
  const backboneGeo = new THREE.SphereGeometry(mobile ? 0.092 : 0.105, 28, 24);
  const rungGeo = new THREE.CylinderGeometry(0.025, 0.025, 1, 16, 1, false);
  const direction = new THREE.Vector3(0, 1, 0);

  // Cada fita percorre uma hélice; a segunda começa meia volta à frente.
  for (let strand = 0; strand < 2; strand++) {
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = t * Math.PI * 2 * turns + strand * Math.PI;
      const point = new THREE.Vector3(
        Math.cos(angle) * helixRadius,
        (t - 0.5) * helixHeight,
        Math.sin(angle) * helixRadius
      );
      backbonePoints[strand].push(point);
      const bead = new THREE.Mesh(backboneGeo, backboneMaterials[strand]);
      bead.position.copy(point);
      emblem.add(bead);
    }

    // Ligações longitudinais discretas entre as esferas de cada fita.
    const railMaterial = strand === 0 ? goldMetal : oliveMetal;
    for (let i = 0; i < steps; i++) {
      const a = backbonePoints[strand][i];
      const b = backbonePoints[strand][i + 1];
      const rail = new THREE.Mesh(rungGeo, railMaterial);
      rail.position.copy(a).add(b).multiplyScalar(0.5);
      rail.scale.set(0.72, a.distanceTo(b), 0.72);
      rail.quaternion.setFromUnitVectors(direction, b.clone().sub(a).normalize());
      emblem.add(rail);
    }
  }

  // Pontes que conectam as duas fitas, formando os degraus característicos do DNA.
  const rungCount = mobile ? 15 : 19;
  const rungMaterials = [goldMetal, darkGold, oliveMetal];
  for (let j = 0; j < rungCount; j++) {
    const index = Math.round((j + 0.5) * steps / rungCount);
    const a = backbonePoints[0][index];
    const b = backbonePoints[1][index];
    const bridge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.027, 0.027, 1, 18, 1, false),
      rungMaterials[j % rungMaterials.length]
    );
    bridge.position.copy(a).add(b).multiplyScalar(0.5);
    bridge.scale.y = a.distanceTo(b);
    bridge.quaternion.setFromUnitVectors(direction, b.clone().sub(a).normalize());
    emblem.add(bridge);
    // Pequenas esferas nas extremidades dão acabamento às conexões.
    const capGeo = new THREE.SphereGeometry(0.052, 18, 16);
    const capA = new THREE.Mesh(capGeo, rungMaterials[j % rungMaterials.length]);
    const capB = new THREE.Mesh(capGeo, rungMaterials[j % rungMaterials.length]);
    capA.position.copy(a);
    capB.position.copy(b);
    emblem.add(capA, capB);
  }

  // Aros de luz muito sutis em torno da hélice, sem competir com a estrutura.
  const orbitMaterial = new THREE.MeshBasicMaterial({ color: 0xc8aa76, transparent: true, opacity: 0.22 });
  const orbit1 = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.009, 8, 160), orbitMaterial);
  orbit1.rotation.set(0.82, 0.18, -0.32);
  orbit1.position.y = 0.72;
  emblem.add(orbit1);
  const orbit2 = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.008, 8, 160), orbitMaterial);
  orbit2.rotation.set(-0.82, -0.28, 0.38);
  orbit2.position.y = -0.82;
  emblem.add(orbit2);

  const particleCount = mobile ? 180 : 420;
  const positions = new Float32Array(particleCount * 3);
  for (let i=0;i<particleCount;i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 1.35 + Math.random() * 1.35;
    positions[i*3] = Math.cos(angle) * radius;
    positions[i*3+1] = (Math.random() - .5) * 7.4;
    positions[i*3+2] = Math.sin(angle) * radius;
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions,3));
  const particleMaterial = new THREE.PointsMaterial({
    color: 0xd9bd88, size: mobile ? .025 : .031, transparent: true,
    opacity: .66, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
  });
  const particles = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particles);

  let isVisible = false, frameId = 0, previousTime = 0, scrollAmount = 0;
  const pointerTarget = new THREE.Vector2(0,0);
  const pointerCurrent = new THREE.Vector2(0,0);

  function resize() {
    const rect = wrapper.getBoundingClientRect();
    const width = Math.max(1, wrapper.clientWidth || rect.width);
    const height = Math.max(1, wrapper.clientHeight || rect.height);
    renderer.setSize(width,height,false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    emblem.position.x = mobile ? 0 : Math.min(1.65,width * .0012);
  }
  function updateScroll() {
    const rect = wrapper.getBoundingClientRect();
    scrollAmount = Math.max(0,Math.min(1,(window.innerHeight-rect.top)/(rect.height+window.innerHeight)));
  }
  function onPointer(event) {
    if (mobile || event.pointerType === 'touch') return;
    pointerTarget.set((event.clientX/window.innerWidth-.5)*2,(.5-event.clientY/window.innerHeight)*2);
  }
  function stop() {
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0; previousTime = 0;
  }
  function draw(time) {
    frameId = 0;
    if (!isVisible || document.hidden) return;
    const delta = previousTime ? Math.min((time-previousTime)/1000,.04) : 0;
    previousTime = time;
    if (!reducedMotion) {
      pointerCurrent.lerp(pointerTarget,.035);
      emblem.rotation.y += delta * (.095 + scrollAmount * .12);
      emblem.rotation.x += (pointerCurrent.y*.12 - emblem.rotation.x) * .035;
      emblem.rotation.z += (-.10 + pointerCurrent.x*.085 - emblem.rotation.z) * .035;
      particles.rotation.y = -emblem.rotation.y*.2;
      particles.position.y = -scrollAmount*.45;
      orbit1.rotation.y += delta*.035;
      orbit2.rotation.x -= delta*.025;
    }
    renderer.render(scene,camera);
    host.classList.add('ready');
    wrapper.classList.add('dna-rendered');
    if (!reducedMotion) frameId = requestAnimationFrame(draw);
  }
  function start() {
    if (!isVisible || document.hidden || frameId) return;
    if (reducedMotion) draw(performance.now());
    else frameId = requestAnimationFrame(draw);
  }

  resize(); updateScroll();
  window.addEventListener('resize',resize,{passive:true});
  window.addEventListener('scroll',updateScroll,{passive:true});
  window.addEventListener('pointermove',onPointer,{passive:true});
  document.addEventListener('visibilitychange',() => document.hidden ? stop() : start());

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      isVisible = entries.some(entry => entry.isIntersecting);
      if (isVisible) start(); else stop();
    },{threshold:0.01});
    observer.observe(wrapper);
    window.addEventListener('pagehide',() => observer.disconnect(),{once:true});
  } else {
    isVisible = true; start();
  }

  window.addEventListener('pagehide',() => {
    stop();
    backboneGeo.dispose(); rungGeo.dispose(); particleGeometry.dispose();
    goldMetal.dispose(); oliveMetal.dispose(); darkGold.dispose(); orbitMaterial.dispose(); particleMaterial.dispose();
    renderer.dispose();
  },{once:true});
})().catch(error => console.error('Método DRAS: erro inesperado na animação 3D.',error));
