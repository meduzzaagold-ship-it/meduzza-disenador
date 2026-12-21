
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

export function crearMacrame(escena, opciones = {}) {
  const {
    color = '#a52b30',
    nudos = 36,
    radio = 1.8,
    grosor = 0.035
  } = opciones;

  const grupo = new THREE.Group();
  const base = new THREE.Color(color);

  const material = new THREE.MeshStandardMaterial({
    color: base,
    roughness: 0.82,
    metalness: 0
  });

  const materialLuz = new THREE.MeshStandardMaterial({
    color: base.clone().multiplyScalar(1.2),
    roughness: 0.78
  });

  const materialSombra = new THREE.MeshStandardMaterial({
    color: base.clone().multiplyScalar(0.65),
    roughness: 0.9
  });

  const paso = (Math.PI * 2) / nudos;
  const ancho = radio * paso * 0.43;
  const alto = grosor * 1.5;

  function crearCordon(puntos, radioCordon, mat) {
    const curva = new THREE.CatmullRomCurve3(
      puntos,
      false,
      'centripetal'
    );

    const geometria = new THREE.TubeGeometry(
      curva,
      Math.max(16, puntos.length * 8),
      radioCordon,
      8,
      false
    );

    grupo.add(new THREE.Mesh(geometria, mat));
  }

  // Dos cordones centrales paralelos.
  for (const desplazamiento of [-grosor * 0.65, grosor * 0.65]) {
    const puntos = [];

    for (let i = 0; i <= 240; i++) {
      const t = (i / 240) * Math.PI * 2;
      puntos.push(new THREE.Vector3(
        (radio + desplazamiento) * Math.cos(t),
        0,
        (radio + desplazamiento) * Math.sin(t)
      ));
    }

    const curva = new THREE.CatmullRomCurve3(puntos);
    const geometria = new THREE.TubeGeometry(
      curva,
      240,
      grosor * 0.55,
      8,
      false
    );

    grupo.add(new THREE.Mesh(geometria, materialSombra));
  }

  // Nudos planos repetidos alrededor de la pulsera.
  for (let i = 0; i < nudos; i++) {
    const angulo = i * paso;

    const centro = new THREE.Vector3(
      radio * Math.cos(angulo),
      0,
      radio * Math.sin(angulo)
    );

    const tangente = new THREE.Vector3(
      -Math.sin(angulo),
      0,
      Math.cos(angulo)
    );

    const radial = new THREE.Vector3(
      Math.cos(angulo),
      0,
      Math.sin(angulo)
    );

    function punto(x, y, z) {
      return centro.clone()
        .addScaledVector(tangente, x)
        .addScaledVector(radial, z)
        .add(new THREE.Vector3(0, y, 0));
    }

    // Primera mitad del nudo cuadrado.
    const primeraMitad = [
      punto(-ancho, 0, -grosor),
      punto(-ancho * 0.75, alto, -grosor),
      punto(-ancho * 0.25, alto, 0),
      punto(ancho * 0.25, alto, grosor),
      punto(ancho * 0.75, 0, grosor),
      punto(ancho, 0, grosor)
    ];

    // Segunda mitad: cruce en sentido contrario.
    const segundaMitad = [
      punto(ancho, 0, -grosor),
      punto(ancho * 0.75, -alto, -grosor),
      punto(ancho * 0.25, -alto, 0),
      punto(-ancho * 0.25, -alto, grosor),
      punto(-ancho * 0.75, 0, grosor),
      punto(-ancho, 0, grosor)
    ];

    crearCordon(
      primeraMitad,
      grosor,
      materialLuz
    );

    crearCordon(
      segundaMitad,
      grosor,
      material
    );
  }

  grupo.rotation.x = -0.12;
  escena.add(grupo);

  return grupo;
}
