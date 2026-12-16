import * as T from 'three'

// Keep the vertex data static. Only upload a new index list when a visible
// tile changes level. All tiles share one draw, including the nearest ones.
function tiles(geometry,cells,limits,prefix=0){
 const index=geometry.index.setUsage(T.DynamicDrawUsage)
 geometry.computeBoundingSphere()
 for(const cell of cells)cell.level=-1
 return (camera,frustum)=>{
  let dirty=false
  for(const cell of cells){
   const distance=cell.box.distanceToPoint(camera.position)
   let level=0
   while(level<limits.length&&distance>limits[level]+(cell.level===level?3:0))level++
   if(!frustum.intersectsBox(cell.box))level=limits.length
   if(level!==cell.level){cell.level=level;dirty=true}
  }
  if(!dirty)return
  let count=prefix
  for(const cell of cells){
   const ids=cell.lods[cell.level]
   if(ids){index.array.set(ids,count);count+=ids.length}
  }
  geometry.setDrawRange(0,count)
  index.clearUpdateRanges()
  if(count>prefix){index.addUpdateRange(prefix,count-prefix);index.needsUpdate=true}
 }
}

export function terrainDetail(g,limits=[16,44,340]){
 const {widthSegments:n,heightSegments:m}=g.parameters
 const cells=[],p=g.attributes.position
 const id=(x,z)=>z*(n+1)+x
 // Keep full resolution on the four borders. Fan the first row of coarse
 // quads out to those shared vertices so neighbouring levels cannot crack.
 const size=30
 for(let z=0;z<m;z+=size)for(let x=0;x<n;x+=size){
  const box=new T.Box3(),v=new T.Vector3()
  for(let j=0;j<=size;j++)for(let i=0;i<=size;i++)box.expandByPoint(v.fromBufferAttribute(p,id(x+i,z+j)))
  box.expandByScalar(.05)
  const lods=[1,2,5].map(step=>{
   const ids=[]
   for(let j=0;j<size;j+=step)for(let i=0;i<size;i+=step){
    const a=id(x+i,z+j),b=a+step*(n+1),c=b+step,d=a+step
    if(step===1||(i>0&&j>0&&i+step<size&&j+step<size)){ids.push(a,b,d,b,c,d);continue}
    const k=a+Math.floor(step/2)*(n+2)
    const edge=(u,v,stride,border)=>{
     if(!border)ids.push(k,u,v)
     else for(let h=u;h!==v;h+=stride)ids.push(k,h,h+stride)
    }
    edge(a,b,n+1,!i);edge(b,c,1,j+step===size)
    edge(c,d,-n-1,i+step===size);edge(d,a,-1,!j)
   }
   return new g.index.array.constructor(ids)
  })
  cells.push({box,lods})
 }
 return tiles(g,cells,limits)
}

export function grassDetail(g,start){
 const p=g.attributes.position,cells=new Map(),v=new T.Vector3()
 for(let i=start;i<p.count;i+=3){
  const key=Math.floor(p.getX(i)/14)+','+Math.floor(p.getZ(i)/14)
  if(!cells.has(key))cells.set(key,{box:new T.Box3(),lods:[[],[],[]]})
  const {box,lods}=cells.get(key)
  for(let j=i;j<i+3;j++)box.expandByPoint(v.fromBufferAttribute(p,j))
  lods[0].push(i,i+1,i+2)
  if(i%2===0)lods[1].push(i,i+1,i+2)
  if(i%7===0)lods[2].push(i,i+1,i+2)
 }
 return tiles(g,Array.from(cells.values()),[15,33,66],start)
}
