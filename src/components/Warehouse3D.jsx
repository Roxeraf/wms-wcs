import React, { useRef, useMemo, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, Environment, Grid, Text, Html } from '@react-three/drei'
import * as THREE from 'three'
import { useWarehouseStore, WAREHOUSE_CONFIG } from '../store/warehouseStore'

// Materialien
const materials = {
  rack: new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.8, roughness: 0.3 }),
  rackBeam: new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.6, roughness: 0.4 }),
  floor: new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.1, roughness: 0.8 }),
  pallet: new THREE.MeshStandardMaterial({ color: '#854d0e', roughness: 0.9 }),
  palletElektronik: new THREE.MeshStandardMaterial({ color: '#3b82f6', metalness: 0.3, roughness: 0.5 }),
  palletLebensmittel: new THREE.MeshStandardMaterial({ color: '#22c55e', metalness: 0.1, roughness: 0.6 }),
  palletChemie: new THREE.MeshStandardMaterial({ color: '#a855f7', metalness: 0.3, roughness: 0.5 }),
  palletTextil: new THREE.MeshStandardMaterial({ color: '#ec4899', metalness: 0.1, roughness: 0.7 }),
  palletMetall: new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.9, roughness: 0.2 }),
  rbg: new THREE.MeshStandardMaterial({ color: '#0ea5e9', metalness: 0.7, roughness: 0.3 }),
  agv: new THREE.MeshStandardMaterial({ color: '#10b981', metalness: 0.6, roughness: 0.4 }),
  ioPoint: new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.5, roughness: 0.5 }),
}

// Einzelne Palette
function Pallet({ position, pallet, onClick }) {
  const meshRef = useRef()

  const material = useMemo(() => {
    const groupMaterials = {
      'Elektronik': materials.palletElektronik,
      'Lebensmittel': materials.palletLebensmittel,
      'Chemie': materials.palletChemie,
      'Textil': materials.palletTextil,
      'Metall': materials.palletMetall,
    }
    return groupMaterials[pallet.productGroup] || materials.pallet
  }, [pallet.productGroup])

  return (
    <group position={position} onClick={onClick}>
      {/* Palette Basis */}
      <mesh ref={meshRef} castShadow receiveShadow>
        <boxGeometry args={[1, 0.15, 0.8]} />
        <meshStandardMaterial color="#854d0e" roughness={0.9} />
      </mesh>
      {/* Ladung */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[0.9, 0.6, 0.7]} />
        <primitive object={material} />
      </mesh>
    </group>
  )
}

// Einzelnes Regalfach
function StorageCell({ location, pallet, onClick }) {
  const { cellWidth, cellHeight, cellDepth } = WAREHOUSE_CONFIG
  const isSelected = useWarehouseStore(state => state.selectedLocation === location.id)

  return (
    <group position={[location.position.x, location.position.y, location.position.z]}>
      {/* Regalbalken horizontal */}
      <mesh position={[0, -cellHeight / 2 + 0.05, 0]} castShadow>
        <boxGeometry args={[cellWidth, 0.08, cellDepth * 0.8]} />
        <primitive object={materials.rackBeam} />
      </mesh>

      {/* Selection highlight */}
      {isSelected && (
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[cellWidth - 0.1, cellHeight - 0.2, cellDepth - 0.1]} />
          <meshBasicMaterial color="#0ea5e9" transparent opacity={0.3} />
        </mesh>
      )}

      {/* Palette wenn vorhanden */}
      {pallet && (
        <Pallet
          position={[0, -cellHeight / 2 + 0.3, 0]}
          pallet={pallet}
          onClick={(e) => {
            e.stopPropagation()
            onClick && onClick(location.id, pallet.id)
          }}
        />
      )}
    </group>
  )
}

// Regalreihe (eine Gasse)
function StorageAisle({ aisleNumber, locations, pallets }) {
  const { levels, cellHeight, cellWidth, aisleWidth } = WAREHOUSE_CONFIG
  const xOffset = (aisleNumber - 1) * (cellWidth * 2 + aisleWidth)

  const setSelectedLocation = useWarehouseStore(state => state.setSelectedLocation)
  const setSelectedPallet = useWarehouseStore(state => state.setSelectedPallet)

  // Vertikale Stützen
  const pillars = useMemo(() => {
    const result = []
    const pillarHeight = levels * cellHeight
    for (let i = 0; i < 2; i++) {
      for (let z of [-1.5, 1.5]) {
        result.push(
          <mesh
            key={`pillar-${i}-${z}`}
            position={[xOffset + (i - 0.5) * cellWidth, pillarHeight / 2 - cellHeight / 2, z]}
            castShadow
          >
            <boxGeometry args={[0.1, pillarHeight, 0.1]} />
            <primitive object={materials.rack} />
          </mesh>
        )
      }
    }
    return result
  }, [aisleNumber, xOffset, levels, cellHeight])

  // Lagerplätze für diese Gasse
  const aisleLocations = useMemo(() =>
    Object.values(locations).filter(loc => loc.aisle === aisleNumber),
    [locations, aisleNumber]
  )

  const handleClick = (locationId, palletId) => {
    setSelectedLocation(locationId)
    if (palletId) setSelectedPallet(palletId)
  }

  return (
    <group>
      {pillars}
      {aisleLocations.map(location => (
        <StorageCell
          key={location.id}
          location={location}
          pallet={location.palletId ? pallets[location.palletId] : null}
          onClick={handleClick}
        />
      ))}
      {/* Gassen-Beschriftung */}
      <Text
        position={[xOffset, levels * cellHeight + 0.5, 0]}
        fontSize={0.5}
        color="#94a3b8"
        anchorX="center"
        anchorY="middle"
      >
        {`Gasse ${aisleNumber}`}
      </Text>
    </group>
  )
}

// Regalbediengerät (RBG)
function RBGVehicle({ vehicle }) {
  const meshRef = useRef()
  const { cellWidth, aisleWidth, cellHeight } = WAREHOUSE_CONFIG

  // Position im Regal berechnen
  const xBase = (vehicle.aisle - 1) * (cellWidth * 2 + aisleWidth)

  useFrame((state, delta) => {
    if (meshRef.current) {
      // Leichtes Schweben
      meshRef.current.position.y = vehicle.position.y + Math.sin(state.clock.elapsedTime * 2) * 0.02
    }
  })

  const isMoving = vehicle.status === 'moving' || vehicle.status === 'picking' || vehicle.status === 'placing'

  return (
    <group position={[xBase, vehicle.position.y, vehicle.position.z]}>
      {/* Mast */}
      <mesh position={[0, 3, 0]} castShadow>
        <boxGeometry args={[0.2, 6.5, 0.2]} />
        <primitive object={materials.rack} />
      </mesh>

      {/* Fahrkabine/Hubwagen */}
      <group ref={meshRef}>
        <mesh castShadow>
          <boxGeometry args={[1.2, 0.3, 1.5]} />
          <primitive object={materials.rbg} />
        </mesh>
        {/* Gabel */}
        <mesh position={[0, -0.1, 0.5]} castShadow>
          <boxGeometry args={[0.8, 0.1, 0.8]} />
          <meshStandardMaterial color="#374151" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* Status-Licht */}
        <mesh position={[0, 0.25, 0]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshBasicMaterial color={isMoving ? '#22c55e' : '#64748b'} />
        </mesh>

        {/* Ladung wenn vorhanden */}
        {vehicle.load && (
          <mesh position={[0, 0.4, 0.5]} castShadow>
            <boxGeometry args={[0.9, 0.6, 0.7]} />
            <meshStandardMaterial color="#3b82f6" />
          </mesh>
        )}
      </group>

      {/* ID Label */}
      <Html position={[0, 0.8, 0]} center>
        <div className="bg-sky-500/90 text-white text-xs px-2 py-0.5 rounded whitespace-nowrap">
          {vehicle.id}
        </div>
      </Html>
    </group>
  )
}

// AGV (Flurförderzeug)
function AGVVehicle({ vehicle }) {
  const meshRef = useRef()

  useFrame((state) => {
    if (meshRef.current) {
      // Räder Animation
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.5
    }
  })

  const isMoving = vehicle.status === 'moving'

  return (
    <group position={[vehicle.position.x, 0.2, vehicle.position.z]}>
      {/* Basis */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.5, 0.3, 1]} />
        <primitive object={materials.agv} />
      </mesh>

      {/* Räder */}
      {[[-0.6, -0.15, 0.4], [-0.6, -0.15, -0.4], [0.6, -0.15, 0.4], [0.6, -0.15, -0.4]].map((pos, i) => (
        <mesh key={i} position={pos} rotation={[Math.PI / 2, 0, 0]} ref={i === 0 ? meshRef : null}>
          <cylinderGeometry args={[0.15, 0.15, 0.1, 16]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
      ))}

      {/* Sensor Array */}
      <mesh position={[0.8, 0.2, 0]}>
        <boxGeometry args={[0.1, 0.15, 0.6]} />
        <meshStandardMaterial color="#374151" />
      </mesh>

      {/* Status LED Strip */}
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[1.4, 0.05, 0.9]} />
        <meshBasicMaterial color={isMoving ? '#22c55e' : '#64748b'} />
      </mesh>

      {/* Ladung wenn vorhanden */}
      {vehicle.load && (
        <group position={[0, 0.5, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1, 0.15, 0.8]} />
            <meshStandardMaterial color="#854d0e" />
          </mesh>
          <mesh position={[0, 0.4, 0]} castShadow>
            <boxGeometry args={[0.9, 0.6, 0.7]} />
            <meshStandardMaterial color="#3b82f6" />
          </mesh>
        </group>
      )}

      {/* ID Label */}
      <Html position={[0, 0.8, 0]} center>
        <div className="bg-emerald-500/90 text-white text-xs px-2 py-0.5 rounded whitespace-nowrap">
          {vehicle.id}
        </div>
      </Html>
    </group>
  )
}

// I/O Punkt (Ein-/Auslagerungspunkt)
function IOPoint({ type, position }) {
  return (
    <group position={position}>
      {/* Basis */}
      <mesh receiveShadow>
        <boxGeometry args={[2, 0.1, 2]} />
        <meshStandardMaterial color={type === 'input' ? '#22c55e' : '#ef4444'} />
      </mesh>

      {/* Markierung */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 0.8, 32]} />
        <meshBasicMaterial color="white" />
      </mesh>

      {/* Pfeil */}
      <mesh position={[0, 0.02, type === 'input' ? 0.3 : -0.3]} rotation={[-Math.PI / 2, 0, type === 'input' ? 0 : Math.PI]}>
        <coneGeometry args={[0.3, 0.5, 3]} />
        <meshBasicMaterial color="white" />
      </mesh>

      {/* Label */}
      <Text
        position={[0, 0.5, 0]}
        fontSize={0.3}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {type === 'input' ? 'I-PUNKT' : 'O-PUNKT'}
      </Text>
    </group>
  )
}

// Fördertechnik (Conveyor)
function Conveyor({ start, end }) {
  const length = Math.sqrt(
    Math.pow(end[0] - start[0], 2) +
    Math.pow(end[2] - start[2], 2)
  )
  const angle = Math.atan2(end[2] - start[2], end[0] - start[0])

  const rollerCount = Math.floor(length / 0.3)

  return (
    <group position={[(start[0] + end[0]) / 2, 0.4, (start[2] + end[2]) / 2]} rotation={[0, -angle, 0]}>
      {/* Rahmen */}
      <mesh>
        <boxGeometry args={[length, 0.1, 0.8]} />
        <meshStandardMaterial color="#374151" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Rollen */}
      {Array.from({ length: rollerCount }).map((_, i) => (
        <mesh
          key={i}
          position={[-length / 2 + 0.15 + i * 0.3, 0.08, 0]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.08, 0.08, 0.7, 16]} />
          <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
    </group>
  )
}

// Boden-Grid
function WarehouseFloor() {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[10, -0.01, 0]} receiveShadow>
        <planeGeometry args={[40, 20]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <Grid
        position={[10, 0, 0]}
        args={[40, 20]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#1e3a5f"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#0ea5e9"
        fadeDistance={50}
        fadeStrength={1}
        followCamera={false}
      />
    </>
  )
}

// Kamera-Controller
function CameraController() {
  const { camera } = useThree()
  const simulation = useWarehouseStore(state => state.simulation)

  useEffect(() => {
    camera.position.set(20, 15, 20)
    camera.lookAt(10, 5, 0)
  }, [camera])

  return (
    <OrbitControls
      enableDamping
      dampingFactor={0.05}
      minDistance={5}
      maxDistance={50}
      maxPolarAngle={Math.PI / 2 - 0.1}
      target={[10, 5, 0]}
    />
  )
}

// Simulation Loop
function SimulationLoop() {
  const simulation = useWarehouseStore(state => state.simulation)
  const vehicles = useWarehouseStore(state => state.vehicles)
  const orders = useWarehouseStore(state => state.orders)
  const orderQueue = useWarehouseStore(state => state.orderQueue)
  const storageLocations = useWarehouseStore(state => state.storageLocations)

  const updateVehiclePosition = useWarehouseStore(state => state.updateVehiclePosition)
  const updateVehicleStatus = useWarehouseStore(state => state.updateVehicleStatus)
  const updateSimulationTime = useWarehouseStore(state => state.updateSimulationTime)
  const assignOrderToVehicle = useWarehouseStore(state => state.assignOrderToVehicle)
  const completeOrder = useWarehouseStore(state => state.completeOrder)
  const storePallet = useWarehouseStore(state => state.storePallet)
  const retrievePallet = useWarehouseStore(state => state.retrievePallet)
  const findFreeLocation = useWarehouseStore(state => state.findFreeLocation)
  const wmsSettings = useWarehouseStore(state => state.wmsSettings)

  useFrame((state, delta) => {
    if (!simulation.running) return

    const adjustedDelta = delta * simulation.speed
    updateSimulationTime(adjustedDelta)

    // Aufträge zuweisen
    if (orderQueue.length > 0) {
      const nextOrderId = orderQueue[0]
      const order = orders[nextOrderId]

      if (order && order.status === 'pending') {
        // Finde passendes Fahrzeug
        const availableVehicle = Object.values(vehicles).find(v =>
          v.status === 'idle' &&
          (order.type === 'inbound' ? v.type === 'agv' : v.type === 'rbg')
        )

        if (availableVehicle) {
          assignOrderToVehicle(nextOrderId, availableVehicle.id)

          // Zielposition setzen
          if (order.type === 'inbound') {
            const targetLoc = findFreeLocation(wmsSettings.storageStrategy)
            if (targetLoc) {
              updateVehicleStatus(availableVehicle.id, {
                targetPosition: targetLoc.position,
                status: 'moving'
              })
            }
          } else if (order.type === 'outbound' && order.sourceLocation) {
            const loc = storageLocations[order.sourceLocation]
            if (loc) {
              updateVehicleStatus(availableVehicle.id, {
                targetPosition: loc.position,
                status: 'moving'
              })
            }
          }
        }
      }
    }

    // Fahrzeuge bewegen
    Object.values(vehicles).forEach(vehicle => {
      if (vehicle.status !== 'moving' || !vehicle.targetPosition) return

      const currentPos = vehicle.position
      const targetPos = vehicle.targetPosition
      const speed = vehicle.speed * adjustedDelta

      // Bewegung berechnen
      const dx = targetPos.x - currentPos.x
      const dy = targetPos.y - currentPos.y
      const dz = targetPos.z - currentPos.z
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz)

      if (distance < 0.1) {
        // Ziel erreicht
        const order = orders[vehicle.currentOrder]

        if (order) {
          if (order.type === 'inbound' && vehicle.status === 'moving') {
            // Einlagerung: Palette ablegen
            updateVehicleStatus(vehicle.id, { status: 'placing' })
            setTimeout(() => {
              const targetLoc = Object.values(storageLocations).find(
                loc => loc.position.x === targetPos.x &&
                       loc.position.y === targetPos.y &&
                       loc.position.z === targetPos.z
              )
              if (targetLoc && order.palletId) {
                storePallet(order.palletId, targetLoc.id)
              }
              completeOrder(order.id)
              updateVehicleStatus(vehicle.id, {
                status: 'idle',
                targetPosition: null,
                load: null
              })
            }, 1000 / simulation.speed)
          } else if (order.type === 'outbound') {
            // Auslagerung
            if (!vehicle.load) {
              // Palette aufnehmen
              updateVehicleStatus(vehicle.id, { status: 'picking' })
              setTimeout(() => {
                retrievePallet(order.palletId)
                updateVehicleStatus(vehicle.id, {
                  status: 'moving',
                  load: order.palletId,
                  targetPosition: { x: -8, y: 0, z: 0 } // Zum O-Punkt
                })
              }, 1000 / simulation.speed)
            } else {
              // Am O-Punkt angekommen
              completeOrder(order.id)
              updateVehicleStatus(vehicle.id, {
                status: 'idle',
                targetPosition: null,
                load: null
              })
            }
          }
        }
      } else {
        // Bewegung fortsetzen
        const moveX = (dx / distance) * Math.min(speed, distance)
        const moveY = (dy / distance) * Math.min(speed, distance)
        const moveZ = (dz / distance) * Math.min(speed, distance)

        updateVehiclePosition(vehicle.id, {
          x: currentPos.x + moveX,
          y: currentPos.y + moveY,
          z: currentPos.z + moveZ
        })
      }
    })
  })

  return null
}

// Hauptkomponente
export default function Warehouse3D() {
  const storageLocations = useWarehouseStore(state => state.storageLocations)
  const pallets = useWarehouseStore(state => state.pallets)
  const vehicles = useWarehouseStore(state => state.vehicles)
  const { aisles } = WAREHOUSE_CONFIG

  return (
    <Canvas shadows dpr={[1, 2]} className="bg-slate-900">
      <PerspectiveCamera makeDefault fov={50} near={0.1} far={1000} />
      <CameraController />
      <SimulationLoop />

      {/* Beleuchtung */}
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[20, 30, 10]}
        intensity={1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={100}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
      />
      <pointLight position={[-10, 10, -10]} intensity={0.5} color="#0ea5e9" />
      <pointLight position={[30, 10, 10]} intensity={0.3} color="#f59e0b" />

      {/* Boden */}
      <WarehouseFloor />

      {/* I/O Punkte */}
      <IOPoint type="input" position={[-6, 0, -5]} />
      <IOPoint type="output" position={[-6, 0, 5]} />

      {/* Fördertechnik */}
      <Conveyor start={[-6, 0, -5]} end={[-2, 0, -5]} />
      <Conveyor start={[-6, 0, 5]} end={[-2, 0, 5]} />
      <Conveyor start={[-2, 0, -5]} end={[-2, 0, 5]} />

      {/* Regalreihen */}
      {Array.from({ length: aisles }).map((_, i) => (
        <StorageAisle
          key={i + 1}
          aisleNumber={i + 1}
          locations={storageLocations}
          pallets={pallets}
        />
      ))}

      {/* Fahrzeuge */}
      {Object.values(vehicles).map(vehicle => (
        vehicle.type === 'rbg' ? (
          <RBGVehicle key={vehicle.id} vehicle={vehicle} />
        ) : (
          <AGVVehicle key={vehicle.id} vehicle={vehicle} />
        )
      ))}

      {/* Umgebung */}
      <fog attach="fog" args={['#0f172a', 30, 60]} />
    </Canvas>
  )
}
