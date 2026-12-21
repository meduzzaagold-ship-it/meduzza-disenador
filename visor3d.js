
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

export function crearVisor3D(contenedor) {
  const escena = new THREE.Scene();
  escena.background = new THREE.Color('#f7f4ef');

  const camara = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camara.position.set(0, 3.8, 7);
  camara.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  contenedor.innerHTML = '';
  contenedor.appendChild(renderer.domElement);

  escena.add(new THREE.HemisphereLight(0xffffff, 0x8a7560, 2));

  const luz = new THREE.DirectionalLight(0xffffff, 3.5);
  luz.position.set(3, 6, 5);
  luz.castShadow = true;
  escena.add(luz);

  const relleno = new THREE.PointLight(0xffdca5, 35);
  relleno.position.set(-4, 2, -3);
  escena.add(relleno);

  const grupo = new THREE.Group();
  escena.add(grupo);

  const suelo = new THREE.Mesh(
    new THREE.CircleGeometry(4, 64),
    new THREE.MeshStandardMaterial({
      color: '#eee5d9',
      roughness: 1
    })
  );
  suelo.rotation.x = -Math.PI / 2;
  suelo.position.y = -0.65;
  suelo.receiveShadow = true;
  escena.add(suelo);

  const R = 1.85;

  const colores = {
    Rojo: '#bd2635',
    Blanco: '#f3eee3',
    Negro: '#292622'
  };

  const neoprenos = {
    Amarillo: '#e9c43d',
    'Azul Petróleo': '#176878',
    'Azul Rey': '#244bba',
    Beige: '#d4bd9d',
    Blanco: '#f4f0e8',
    Lila: '#b99acb',
    Negro: '#292622',
    Rojo: '#c52f35',
    Rosado: '#e99eb6',
    Verde: '#57936b'
  };

  function materialHilo(color) {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: 0.88
    });
  }

  function limpiar() {
    while (grupo.children.length) {
      const objeto = grupo.children[0];
      grupo.remove(objeto);
      objeto.geometry?.dispose();
      if (Array.isArray(objeto.material)) {
        objeto.material.forEach(m => m.dispose());
      } else {
        objeto.material?.dispose();
      }
    }
  }

  function crearTrenza(color, fase, vueltas, grosor) {
    const puntos = [];
    const cantidad = 1800;

    for (let i = 0; i <= cantidad; i++) {
      const t = i / cantidad * Math.PI * 2;
      const ondulacion = Math.sin(t * vueltas + fase);

      puntos.push(new THREE.Vector3(
        Math.cos(t) * (R + ondulacion * 0.045),
        Math.sin(t * vueltas + fase) * 0.045,
        Math.sin(t) * (R + ondulacion * 0.045)
      ));
    }

    const curva = new THREE.CatmullRomCurve3(puntos);
    const geometria = new THREE.TubeGeometry(
      curva, 1800, grosor, 8, false
    );

    const hilo = new THREE.Mesh(geometria, materialHilo(color));
    hilo.castShadow = true;
    grupo.add(hilo);
  }

  function crearBalines(material, cantidad) {
    const oro = new THREE.MeshStandardMaterial({
      color: material.name.toLowerCase().includes('rosado')
        ? '#d9a1a9' : '#d6ad59',
      metalness: 0.92,
      roughness: 0.2
    });

    const piezas = Math.min(cantidad, 80);

    for (let i = 0; i < piezas; i++) {
      const a = i / piezas * Math.PI * 2;
      const pieza = new THREE.Mesh(
        new THREE.SphereGeometry(0.105, 32, 24),
        oro
      );

      pieza.scale.set(1, 1, 1);
      pieza.position.set(
        Math.cos(a) * R,
        0.10,
        Math.sin(a) * R
      );

      pieza.castShadow = true;
      grupo.add(pieza);
    }
  }

  function crearNeoprenos(material, cantidad) {
    const nombreColor = material.name
      .replace(/^Neopreno (liso|ranurado) /, '')
      .replace(/ \d+ mm$/, '');

    const color = neoprenos[nombreColor] || '#777777';
    const ranurado = material.name.includes('ranurado');

    const acabado = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.48
    });

    const piezas = Math.min(cantidad, 60);

    for (let i = 0; i < piezas; i++) {
      const a = i / piezas * Math.PI * 2;
      const pieza = new THREE.Mesh(
        new THREE.TorusGeometry(0.09, 0.055, 12, 24),
        acabado
      );

      pieza.position.set(
        Math.cos(a) * R,
        0.10,
        Math.sin(a) * R
      );
      pieza.rotation.x = Math.PI / 2;
      pieza.castShadow = true;
      grupo.add(pieza);

      if (ranurado) {
        const aro = new THREE.Mesh(
          new THREE.TorusGeometry(0.09, 0.009, 8, 24),
          new THREE.MeshStandardMaterial({
            color: '#333333',
            roughness: 0.7
          })
        );
        aro.position.copy(pieza.position);
        aro.rotation.copy(pieza.rotation);
        grupo.add(aro);
      }
    }
  }

  function crearDije(material) {
    const oro = new THREE.MeshStandardMaterial({
      color: '#d6ad59',
      metalness: 0.95,
      roughness: 0.18
    });

    const dije = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.20, 1),
      oro
    );

    dije.position.set(0, -0.23, R);
    dije.castShadow = true;
    grupo.add(dije);
  }

  function actualizar(diseno = {}) {
    limpiar();

    const hilos = diseno.threads?.length
      ? diseno.threads
      : ['Beige'];

    const tejido = diseno.weave || 'Macramé';

    hilos.forEach((color, i) => {
      const vueltas = tejido === 'ADN' ? 24 :
        tejido === 'Zigzag' ? 38 :
        tejido === 'Macramé doble' ? 52 : 42;

      crearTrenza(
        colores[color] || '#bda98c',
        i * 2.1,
        vueltas,
        hilos.length > 1 ? 0.038 : 0.055
      );
    });

    if (tejido === 'Macramé doble') {
      crearTrenza('#c9a66d', 1.5, 52, 0.025);
    }

    (diseno.materials || []).forEach(item => {
      if (item.type === 'Balin') {
        crearBalines(item, item.qty);
      }

      if (item.type === 'Neopreno') {
        crearNeoprenos(item, item.qty);
      }

      if (item.type === 'Dije') {
        for (let i = 0; i < Math.min(item.qty, 5); i++) {
          crearDije(item);
        }
      }
    });
  }

  let arrastrando = false;
  let anteriorX = 0;
  let anteriorY = 0;

  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.cursor = 'grab';
  renderer.domElement.style.touchAction = 'none';

  renderer.domElement.addEventListener('pointerdown', e => {
    arrastrando = true;
    anteriorX = e.clientX;
    anteriorY = e.clientY;
    renderer.domElement.setPointerCapture(e.pointerId);
    renderer.domElement.style.cursor = 'grabbing';
  });

  renderer.domElement.addEventListener('pointermove', e => {
    if (!arrastrando) return;

    grupo.rotation.y += (e.clientX - anteriorX) * 0.009;
    grupo.rotation.x += (e.clientY - anteriorY) * 0.005;

    anteriorX = e.clientX;
    anteriorY = e.clientY;
  });

  function soltar() {
    arrastrando = false;
    renderer.domElement.style.cursor = 'grab';
  }

  renderer.domElement.addEventListener('pointerup', soltar);
  renderer.domElement.addEventListener('pointercancel', soltar);

  renderer.domElement.addEventListener('wheel', e => {
    e.preventDefault();
    camara.position.z = THREE.MathUtils.clamp(
      camara.position.z + e.deltaY * 0.004,
      4,
      11
    );
  }, { passive: false });

  function ajustarTamano() {
    const ancho = contenedor.clientWidth || 350;
    const alto = contenedor.clientHeight || 350;
    camara.aspect = ancho / alto;
    camara.updateProjectionMatrix();
    renderer.setSize(ancho, alto);
  }

  const observador = new ResizeObserver(ajustarTamano);
  observador.observe(contenedor);
  ajustarTamano();

  function animar() {
    requestAnimationFrame(animar);
    renderer.render(escena, camara);
  }

  actualizar();
  animar();

  return { actualizar, escena, camara, renderer, grupo };
}
