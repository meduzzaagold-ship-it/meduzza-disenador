
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

export function crearVisor3D(contenedor) {
  const escena = new THREE.Scene();
  escena.background = new THREE.Color('#f7f4ef');

  const camara = new THREE.PerspectiveCamera(
    35,
    contenedor.clientWidth / contenedor.clientHeight,
    0.1,
    100
  );
  camara.position.set(0, 3, 8);

  const renderizador = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
  });

  renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderizador.setSize(contenedor.clientWidth, contenedor.clientHeight);
  renderizador.shadowMap.enabled = true;
  renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
  renderizador.outputColorSpace = THREE.SRGBColorSpace;
  renderizador.toneMapping = THREE.ACESFilmicToneMapping;
  renderizador.toneMappingExposure = 1.2;

  contenedor.innerHTML = '';
  contenedor.appendChild(renderizador.domElement);

  const luzAmbiente = new THREE.HemisphereLight(
    0xffffff,
    0x8c7765,
    2
  );
  escena.add(luzAmbiente);

  const luzPrincipal = new THREE.DirectionalLight(0xffffff, 3);
  luzPrincipal.position.set(4, 6, 5);
  luzPrincipal.castShadow = true;
  escena.add(luzPrincipal);

  const luzRelleno = new THREE.PointLight(0xffd9a0, 40);
  luzRelleno.position.set(-4, 2, -3);
  escena.add(luzRelleno);

  const grupo = new THREE.Group();
  escena.add(grupo);

  let arrastrando = false;
  let posicionAnterior = 0;

  renderizador.domElement.addEventListener('pointerdown', e => {
    arrastrando = true;
    posicionAnterior = e.clientX;
    renderizador.domElement.setPointerCapture(e.pointerId);
  });

  renderizador.domElement.addEventListener('pointermove', e => {
    if (!arrastrando) return;
    const diferencia = e.clientX - posicionAnterior;
    grupo.rotation.y += diferencia * 0.01;
    posicionAnterior = e.clientX;
  });

  renderizador.domElement.addEventListener('pointerup', () => {
    arrastrando = false;
  });

  renderizador.domElement.addEventListener('wheel', e => {
    camara.position.z = THREE.MathUtils.clamp(
      camara.position.z + e.deltaY * 0.005,
      4,
      13
    );
  });

  function animar() {
    requestAnimationFrame(animar);
    renderizador.render(escena, camara);
  }

  animar();

  return {
    escena,
    camara,
    renderizador,
    grupo
  };
}
