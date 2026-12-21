
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

export function crearVisor3D(contenedor) {
  const escena = new THREE.Scene();
  escena.background = new THREE.Color('#eee7dc');

  const camara = new THREE.PerspectiveCamera(
    32,
    contenedor.clientWidth / contenedor.clientHeight,
    0.1,
    100
  );

  camara.position.set(0, 3.5, 7.5);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(contenedor.clientWidth, contenedor.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  contenedor.innerHTML = '';
  contenedor.appendChild(renderer.domElement);

  escena.add(new THREE.HemisphereLight(0xffffff, 0xb5a18b, 2));

  const luz1 = new THREE.DirectionalLight(0xffffff, 3);
  luz1.position.set(4, 6, 5);
  escena.add(luz1);

  const luz2 = new THREE.DirectionalLight(0xffdfb0, 2);
  luz2.position.set(-5, 3, -3);
  escena.add(luz2);

  const luz3 = new THREE.PointLight(0xffffff, 1.5);
  luz3.position.set(0, 5, 0);
  escena.add(luz3);

  const grupo = new THREE.Group();
  escena.add(grupo);

  const radio = 1.8;

  function materialMetal(color = '#d6ad65') {
    return new THREE.MeshStandardMaterial({
      color,
      metalness: 0.95,
      roughness: 0.2
    });
  }

  function colorHilo(color) {
    const colores = {
      Rojo: '#a52b30',
      Blanco: '#eee9df',
      Negro: '#252525'
    };
    return colores[color] || '#a52b30';
  }

  function limpiar() {
    grupo.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose();

      if (obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material.forEach(m => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });

    grupo.clear();
  }

  // Base de hilo trenzado alrededor de la muñeca
  function crearTrenza(color, fase, grosor, frecuencia) {
    const puntos = [];

    const segmentos = 500;

    for (let i = 0; i <= segmentos; i++) {
      const t = (i / segmentos) * Math.PI * 2;

      const onda = Math.sin(t * frecuencia + fase) * 0.045;
      const radioActual = radio + onda;

      puntos.push(new THREE.Vector3(
        Math.cos(t) * radioActual,
        Math.sin(t * frecuencia + fase) * 0.035,
        Math.sin(t) * radioActual
      ));
    }

    const curva = new THREE.CatmullRomCurve3(puntos);

    const geometria = new THREE.TubeGeometry(
      curva,
      500,
      grosor,
      8,
      false
    );

    const material = new THREE.MeshStandardMaterial({
      color: colorHilo(color),
      roughness: 0.82,
      metalness: 0
    });

    const hilo = new THREE.Mesh(geometria, material);
    grupo.add(hilo);
  }

  // Pequeñas fibras superficiales para dar textura al hilo
  function crearFibra(color, fase, grosor, frecuencia) {
    const puntos = [];

    for (let i = 0; i <= 400; i++) {
      const t = (i / 400) * Math.PI * 2;
      const r = radio + Math.sin(t * frecuencia + fase) * 0.045;

      puntos.push(new THREE.Vector3(
        Math.cos(t) * (r + 0.012),
        Math.sin(t * frecuencia + fase) * 0.035,
        Math.sin(t) * (r + 0.012)
      ));
    }

    const curva = new THREE.CatmullRomCurve3(puntos);

    const geometria = new THREE.TubeGeometry(
      curva,
      400,
      grosor,
      5,
      false
    );

    const material = new THREE.MeshStandardMaterial({
      color: colorHilo(color),
      roughness: 0.95
    });

    grupo.add(new THREE.Mesh(geometria, material));
  }

  function crearBalines(item) {
    const cantidad = Math.min(Number(item.quantity) || 1, 80);
    const radioBalin = Math.max(
      0.045,
      Math.min(0.11, (parseFloat(item.size) || 5) * 0.012)
    );

    let color = '#d5a64b';

    if ((item.name || '').toLowerCase().includes('rosado')) {
      color = '#d99a9d';
    }

    const geometria = new THREE.SphereGeometry(radioBalin, 24, 20);
    const material = materialMetal(color);

    for (let i = 0; i < cantidad; i++) {
      const t = (i / cantidad) * Math.PI * 2;

      const esfera = new THREE.Mesh(geometria, material.clone());

      esfera.position.set(
        Math.cos(t) * radio,
        0,
        Math.sin(t) * radio
      );

      esfera.scale.set(1, 1, 1);
      grupo.add(esfera);
    }
  }

  function crearNeoprenos(item) {
    const cantidad = Math.min(Number(item.quantity) || 1, 60);
    const colores = {
      Amarillo: '#e5bd39',
      'Azul Petróleo': '#155b66',
      'Azul Rey': '#1648a0',
      Beige: '#c8ad87',
      Blanco: '#eee9df',
      Lila: '#a88bbd',
      Negro: '#222222',
      Rojo: '#a52b30',
      Rosado: '#d78fa4',
      Verde: '#54865a'
    };

    const color = colores[item.color] || '#333333';

    const geometria = new THREE.TorusGeometry(
      0.085,
      0.045,
      16,
      32
    );

    const material = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.48,
      metalness: 0.05
    });

    for (let i = 0; i < cantidad; i++) {
      const t = (i / cantidad) * Math.PI * 2;

      const pieza = new THREE.Mesh(geometria, material.clone());

      pieza.position.set(
        Math.cos(t) * radio,
        0,
        Math.sin(t) * radio
      );

      pieza.rotation.y = -t;
      grupo.add(pieza);
    }
  }

  function crearDije(item) {
    const geometria = new THREE.OctahedronGeometry(0.16, 1);
    const material = materialMetal('#d6ad65');

    const dije = new THREE.Mesh(geometria, material);

    dije.position.set(0, 0.12, radio);
    grupo.add(dije);
  }

  function actualizar(diseno = {}) {
    limpiar();

    const tejidos = {
      Zigzag: 14,
      'Macramé': 20,
      'Macramé doble': 24,
      ADN: 28,
      'Nudos de protección': 16
    };

    const frecuencia = tejidos[diseno.weave] || 20;
    const hilos = diseno.threads?.length ? diseno.threads : ['Rojo'];

    hilos.forEach((color, i) => {
      const fase = (i / hilos.length) * Math.PI;

      crearTrenza(
        color,
        fase,
        hilos.length > 1 ? 0.055 : 0.075,
        frecuencia
      );

      crearFibra(
        color,
        fase + 0.5,
        0.012,
        frecuencia
      );
    });

    (diseno.materials || []).forEach(item => {
      if (item.type === 'Balín') crearBalines(item);
      if (item.type === 'Neopreno') crearNeoprenos(item);

      if (item.type === 'Dije') {
        for (let i = 0; i < Math.min(item.quantity, 5); i++) {
          crearDije(item);
        }
      }
    });
  }

  let arrastrando = false;
  let anteriorX = 0;
  let anteriorY = 0;

  renderer.domElement.addEventListener('pointerdown', e => {
    arrastrando = true;
    anteriorX = e.clientX;
    anteriorY = e.clientY;
    renderer.domElement.setPointerCapture(e.pointerId);
  });

  renderer.domElement.addEventListener('pointermove', e => {
    if (!arrastrando) return;

    grupo.rotation.y += (e.clientX - anteriorX) * 0.008;
    grupo.rotation.x += (e.clientY - anteriorY) * 0.004;

    anteriorX = e.clientX;
    anteriorY = e.clientY;
  });

  renderer.domElement.addEventListener('pointerup', () => {
    arrastrando = false;
  });

  renderer.domElement.addEventListener('pointercancel', () => {
    arrastrando = false;
  });

  renderer.domElement.addEventListener('wheel', e => {
    e.preventDefault();

    camara.position.z += e.deltaY * 0.004;
    camara.position.z = Math.max(4, Math.min(11, camara.position.z));
  }, { passive: false });

  const observador = new ResizeObserver(() => {
    const width = contenedor.clientWidth;
    const height = contenedor.clientHeight;

    if (!width || !height) return;

    camara.aspect = width / height;
    camara.updateProjectionMatrix();
    renderer.setSize(width, height);
  });

  observador.observe(contenedor);

  function animar() {
    requestAnimationFrame(animar);
    renderer.render(escena, camara);
  }

  camara.lookAt(0, 0, 0);
  animar();

  return {
    actualizar,
    escena,
    camara,
    renderer,
    grupo
  };
}
