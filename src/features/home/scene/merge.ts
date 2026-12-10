import * as THREE from 'three'

/**
 * 部品の「見た目の種類」。色のほかが 同じ部品は、色を 頂点に うつせば 1つに まとめて 描ける。
 * まとめられない部品(絵や 頂点の色を 持つもの・すきとおるもの・名前で さがすもの)は null。
 */
function lookKey(mesh: THREE.Mesh): string | null {
  const material = mesh.material
  if (Array.isArray(material) || !(material instanceof THREE.MeshStandardMaterial)) return null
  if (mesh.name !== '' || material.map !== null || material.vertexColors || material.transparent || !mesh.geometry.hasAttribute('normal')) return null
  return [material.roughness, material.metalness, material.flatShading, material.emissive.getHexString(), material.emissiveIntensity, mesh.castShadow, mesh.receiveShadow].join('|')
}

/** 部品の形を、置いた場所・向き・大きさ ごと 1つの形に まとめ、材質の色を 頂点の色にする。 */
function mergeLook(meshes: readonly THREE.Mesh[]): THREE.Mesh {
  const pieces = meshes.map((mesh) => {
    mesh.updateMatrix()
    const shape = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone()
    shape.applyMatrix4(mesh.matrix)
    return { shape, color: (mesh.material as THREE.MeshStandardMaterial).color }
  })
  const total = pieces.reduce((sum, { shape }) => sum + shape.getAttribute('position').count, 0)
  const positions = new Float32Array(total * 3)
  const normals = new Float32Array(total * 3)
  const colors = new Float32Array(total * 3)
  pieces.reduce((offset, { shape, color }) => {
    const position = shape.getAttribute('position')
    positions.set(position.array as Float32Array, offset * 3)
    normals.set(shape.getAttribute('normal').array as Float32Array, offset * 3)
    for (let i = offset * 3; i < (offset + position.count) * 3; i += 3) {
      colors[i] = color.r
      colors[i + 1] = color.g
      colors[i + 2] = color.b
    }
    shape.dispose()
    return offset + position.count
  }, 0)
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  const first = meshes[0]
  const material = (first.material as THREE.MeshStandardMaterial).clone()
  material.color.set('#ffffff')
  material.vertexColors = true
  const merged = new THREE.Mesh(geometry, material)
  merged.castShadow = first.castShadow
  merged.receiveShadow = first.receiveShadow
  for (const mesh of meshes) {
    mesh.geometry.dispose()
    ;(mesh.material as THREE.Material).dispose()
  }
  return merged
}

/**
 * 同じ親に 置く 部品を、見た目の種類ごとに 1つの メッシュに まとめる(見た目は かわらない)。
 * three.js は メッシュ 1つごとに 1回 描くので、木1本で 20こ以上ある 部品を そのまま置くと、
 * 森が 育ちきったとき 毎フレーム 2000回 以上 描くことになり、iPad では ホームが 重くなる。
 */
export function mergeMeshes(meshes: readonly THREE.Mesh[]): THREE.Mesh[] {
  const looks = new Map<string, THREE.Mesh[]>()
  const kept: THREE.Mesh[] = []
  for (const mesh of meshes) {
    const key = lookKey(mesh)
    if (key === null) kept.push(mesh)
    else looks.set(key, [...(looks.get(key) ?? []), mesh])
  }
  return [...[...looks.values()].map((group) => (group.length === 1 ? group[0] : mergeLook(group))), ...kept]
}
