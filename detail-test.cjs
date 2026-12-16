const assert=require('node:assert/strict')
const T=require('three')
const code=require('esbuild').buildSync({entryPoints:['detail.js'],bundle:true,external:['three'],format:'cjs',write:false}).outputFiles[0].text
const lod={exports:{}}
new Function('module','require',code)(lod,require)
const g=new T.PlaneGeometry(90,60,90,60)
g.rotateX(-Math.PI/2)
const p=g.attributes.position
for(let i=0;i<p.count;i++)p.setY(i,Math.sin(.36*p.getX(i)+.15*p.getZ(i)))
const update=lod.exports.terrainDetail(g),camera=new T.PerspectiveCamera()
const full={intersectsBox:()=>true}
const counts=[]
for(const z of [0,47,105,47,0]){
 camera.position.set(12,2,z)
 update(camera,full)
 counts.push(g.drawRange.count/3)
 let area=0
 const edges=new Set()
 for(let i=0;i<g.drawRange.count;i+=3){
  const [a,b,c]=g.index.array.subarray(i,i+3)
  const projected=(p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a))-(p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a))
  assert(projected>0)
  area+=projected*.5
  for(const [u,v] of [[a,b],[b,c],[c,a]]){
   if(!edges.delete(v+','+u))edges.add(u+','+v)
  }
 }
 assert.equal(area,90*60)
 assert.equal(edges.size,2*(90+60),'Only outer boundary edges may be unpaired')
}
assert(counts[0]>counts[1]&&counts[1]>counts[2])
update(camera,{intersectsBox:()=>false})
assert.equal(g.drawRange.count,0)
console.log('Terrain LOD transitions, winding, coverage, seams and culling passed',counts)
