
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

/**
 * Genera una sección de macramé plano tradicional.
 * Los cordones laterales se cruzan alrededor de dos cordones centrales.
 */
export function crearMacrame(escena, opciones = {}) {
  const {
    color = '#a52b30',
    nudos = 28,
    radio = 1.8,
    grosor = 0.045
  } = opciones;

  const grupo = new THREE.Group();
  escena.add(grupo);

  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.88,
    metalness: 0
  });

  const materialLuz = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color).multiplyScalar(1.18),
    roughness: 0.9
  });

  const materialSombra = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color).multiplyScalar(0.78),
    roughness: 0.9
  });

  const segmentos = 12;
  const paso = (Math.PI * 2) / nudos;

  // Construye un cordón siguiendo una curva.
  function cordon(puntos, grosorCordón, mat) {
    const curva = new THREE.CatmullRomCurve3(puntos);
    const geometria = new THREE.TubeGeometry(
      curva,
      Math.max(24, puntos.length * 4),
      grosorCordón,
      segmentos,
      false
    );

    const malla = new THREE.Mesh(geometria, mat);
    grupo.add(malla);
    return malla;
  }

  // Dos cordones centrales que recorren toda la manilla.
  function crearNucleo(desplazamiento) {
    const puntos = [];

    for (let i = 0; i <= 500; i++) {
      const t = (i / 500) * Math.PI * 2;

      puntos.push(new THREE.Vector3(
        (radio + desplazamiento) * Math.cos(t),
        0,
        (radio + desplazamiento) * Math.sin(t)
      ));
    }

    const curva = new THREE.CatmullRomCurve3(puntos);
    const geometria = new THREE.TubeGeometry(
      curva,
      500,
      grosor * 0.65,
      10,
      false
    );

    grupo.add(new THREE.Mesh(geometria, materialSombra));
  }

  crearNucleo(-grosor * 0.7);
  crearNucleo(grosor * 0.7);

  // Cada nudo se construye como dos medios nudos entrelazados.
  for (let i = 0; i < nudos; i++) {
    const t = i * paso;
    const centro = new THREE.Vector3(
      radio * Math.cos(t),
      0,
      radio * Math.sin(t)
    );

    const tangente = new THREE.Vector3(
      -Math.sin(t),
      0,
      Math.cos(t)
    );

    const radial = new THREE.Vector3(
      Math.cos(t),
      0,
      Math.sin(t)
    );

    const ancho = paso * radio * 0.43;
    const alto = grosor * 1.65;

    function punto(x, y, z) {
      return centro.clone()
        .addScaledVector(tangente, x)
        .addScaledVector(radial, z)
        .add(new THREE.Vector3(0, y, 0));
    }

    // Cordón izquierdo: pasa por encima y rodea el núcleo.
    const izquierda = [
      punto(-ancho, 0, 0),
      punto(-ancho * 0.65, alto, grosor),
      punto(-ancho * 0.15, alto * 1.5, grosor * 1.5),
      punto(ancho * 0.15, alto * 0.7, grosor),
      punto(ancho * 0.5, -alto * 0.5, 0),
      punto(ancho, 0, 0)
    ];

    // Cordón derecho: cruza en sentido contrario.
    const derecha = [
      punto(ancho, 0, 0),
      punto(ancho * 0.65, alto, -grosor),
      punto(ancho * 0.15, alto * 1.5, -grosor * 1.5),
      punto(-ancho * 0.15, alto * 0.7, -grosor),
      punto(-ancho * 0.5, -alto * 0.5, 0),
      punto(-ancho, 0, 0)
    ];

    cordon(izquierda, grosor, materialLuz);
    cordon(derecha, grosor, material);
  }

  return grupo;
}
