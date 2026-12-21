import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

export function crearMacrame(escena, opciones = {}) {
  const {
    color = '#a52b30',
    nudos = 36,
    radio = 1.8,
    grosor = 0.035,
    ancho = 'mediano'
  } = opciones;

  const medidas = {
    delgado: { ancho: 0.105, grosor: 0.026 },
    mediano: { ancho: 0.17, grosor: 0.035 },
    ancho: { ancho: 0.25, grosor: 0.043 }
  };

  const medida = medidas[ancho] || medidas.mediano;
  const anchoNudo = medida.ancho;
  const grosorHilo = Math.max(grosor, medida.grosor);

  const grupo = new THREE.Group();
  const base = new THREE.Color(color);

  const material = new THREE.MeshStandardMaterial({
    color: base,
    roughness: 0.82
  });

  const materialLuz = new THREE.MeshStandardMaterial({
    color: base.clone().multiplyScalar(1.22),
    roughness: 0.76
  });

  const materialSombra = new THREE.MeshStandardMaterial({
    color: base.clone().multiplyScalar(0.62),
    roughness: 0.9
  });

  const paso = Math.PI * 2 / nudos;

  function crearCordon(puntos, radioHilo, materialHilo) {
    const curva = new THREE.CatmullRomCurve3(puntos);
    const geometria = new THREE.TubeGeometry(
      curva,
      Math.max(20, puntos.length * 10),
      radioHilo,
      10,
      false
    );

    grupo.add(new THREE.Mesh(geometria, materialHilo));
  }

  function punto(centro, tangente, radial, x, y, z) {
    return centro.clone()
      .addScaledVector(tangente, x)
      .add(new THREE.Vector3(0, y, 0))
      .addScaledVector(radial, z);
  }

  // Dos cordones centrales continuos.
  for (const lado of [-1, 1]) {
    const puntos = [];

    for (let i = 0; i <= 400; i++) {
      const t = i / 400 * Math.PI * 2;

      puntos.push(new THREE.Vector3(
        (radio + lado * grosorHilo * 0.65) * Math.cos(t),
        lado * anchoNudo * 0.16,
        (radio + lado * grosorHilo * 0.65) * Math.sin(t)
      ));
    }

    const curva = new THREE.CatmullRomCurve3(puntos);
    const geometria = new THREE.TubeGeometry(
      curva, 400, grosorHilo * 0.58, 10, false
    );

    grupo.add(new THREE.Mesh(geometria, materialSombra));
  }

  // Nudos cuadrados repetidos alrededor de la manilla.
  for (let i = 0; i < nudos; i++) {
    const a = i * paso;

    const centro = new THREE.Vector3(
      radio * Math.cos(a),
      0,
      radio * Math.sin(a)
    );

    const tangente = new THREE.Vector3(
      -Math.sin(a), 0, Math.cos(a)
    );

    const radial = new THREE.Vector3(
      Math.cos(a), 0, Math.sin(a)
    );

    const mitad = paso * radio * 0.48;
    const w = anchoNudo * 0.5;
    const z = grosorHilo * 0.75;

    // Primer cordón de trabajo.
    const cordonA = [
      punto(centro,tangente,radial,-mitad,-w,z),
      punto(centro,tangente,radial,-mitad*0.55,-w,z*1.5),
      punto(centro,tangente,radial,0,w,z*1.5),
      punto(centro,tangente,radial,mitad*0.55,w,z),
      punto(centro,tangente,radial,mitad,w,z)
    ];

    // Segundo cordón: cruce en sentido contrario.
    const cordonB = [
      punto(centro,tangente,radial,mitad,-w,-z),
      punto(centro,tangente,radial,mitad*0.55,-w,-z*1.5),
      punto(centro,tangente,radial,0,w,-z*1.5),
      punto(centro,tangente,radial,-mitad*0.55,w,-z),
      punto(centro,tangente,radial,-mitad,w,-z)
    ];

    crearCordon(cordonA, grosorHilo, materialLuz);
    crearCordon(cordonB, grosorHilo, material);
  }

  escena.add(grupo);
  return grupo;
}
