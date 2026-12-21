// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync, readdirSync } from 'node:fs'

// Static checks for the Ironworks layouts. Run from the repository root.
// Uses only the fields and table forms present in this mod's generated Lua.
function makeInspector(blockText, shapeText) {
  const shapes = new Map()
  for (const section of shapeText.split(/^  \{(?=\d+, \{)/m).slice(1)) {
    const id = parseInt(section)
    const parseLists = (s) => [...s.matchAll(/\{([^{}]+)\}/g)].map(m =>
      m[1].split(/,\s*/).map(v => isNaN(+v) ? v : +v))
    const scales = [...section.matchAll(/\{verts=\{(\{.*?\})\},\s*ports=\{(\{.*?\})\}\}/gs)]
      .map(([,v,p]) => ({verts:parseLists(v), ports:parseLists(p)}))
    shapes.set(id,scales)
  }
  const types = new Map()
  for (const row of blockText.split(/\r?\n/)) {
    if (!/^\s*\{\d+, group=88,/.test(row)) continue
    const id = +row.match(/\d+/)[0]
    const field = (k) => row.match(new RegExp('\\b'+k+'=([^,}]+)'))?.[1]
    const kind = shapes.get(+field('shape'))?.[+field('scale') - 1]
    if (!kind?.verts.length || !kind?.ports.length) throw Error('Missing shape for '+id)
    const has = (feature) => (field('features') || '').split('|').includes(feature)
    const rate = +field('roundsPerSec') || 0
    const watts = (has('LASER') ? 1 : rate) * (+field('power') || 0) +
      (has('LAUNCHER') ? +field('launcherPower') / +field('replicateTime') : 0)
    types.set(id, {id, ...kind, name:field('name')?.replaceAll('"',''), has,
      points:+field('points') || 0, density:+field('density'), payload:+field('replicateBlock'), watts,
      generation:+field('generatorCapacityPerSec') || 0,
      thrust:+field('thrusterForce') || 0, storage:+field('capacity') || 0})
  }

  function edgesOf(vertices) {
    return vertices.map(([u,v],i) => {
      const [r,t] = vertices[(i+1)%vertices.length]
      const d = Math.hypot(t-v,r-u)
      return {u,v,r,t, nx:(v-t)/d, ny:(r-u)/d}
    })
  }

  function geometry({id, x, y, a}) {
    const kind = types.get(id)
    if (!kind) throw Error('Unknown block '+id)
    const c = Math.cos(a), s = Math.sin(a)
    const vertices = kind.verts.map(([u,v]) => [x + u*c - v*s, y + u*s + v*c])
    const edges = edgesOf(vertices)
    const mass = kind.density * Math.abs(edges.reduce((m,e) => m + e.u*e.t - e.v*e.r,0)) / 2
    const ports = kind.ports.map(([edge,f,type='plain']) => {
      const {u,v,r,t,nx,ny} = edges[edge]
      return {x:u+(r-u)*f, y:v+(t-v)*f, nx, ny, type}
    })
    return {kind,x,y,a,vertices,edges,ports,mass}
  }

  // Vertices are clockwise. Probe both convex polygons' separating axes.
  const eps = .004
  function apart(A,B) {
    return A.edges.some(e => B.vertices.every(([x,y]) =>
      (x-e.u)*e.nx + (y-e.v)*e.ny >= -eps))
  }
  function match(p,q) {
    const compatible = p.type === 'plain' && q.type === 'plain' ||
      p.type === 'WEAPON_IN' && q.type === 'WEAPON_OUT' ||
      p.type === 'WEAPON_OUT' && q.type === 'WEAPON_IN'
    return compatible && Math.hypot(p.x-q.x,p.y-q.y) <= eps &&
      Math.hypot(p.nx+q.nx,p.ny+q.ny) < .0002
  }
  function lane(p,radius,distance) {
    const vertices = [[0,radius],[distance,radius],[distance,-radius],[0,-radius]]
      .map(([u,v]) => [p.x+u*p.nx-v*p.ny,p.y+u*p.ny+v*p.nx])
    return {vertices,edges:edgesOf(vertices)}
  }
  function inspect(rows, {geometryOnly = false} = {}) {
    const parts = rows.map(geometry), errors = []
    const links = parts.map(() => new Set())
    let matches = 0, mass = 0, my = 0, points = 0, generation = 0, demand = 0, storage = 0
    const label = i => (i+1)+'/'+parts[i].kind.name+' ('+parts[i].x+', '+parts[i].y+')'
    for (const [i,A] of parts.entries()) {
      const {kind:k} = A
      mass += A.mass
      my += A.y * A.mass
      points += k.points
      generation += k.generation
      demand += k.watts
      storage += k.storage
      if (!Number.isFinite(k.watts)) errors.push('unknown load at '+label(i))
      if (k.has('COMMAND') !== (i===0)) errors.push('command location at '+label(i))
      for (let j=0; j<i; ++j) {
        const B = parts[j]
        if (!apart(A,B) && !apart(B,A)) errors.push('overlap '+label(i)+' and '+label(j))
        for (const p of A.ports) for (const q of B.ports) {
          if (!match(p,q)) continue
          matches++
          links[i].add(j)
          links[j].add(i)
        }
      }
      for (const p of A.ports) {
        const d = p.type==='LAUNCHER' ? 80 : p.type==='THRUSTER_OUT' ? 30 : 0
        if (!d) continue
        const width = p.type==='LAUNCHER' ?
          Math.max(...types.get(k.payload).verts.map(v => Math.abs(v[1]))) : 1
        const corridor = lane(p,width,d)
        for (const [j,B] of parts.entries()) {
          if (i!==j && !apart(corridor,B) && !apart(B,corridor)) errors.push('blocked '+label(i)+' by '+label(j))
        }
      }
      if (k.id===18865 || k.id===18864) {
        const aim = {x:A.x,y:A.y,nx:Math.cos(A.a),ny:Math.sin(A.a)}
        const bore = lane(aim,2,400)
        for (const [j,B] of parts.entries()) {
          if (i!==j && !apart(bore,B) && !apart(B,bore)) errors.push('obstructed bore '+label(i)+' by '+label(j))
        }
      }
    }
    const visited = new Set(parts.length ? [0] : [])
    for (const i of visited) for (const j of links[i]) visited.add(j)
    for (const i of links.keys()) if (!visited.has(i)) errors.push('disconnected '+label(i))
    if (![18800,18815,18870].includes(parts[0]?.kind.id)) errors.push('missing faction core')
    // Older hulls include burst loads, mobile factories and ships without strafing jets.
    // Check their physical mounts and clearances before applying Ironworks balance rules.
    if (geometryOnly) return {errors, blocks:parts.length, matches}
    if (demand > generation) errors.push('steady load exceeds generation')
    const jets = parts.filter(p => p.kind.thrust && !p.kind.has('COMMAND'))
    const force = (axis) => Math.round(jets.reduce((sum,p) =>
      sum + Math.max(0,Math.cos(p.a-axis))*p.kind.thrust,0))
    if (parts[0]?.kind.id === 18815) {
      if (jets.length) errors.push('unexpected station engine')
    } else if ([0, Math.PI/2, Math.PI, -Math.PI/2].some(axis => force(axis) < 1000)) {
      errors.push('missing directional thrust')
    }
    const forward = parts.filter(p => p.kind.thrust && !p.kind.has('COMMAND') && Math.abs(p.a)<.001)
    const thrust = forward.reduce((s,p) => s+p.kind.thrust,0)
    const arm = thrust ? forward.reduce((s,p) => s+p.kind.thrust*p.y,0)/thrust - my/mass : 0
    return {errors, blocks:parts.length, matches, points, generation, demand: Math.round(demand),
      storage, mass:Math.round(mass), thrust, arm:thrust ? +arm.toFixed(2) : null}
  }
  return {inspect, types, geometry}
}

function parseLayout(name, source, legacy = false) {
  const author = legacy ? 'Claudia for Rook' : 'Ironworks'
  const lines = source.trim().split(/\r?\n/).map(l => l.trim())
  if (lines.shift() !== '{data={name="'+name+'", author="'+author+'"},' ||
      lines.shift() !== 'blocks={' || lines.pop() !== '}}' || !lines.length)
    throw Error('Unexpected layout wrapper in '+name)
  const line = /^\{(188\d\d), \{(-?\d+\.\d{3}), (-?\d+\.\d{3})\}, (-?\d+\.\d{4})(, command=\{faction=88\})?\},$/
  return lines.map((row,i) => {
    // Two civilian designs also set behaviour and storage on the command block.
    if (legacy && i===0) row = row.replace(/, flags=PACIFIST\|CAUTIOUS(?:, resourceCapacity=1200)?\}/, '}')
    const match = row.match(line)
    if (!match) throw Error(name+': invalid placement on line '+(i+3))
    const [,id,x,y,a,command] = match
    const needsCommand = i===0 && (+id===18815 || +id===18870)
    if (legacy ? (command && i!==0) : !!command !== needsCommand)
      throw Error(name+': unexpected command data on line '+(i+3))
    return {id:+id,x:+x,y:+y,a:+a}
  })
}

const refits = [
  ["Rivet Gun", "Shot Tower", 18855, 18854],
  ["Rivet Gun", "Fan Dancer", 18853, 18857],
  ["Bolt Cutter", "Fire Tongs", 18859, 18861],
  ["Bolt Cutter", "Tin Snips", 18850, 18851],
  ["Ladle Crane", "Live Wire", 18860, 18876],
  ["Ladle Crane", "Tow Line", 18859, 18858],
  ["Lock Gate", "Spot Weld", 18876, 18852],
  ["Lock Gate", "Light Duty", 18807, 18866],
  ["Drop Hammer", "Hot Pour", 18862, 18856],
  ["Drop Hammer", "Counterpunch", 18857, 18853],
  ["Walking Beam", "Pile Driver", 18854, 18855],
  ["Walking Beam", "Night Watch", 18812, 18811],
  ["Bell Foundry", "Arc Furnace", 18852, 18860],
  ["Ore Exchange", "Cold Storage", 18875, 18857]
]

function checkFleet(read, shipFiles) {
  const {inspect} = makeInspector(read('blocks.lua'),read('shapes.lua'))
  const names = [
    'Rivet Gun', 'Bolt Cutter', 'Ladle Crane', 'Lock Gate',
    'Drop Hammer', 'Walking Beam', 'Bell Foundry', 'Ore Exchange'
  ]
  const results = [], options = new Map()
  for (const name of names) {
    const rows = parseLayout(name,read('ships/88_'+name+'.lua'))
    const {errors,...result} = inspect(rows)
    const station = ['Bell Foundry','Ore Exchange'].includes(name)
    if (station !== (rows[0].id===18815)) errors.push('incorrect station core')
    if (errors.length) throw Error(name+'\n'+errors.join('\n'))
    results.push({name,...result})
  }

  const legacy = []
  for (const file of shipFiles) {
    const name = /^88_(.+)\.lua$/.exec(file)?.[1]
    if (!name || names.includes(name)) continue
    const rows = parseLayout(name,read('ships/'+file),true)
    const {errors,blocks,matches} = inspect(rows,{geometryOnly:true})
    if (errors.length) throw Error(name+'\n'+errors.join('\n'))
    legacy.push({name,blocks,matches})
  }
  const start = read('factions.lua').match(/\bstart="([^"]+)"/)?.[1]
  if (!start || !shipFiles.includes(start+'.lua')) throw Error('Missing playable starter')

  // Every refit changes a single block type at all its existing positions.
  for (const [name,alt,from,to] of refits) {
    const source = read('ships/88_'+name+'.lua')
    const change = new RegExp('^    \\{'+from+',','gm')
    if (!change.test(source)) throw Error('Missing donor block for '+alt)
    const layout = source.replace('name="'+name+'"','name="'+alt+'"').replace(change,'    {'+to+',')
    const rows = parseLayout(alt,layout)
    const {errors,...result} = inspect(rows)
    if (errors.length) throw Error(alt+'\n'+errors.join('\n'))
    options.set(alt,layout)
    results.push({name:alt,...result})
  }

  // Broken test fixtures stay in memory. Each must trip the expected check.
  const part = (id,x=0,y=0,a=0) => ({id,x,y,a})
  const rejects = (prefix,...parts) => {
    const {errors} = inspect([part(18800),...parts])
    if (!errors.some(e => e.startsWith(prefix))) throw Error('Missed '+prefix)
  }
  rejects('overlap', part(18802,23))
  rejects('disconnected', part(18802,24.1))
  rejects('command location', part(18800,24))
  rejects('blocked', part(18813,24), part(18802,48))
  rejects('obstructed bore', part(18865,42), part(18802,84))
  rejects('disconnected', part(18873,5,19)) // plain face cannot feed a gantry
  rejects('disconnected', part(18806,19,5)) // an exhaust is not a mount
  return {results,options,legacy}
}

const root = new URL('../Brutalisk/',import.meta.url)
const {results,options,legacy} = checkFleet(
  file => readFileSync(new URL(file,root),'utf8'),
  readdirSync(new URL('ships/',root))
)
const [flag,name] = process.argv.slice(2)
if (!flag) {
  console.table(results)
  console.log('Also checked '+legacy.length+' older hulls ('+legacy.reduce((n,r) => n+r.blocks,0)+
    ' placements) for connections, overlap and clearance.')
  const base = results.filter(r => !options.has(r.name))
  console.log('Checked '+base.reduce((n,row) => n+row.blocks,0)+' base placements, '+
    options.size+' optional refits and seven negative fixtures.')
} else if (flag==='--show' && options.has(name)) {
  process.stdout.write(options.get(name))
} else {
  throw Error('Use --show with one of these names in quotes: '+[...options.keys()].join(', '))
}
