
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
  camara.position.set(0, 2.5, 8);
  camara.lookAt(0, 0, 0);

  const renderizador = new THREE.WebGLRenderer({ antialias: true });
  renderizador.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderizador.setSize(contenedor.clientWidth, contenedor.clientHeight);
  renderizador.shadowMap.enabled = true;
  renderizador.outputColorSpace = THREE.SRGBColorSpace;
  renderizador.toneMapping = THREE.ACESFilmicToneMapping;
  renderizador.toneMappingExposure = 1.2;
  contenedor.innerHTML = '';
  contenedor.appendChild(renderizador.domElement);

  escena.add(new THREE.HemisphereLight(0xffffff, 0x806050, 2));

  const luz = new THREE.DirectionalLight(0xffffff, 3);
  luz.position.set(4, 6, 5);
  escena.add(luz);

  const grupo = new THREE.Group();
  escena.add(grupo);

  // Aro base de la manilla
  const radio = 2;
  const segmentos = 180;
  const curva = new THREE.CatmullRomCurve3(
    Array.from({ length: segmentos }, (_, i) => {
      const a = (i / segmentos) * Math.PI * 2;
      return new THREE.Vector3(
        Math.cos(a) * radio,
        0,
        Math.sin(a) * radio
      );
    }),
    true
  );

  // Hilos trenzados
  function crearHilo(color, vueltas, fase) {
    const puntos = [];
    const cantidad = 1600;

    for (let i = 0; i <= cantidad; i++) {
      const t = i / cantidad * Math.PI * 2;
      const a = t;
      const desplazamiento = Math.sin(t * vueltas + fase) * 0.055;

      puntos.push(new THREE.Vector3(
        Math.cos(a) * (radio + desplazamiento),
        Math.cos(t * vueltas + fase) * 0.055,
        Math.sin(a) * (radio + desplazamiento)
      ));
    }

    const trayectoria = new THREE.CatmullRomCurve3(puntos);
    const geometria = new THREE.TubeGeometry(
      trayectoria,
      1600,
      0.035,
      8,
      false
    );

    const material = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.85
    });

    const hilo = new THREE.Mesh(geometria, material);
    hilo.castShadow = true;
    grupo.add(hilo);
  }

  crearHilo('#b51e32', 42, 0);
  crearHilo('#ffffff', 42, 2.1);
  crearHilo('#171717', 42, 4.2);

  // Balines metálicos de muestra
  const oro = new THREE.MeshStandardMaterial({
    color: '#d6a64b',
    metalness: 0.9,
    roughness: 0.2
  });

  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    const esfera = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 32, 32),
      oro
    );
    esfera.position.set(
      Math.cos(a) * radio,
      0.12,
      Math.sin(a) * radio
    );
    grupo.add(esfera);
  }

  // Luz y sombra de presentación
  const suelo = new THREE.Mesh(
    new THREE.CircleGeometry(3.5, 64),
    new THREE.MeshStandardMaterial({
      color: '#eee5d9',
      roughness: 1
    })
  );
  suelo.rotation.x = -Math.PI / 2;
  suelo.position.y = -0.55;
  escena.add(suelo);

  let arrastrando = false;
  let anterior = 0;

  renderizador.domElement.addEventListener('pointerdown', e => {
    arrastrando = true;
    anterior = e.clientX;
    renderizador.domElement.setPointerCapture(e.pointerId);
  });

  renderizador.domElement.addEventListener('pointermove', e => {
    if (!arrastrando) return;
    grupo.rotation.y += (e.clientX - anterior) * 0.01;
    anterior = e.clientX;
  });

  renderizador.domElement.addEventListener('pointerup', () => {
    arrastrando = false;
  });

  function animar() {
    requestAnimationFrame(animar);
    renderizador.render(escena, camara);
  }

  animar();

  return { escena, camara, renderizador, grupo };
}
