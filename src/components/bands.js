import {
  BufferGeometry, DoubleSide, Float32BufferAttribute, Group, LatheGeometry,
  Mesh, PerspectiveCamera, Scene, ShaderMaterial, SphereGeometry, TorusGeometry,
  Vector2, Vector3, WebGLRenderer
} from "three";

// A jewellery studio reflected in the polished metal. Evaluating the softboxes
// from the reflection direction keeps them stationary while the rings move.
function studioMaterial(gem = false) {
  return new ShaderMaterial({
    side: DoubleSide,
    defines: gem ? { DIAMOND: 1 } : {},
    vertexShader: `
      varying vec3 viewPosition, viewNormal;
      void main() {
        viewPosition = (modelViewMatrix * vec4(position, 1.)).xyz;
        viewNormal = normalMatrix * normal;
        gl_Position = projectionMatrix * vec4(viewPosition, 1.);
      }`,
    fragmentShader: `
      varying vec3 viewPosition, viewNormal;
      float strip(float pos, float centre, float halfWidth, float blur) {
        return 1. - smoothstep(halfWidth - blur, halfWidth + blur, abs(pos - centre));
      }
      void main() {
        vec3 N = normalize(viewNormal);
        vec3 V = normalize(-viewPosition);
        vec3 R = reflect(-V, N);
        float rim = pow(1. - abs(dot(V, N)), 4.);
        float side = R.x - R.z * .29;
        float ceiling = R.y + R.x * .2;
        #ifdef DIAMOND
          // The alternating crown and pavilion facets return a mixture of white,
          // cool and warm light, with sharp glints at grazing incidence.
          float flash = .5 + .5 * sin(22. * side + 13. * R.y);
          vec3 color = mix(vec3(.21,.27,.34), vec3(1.,1.,.98), smoothstep(-.24,.95,flash));
          color += vec3(.24,.16,.04) * strip(ceiling,.24,.07,.065);
          color += vec3(.24,.34,.36) * strip(side,-.2,.16,.12);
          color += vec3(.42) * rim;
        #else
          float fill = .4 + .35 * ceiling;
          fill += .45 * strip(ceiling,-.55,.25,.23);
          fill += .32 * strip(side,.07,.14,.12);
          fill *= 1. - .89 * strip(ceiling,-.07,.09,.065);
          fill *= 1. - .83 * strip(side,-.48,.08,.07);
          float light = .9 * strip(side,.52,.19,.13) + strip(ceiling,.72,.14,.13);
          light += .8 * strip(side,-.81,.075,.07) + .75 * strip(ceiling,-.64,.046,.04);
          vec3 color = mix(vec3(.21,.085,.027), vec3(1.12,.78,.32), fill);
          color = mix(color, vec3(1.,.98,.84), min(1.,light + rim * .57));
          color += vec3(.19,.23,.33) * pow(max(light,0.), 4.);
        #endif
        gl_FragColor = vec4(color, 1.);
      }`
  });
}

// Revolve a convex comfort-fit cross section with rounded bevels and a
// slightly domed outer face. Unlike a torus, a band has a wide inside wall.
function band(width, material) {
  const section = [
    [.933,0],[.937,.8],[.945,.93],[.958,.99],[.98,1],[1.03,1],
    [1.054,.96],[1.07,.82],[1.097,.38],[1.101,0],[1.097,-.38],
    [1.07,-.82],[1.054,-.96],[1.03,-1],[.98,-1],[.958,-.99],
    [.945,-.93],[.937,-.8],[.933,0]
  ];
  const shape = section.map(([radius, height]) => new Vector2(radius, height * width));
  const mesh = new Mesh(new LatheGeometry(shape, 112), material);
  mesh.rotation.x = Math.PI / 2;
  return mesh;
}

function brilliant() {
  const vertices = [];
  const point = (i, radius, y) => [Math.cos(i * Math.PI / 8) * radius, y, Math.sin(i * Math.PI / 8) * radius];
  for (let i = 0; i < 16; i++) {
    const a = point(i, .279, .165);
    const b = point(i + 1, .279, .165);
    const c = point(i + .5, .177, .28);
    const d = point(i - .5, .177, .28);
    const e = point(i, .093, i % 2 ? .294 : .313);
    const f = point(i + 1, .093, i % 2 ? .313 : .294);
    vertices.push(...a, ...b, 0, -.07, 0, ...a, ...b, ...c,
      ...a, ...c, ...d, ...c, ...d, ...e, ...c, ...e, ...f,
      ...e, ...f, 0, .312, 0);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function mountBands(canvas, context, sparkle) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setSize(768, 480, false);
  const camera = new PerspectiveCamera(18, 1.6, .1, 20);
  camera.position.set(0, .09, 9.9);
  const scene = new Scene();
  const pair = new Group();
  const gold = studioMaterial();
  const gemstone = studioMaterial(true);
  const left = new Group();
  const right = new Group();
  pair.add(left, right);
  scene.add(pair);

  left.add(band(.214, gold));
  const ridge = new TorusGeometry(1.072, .015, 8, 112);
  for (const z of [-.157, .157]) {
    const rim = new Mesh(ridge, gold);
    rim.position.z = z;
    left.add(rim);
  }
  right.add(band(.112, gold));

  const setting = new Group();
  right.add(setting);
  setting.position.y = 1.046;
  const cut = brilliant();
  const diamond = new Mesh(cut, gemstone);
  setting.add(diamond);
  const prongShape = new SphereGeometry(1, 10, 8);
  for (let i = 0; i < 6; i++) {
    const prong = new Mesh(prongShape, gold);
    const theta = i * Math.PI / 3;
    prong.scale.set(.035, .15, .035);
    prong.position.set(.222 * Math.sin(theta), .106, .222 * Math.cos(theta));
    prong.rotation.y = theta;
    prong.rotateX(.55);
    setting.add(prong);
  }

  const highlight = new Vector3();
  function draw(time, x, y) {
    const t = time * .001;
    const approach = Math.exp(-2.4 * t);
    pair.rotation.set(.07 * Math.sin(t) - .21 * y, .31 * Math.sin(.72 * t) + .44 * x - .71 * approach,
      -.055 + .08 * Math.sin(.87 * t) + .4 * approach);
    pair.position.y = .045 * Math.sin(1.3 * t) - .035;
    left.position.x = -.631;
    right.position.x = .631;
    left.rotation.set(-.61 - .13 * Math.sin(.84 * t), 0, .26, "ZXY");
    right.rotation.set(.64 + .105 * Math.cos(t), 0, -.27, "ZXY");
    renderer.render(scene, camera);
    highlight.set(-.11, .29, .066).applyMatrix4(diamond.matrixWorld).project(camera);
    sparkle.style.left = (50 + 50 * highlight.x) + "%";
    sparkle.style.top = (50 - 50 * highlight.y) + "%";
  }

  function dispose() {
    const geometries = new Set();
    scene.traverse(item => { if (item.isMesh) geometries.add(item.geometry); });
    geometries.forEach(geometry => geometry.dispose());
    gold.dispose();
    gemstone.dispose();
    renderer.dispose();
  }

  return { draw, dispose };
}
