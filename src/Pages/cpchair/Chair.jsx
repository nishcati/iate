import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RotateCcw, Settings, Maximize2, Upload, FileText } from 'lucide-react';

// Custom loaders for various 3D file formats

// STL Loader for binary and ASCII STL files
class STLLoader {
  load(data) {
    if (typeof data === 'string') {
      return this.parseASCII(data);
    } else {
      return this.parseBinary(data);
    }
  }
  
  parseASCII(data) {
    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    const normals = [];
    
    const lines = data.split('\n');
    let currentNormal = null;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      if (line.startsWith('facet normal')) {
        const normalParts = line.split(' ');
        currentNormal = [
          parseFloat(normalParts[2]),
          parseFloat(normalParts[3]),
          parseFloat(normalParts[4])
        ];
      } else if (line.startsWith('vertex')) {
        const vertexParts = line.split(' ');
        vertices.push(
          parseFloat(vertexParts[1]),
          parseFloat(vertexParts[2]),
          parseFloat(vertexParts[3])
        );
        if (currentNormal) {
          normals.push(...currentNormal);
        }
      }
    }
    
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geometry.computeBoundingBox();
    
    return geometry;
  }
  
  parseBinary(buffer) {
    const geometry = new THREE.BufferGeometry();
    const dataView = new DataView(buffer);
    
    // Skip 80-byte header
    const triangles = dataView.getUint32(80, true);
    
    const vertices = [];
    const normals = [];
    
    let offset = 84;
    
    for (let i = 0; i < triangles; i++) {
      // Normal vector (3 floats)
      const nx = dataView.getFloat32(offset, true);
      const ny = dataView.getFloat32(offset + 4, true);
      const nz = dataView.getFloat32(offset + 8, true);
      offset += 12;
      
      // Three vertices (9 floats total)
      for (let j = 0; j < 3; j++) {
        vertices.push(
          dataView.getFloat32(offset, true),
          dataView.getFloat32(offset + 4, true),
          dataView.getFloat32(offset + 8, true)
        );
        normals.push(nx, ny, nz);
        offset += 12;
      }
      
      // Skip attribute byte count
      offset += 2;
    }
    
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geometry.computeBoundingBox();
    
    return geometry;
  }
}

// MTL Loader for material files
class MTLLoader {
  parse(data) {
    const materials = {};
    let currentMaterial = null;
    
    const lines = data.split('\n');
    
    for (let line of lines) {
      line = line.trim();
      if (!line || line.startsWith('#')) continue;
      
      const parts = line.split(/\s+/);
      const command = parts[0];
      
      switch (command) {
        case 'newmtl':
          currentMaterial = parts[1];
          materials[currentMaterial] = {
            color: new THREE.Color(0x888888),
            transparent: false,
            opacity: 1.0,
            metalness: 0.0,
            roughness: 0.7
          };
          break;
          
        case 'Kd': // Diffuse color
          if (currentMaterial) {
            materials[currentMaterial].color = new THREE.Color(
              parseFloat(parts[1]),
              parseFloat(parts[2]),
              parseFloat(parts[3])
            );
          }
          break;
          
        case 'Ks': // Specular color (affects metalness)
          if (currentMaterial) {
            const specular = parseFloat(parts[1]) + parseFloat(parts[2]) + parseFloat(parts[3]);
            materials[currentMaterial].metalness = Math.min(specular / 3, 1.0);
          }
          break;
          
        case 'Ns': // Specular exponent (affects roughness)
          if (currentMaterial) {
            const ns = parseFloat(parts[1]);
            materials[currentMaterial].roughness = Math.max(1.0 - (ns / 1000), 0.1);
          }
          break;
          
        case 'd':
        case 'Tr': // Transparency
          if (currentMaterial) {
            materials[currentMaterial].opacity = parseFloat(parts[1]);
            materials[currentMaterial].transparent = materials[currentMaterial].opacity < 1.0;
          }
          break;
      }
    }
    
    return materials;
  }
}

// OBJ Loader for Wavefront OBJ files
class OBJLoader {
  load(data, materials = {}) {
    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    const normals = [];
    const uvs = [];
    const faces = [];
    
    const tempVertices = [];
    const tempNormals = [];
    const tempUVs = [];
    
    const lines = data.split('\n');
    
    for (let line of lines) {
      line = line.trim();
      if (!line || line.startsWith('#')) continue;
      
      const parts = line.split(/\s+/);
      const command = parts[0];
      
      switch (command) {
        case 'v': // Vertex
          tempVertices.push([
            parseFloat(parts[1]),
            parseFloat(parts[2]),
            parseFloat(parts[3])
          ]);
          break;
          
        case 'vn': // Normal
          tempNormals.push([
            parseFloat(parts[1]),
            parseFloat(parts[2]),
            parseFloat(parts[3])
          ]);
          break;
          
        case 'vt': // Texture coordinate
          tempUVs.push([
            parseFloat(parts[1]),
            parseFloat(parts[2])
          ]);
          break;
          
        case 'f': // Face
          const face = [];
          for (let i = 1; i < parts.length; i++) {
            const vertexData = parts[i].split('/');
            face.push({
              vertex: parseInt(vertexData[0]) - 1,
              uv: vertexData[1] ? parseInt(vertexData[1]) - 1 : null,
              normal: vertexData[2] ? parseInt(vertexData[2]) - 1 : null
            });
          }
          faces.push(face);
          break;
      }
    }
    
    // Convert faces to triangles and build final arrays
    for (const face of faces) {
      // Triangulate if needed (assuming quads max)
      const triangles = face.length === 3 ? [face] : [
        [face[0], face[1], face[2]],
        [face[0], face[2], face[3]]
      ];
      
      for (const triangle of triangles) {
        for (const vertex of triangle) {
          // Add vertex position
          const pos = tempVertices[vertex.vertex];
          vertices.push(pos[0], pos[1], pos[2]);
          
          // Add normal
          if (vertex.normal !== null && tempNormals[vertex.normal]) {
            const norm = tempNormals[vertex.normal];
            normals.push(norm[0], norm[1], norm[2]);
          } else {
            normals.push(0, 1, 0); // Default normal
          }
          
          // Add UV
          if (vertex.uv !== null && tempUVs[vertex.uv]) {
            const uv = tempUVs[vertex.uv];
            uvs.push(uv[0], uv[1]);
          } else {
            uvs.push(0, 0); // Default UV
          }
        }
      }
    }
    
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.computeBoundingBox();
    
    return geometry;
  }
}

const Chair = ({ chairSpecs, measurements, modelFileName, materialFileName }) => {
  // Provide default props to prevent destructuring errors
  const defaultChairSpecs = {
    seatWidth: 500,
    seatDepth: 450,
    backHeight: 800,
    ...chairSpecs
  };
  
  const defaultMeasurements = {
    backAngle: 15,
    seatAngle: 5,
    cushionType: 'Memory Foam',
    headrestRequired: false,
    footrestAdjustable: false,
    armrestType: 'Adjustable',
    ...measurements
  };
  
  // State for view modes and model loading
  const [viewMode, setViewMode] = useState('3d');
  const [animated, setAnimated] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [loadingModel, setLoadingModel] = useState(false);
  const [modelError, setModelError] = useState(null);
  const [uploadedModel, setUploadedModel] = useState(null);
  const [uploadedMaterial, setUploadedMaterial] = useState(null);
  const [fileType, setFileType] = useState(null);
  
  // Ref for the Three.js canvas container
  const threeContainer = useRef(null);
  
  // Three.js objects
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const chairModelRef = useRef(null);
  const animationIdRef = useRef(null);
  
  // Toggle 3D view modes
  const toggleViewMode = () => {
    const modes = ['3d', '2d-side', '2d-front', '2d-top'];
    const currentIndex = modes.indexOf(viewMode);
    const nextIndex = (currentIndex + 1) % modes.length;
    setViewMode(modes[nextIndex]);
  };
  
  // Get file extension
  const getFileExtension = (fileName) => {
    return fileName.toLowerCase().split('.').pop();
  };

  // Load 3D model file
  const load3DModel = async (fileName, materialFile = null) => {
    if (!fileName) return;
    
    setLoadingModel(true);
    setModelError(null);
    
    try {
      const extension = getFileExtension(fileName);
      setFileType(extension.toUpperCase());
      console.log(`Loading ${extension.toUpperCase()} file: ${fileName}`);
      
      let geometry = null;
      let materials = {};
      
      // Load material file first if provided (for OBJ files)
      if (materialFile && getFileExtension(materialFile) === 'mtl') {
        try {
          const mtlData = await window.fs.readFile(materialFile, { encoding: 'utf8' });
          const mtlLoader = new MTLLoader();
          materials = mtlLoader.parse(mtlData);
          console.log('MTL materials loaded:', Object.keys(materials));
        } catch (error) {
          console.warn('Failed to load MTL file:', error);
        }
      }
      
      // Load model based on file type
      switch (extension) {
        case 'stl':
          // Try binary first, then ASCII
          let fileData;
          try {
            fileData = await window.fs.readFile(fileName);
          } catch (error) {
            fileData = await window.fs.readFile(fileName, { encoding: 'utf8' });
          }
          
          const stlLoader = new STLLoader();
          geometry = stlLoader.load(fileData);
          break;
          
        case 'obj':
          const objData = await window.fs.readFile(fileName, { encoding: 'utf8' });
          const objLoader = new OBJLoader();
          geometry = objLoader.load(objData, materials);
          break;
          
        case 'blend':
          throw new Error('Blender .blend files are not directly supported. Please export as OBJ or STL format.');
          
        default:
          throw new Error(`Unsupported file format: .${extension}`);
      }
      
      if (!geometry || !geometry.attributes.position) {
        throw new Error('Invalid geometry data');
      }
      
      // Center and scale the model
      geometry.computeBoundingBox();
      const box = geometry.boundingBox;
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      
      // Center the geometry
      geometry.translate(-center.x, -center.y, -center.z);
      
      // Scale to reasonable size (max dimension = 4 units)
      const maxDimension = Math.max(size.x, size.y, size.z);
      const scale = 4 / maxDimension;
      geometry.scale(scale, scale, scale);
      
      // Create material
      let material;
      if (Object.keys(materials).length > 0) {
        // Use first material from MTL file
        const firstMaterialName = Object.keys(materials)[0];
        const matProps = materials[firstMaterialName];
        material = new THREE.MeshStandardMaterial({
          color: matProps.color,
          transparent: matProps.transparent,
          opacity: matProps.opacity,
          metalness: matProps.metalness,
          roughness: matProps.roughness
        });
      } else {
        // Default material based on file type
        const colorMap = {
          stl: 0x1A3B7D,
          obj: 0xFDA628,
          blend: 0x888888
        };
        material = new THREE.MeshStandardMaterial({ 
          color: colorMap[extension] || 0x888888,
          roughness: 0.7,
          metalness: 0.1
        });
      }
      
      const mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      
      // Clear existing model
      if (chairModelRef.current && sceneRef.current) {
        sceneRef.current.remove(chairModelRef.current);
      }
      
      // Add model to scene
      if (sceneRef.current) {
        sceneRef.current.add(mesh);
        chairModelRef.current = mesh;
        setModelLoaded(true);
        console.log(`${extension.toUpperCase()} model loaded successfully`);
      }
      
    } catch (error) {
      console.error('Model loading failed:', error);
      setModelError(`Failed to load model: ${error.message}`);
      // Fall back to procedural chair
      createChairModel();
    } finally {
      setLoadingModel(false);
    }
  };
  
  // Handle file upload
  const handleFileUpload = (event, type = 'model') => {
    const file = event.target.files[0];
    if (!file) return;
    
    const extension = getFileExtension(file.name);
    
    if (type === 'model') {
      const supportedFormats = ['stl', 'obj'];
      if (supportedFormats.includes(extension)) {
        setUploadedModel(file.name);
        console.log('Model file selected:', file.name);
      } else if (extension === 'blend') {
        setModelError('Blender .blend files are not directly supported. Please export as OBJ or STL format.');
        return;
      } else {
        setModelError(`Unsupported model format: .${extension}`);
        return;
      }
    } else if (type === 'material') {
      if (extension === 'mtl') {
        setUploadedMaterial(file.name);
        console.log('Material file selected:', file.name);
      } else {
        setModelError(`Unsupported material format: .${extension}. Only .mtl files are supported.`);
        return;
      }
    }
    
    // Clear any previous errors
    setModelError(null);
  };
  
  // Toggle animation for adjustable parts
  const toggleAnimation = () => {
    setAnimated(!animated);
  };
  
  // Create a 3D chair model (fallback when no STL is available)
  const createChairModel = () => {
    if (!sceneRef.current) return;
    
    console.log("Creating 3D chair model");
    
    // Create chair group
    const chairGroup = new THREE.Group();
    
    // Main frame material
    const frameMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xFDA628,
      roughness: 0.7,
      metalness: 0.1
    });
    
    // Chair base
    const baseGeometry = new THREE.BoxGeometry(
      defaultChairSpecs.seatWidth / 100, 
      0.5, 
      defaultChairSpecs.seatDepth / 100
    );
    const base = new THREE.Mesh(baseGeometry, frameMaterial);
    base.position.y = 0.25;
    base.castShadow = true;
    chairGroup.add(base);
    
    // Seat cushion
    const cushionMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x1A3B7D,
      roughness: 0.9,
      metalness: 0.0
    });
    
    const seatGeometry = new THREE.BoxGeometry(
      defaultChairSpecs.seatWidth / 120, 
      0.4, 
      defaultChairSpecs.seatDepth / 120
    );
    const seat = new THREE.Mesh(seatGeometry, cushionMaterial);
    seat.position.y = 0.7;
    seat.castShadow = true;
    chairGroup.add(seat);
    
    // Back cushion
    const backGeometry = new THREE.BoxGeometry(
      defaultChairSpecs.seatWidth / 130, 
      defaultChairSpecs.backHeight / 120, 
      0.4
    );
    const back = new THREE.Mesh(backGeometry, cushionMaterial);
    back.position.set(
      0, 
      defaultChairSpecs.backHeight / 240 + 0.7, 
      -defaultChairSpecs.seatDepth / 240
    );
    back.rotation.x = THREE.MathUtils.degToRad(-defaultMeasurements.backAngle);
    back.castShadow = true;
    chairGroup.add(back);
    
    // Armrests
    if (defaultMeasurements.armrestType !== 'None') {
      const armrestGeometry = new THREE.BoxGeometry(0.3, 0.3, 2);
      const armrestMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
      
      // Left armrest
      const leftArmrest = new THREE.Mesh(armrestGeometry, armrestMaterial);
      leftArmrest.position.set(-2.5, 1.2, 0);
      leftArmrest.castShadow = true;
      chairGroup.add(leftArmrest);
      
      // Right armrest
      const rightArmrest = new THREE.Mesh(armrestGeometry, armrestMaterial);
      rightArmrest.position.set(2.5, 1.2, 0);
      rightArmrest.castShadow = true;
      chairGroup.add(rightArmrest);
    }
    
    // Wheels/Base legs
    const wheelPositions = [
      { x: defaultChairSpecs.seatWidth / 200, z: defaultChairSpecs.seatDepth / 200 },
      { x: -defaultChairSpecs.seatWidth / 200, z: defaultChairSpecs.seatDepth / 200 },
      { x: defaultChairSpecs.seatWidth / 200, z: -defaultChairSpecs.seatDepth / 200 },
      { x: -defaultChairSpecs.seatWidth / 200, z: -defaultChairSpecs.seatDepth / 200 }
    ];
    
    wheelPositions.forEach(pos => {
      const wheelGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.1, 16);
      const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });
      const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(pos.x, 0.2, pos.z);
      wheel.castShadow = true;
      chairGroup.add(wheel);
    });
    
    // Add to scene
    sceneRef.current.add(chairGroup);
    chairModelRef.current = chairGroup;
    setModelLoaded(true);
  };
  
  // Initialize Three.js scene
  useEffect(() => {
    if (viewMode === '3d' && threeContainer.current) {
      // Clean up previous scene
      if (sceneRef.current) {
        if (animationIdRef.current) {
          cancelAnimationFrame(animationIdRef.current);
        }
        if (rendererRef.current && threeContainer.current.contains(rendererRef.current.domElement)) {
          threeContainer.current.removeChild(rendererRef.current.domElement);
        }
      }
      
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xf5f5f5);
      sceneRef.current = scene;
  
      const camera = new THREE.PerspectiveCamera(
        50, 
        threeContainer.current.clientWidth / threeContainer.current.clientHeight, 
        0.1, 
        1000
      );
      camera.position.set(0, 3, 8);
      camera.lookAt(0, 0, 0);
      cameraRef.current = camera;
  
      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(threeContainer.current.clientWidth, threeContainer.current.clientHeight);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      threeContainer.current.appendChild(renderer.domElement);
      rendererRef.current = renderer;
  
      // Lighting
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
      scene.add(ambientLight);
      
      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
      directionalLight.position.set(5, 10, 5);
      directionalLight.castShadow = true;
      directionalLight.shadow.mapSize.width = 2048;
      directionalLight.shadow.mapSize.height = 2048;
      scene.add(directionalLight);
      
      // Create chair model - try 3D model first, then fallback
      if (modelFileName || uploadedModel) {
        const materialFile = materialFileName || uploadedMaterial;
        load3DModel(modelFileName || uploadedModel, materialFile);
      } else {
        createChairModel();
      }
      
      // Animation loop
      const animate = () => {
        animationIdRef.current = requestAnimationFrame(animate);
        
        // Rotate chair if animated
        if (animated && chairModelRef.current) {
          chairModelRef.current.rotation.y += 0.01;
        }
        
        renderer.render(scene, camera);
      };
      animate();
      
      // Handle resize
      const handleResize = () => {
        if (threeContainer.current && camera && renderer) {
          camera.aspect = threeContainer.current.clientWidth / threeContainer.current.clientHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(threeContainer.current.clientWidth, threeContainer.current.clientHeight);
        }
      };
      window.addEventListener('resize', handleResize);
      
      return () => {
        window.removeEventListener('resize', handleResize);
        if (animationIdRef.current) {
          cancelAnimationFrame(animationIdRef.current);
        }
        if (renderer && threeContainer.current && threeContainer.current.contains(renderer.domElement)) {
          threeContainer.current.removeChild(renderer.domElement);
        }
        if (renderer) {
          renderer.dispose();
        }
      };
    }
  }, [viewMode, animated, modelFileName, materialFileName, uploadedModel, uploadedMaterial]);
  
  // 2D visualization component
  const render2DView = () => {
    // Colors for the SVG
    const colors = {
      frame: "#FDA628",
      cushion: "#1A3B7D",
      wheel: "#333333",
      annotation: "#FF006E"
    };
    
    switch (viewMode) {
      case '2d-side':
        return (
          <svg width="100%" height="100%" viewBox="0 0 400 300">
            {/* Side view */}
            <rect x={150} y={200} width={100} height={60} fill={colors.frame} />
            <rect x={150} y={180} width={100} height={20} fill={colors.cushion} 
                  transform={`rotate(${-defaultMeasurements.seatAngle}, 150, 200)`} />
            <rect x={150} y={100} width={20} height={100} fill={colors.cushion} 
                  transform={`rotate(${-defaultMeasurements.backAngle}, 150, 180)`} />
            <circle cx={170} cy={260} r={15} fill={colors.wheel} />
            <circle cx={230} cy={260} r={15} fill={colors.wheel} />
            
            {/* Measurements */}
            <text x={200} y={30} textAnchor="middle" fill={colors.annotation} className="text-sm font-medium">
              Side View
            </text>
            <text x={50} y={150} fill={colors.annotation} className="text-xs">
              Back Height: {defaultChairSpecs.backHeight}mm
            </text>
          </svg>
        );
      
      case '2d-front':
        return (
          <svg width="100%" height="100%" viewBox="0 0 400 300">
            {/* Front view */}
            <rect x={150} y={200} width={100} height={20} fill={colors.cushion} />
            <rect x={150} y={220} width={100} height={40} fill={colors.frame} />
            <circle cx={160} cy={260} r={10} fill={colors.wheel} />
            <circle cx={240} cy={260} r={10} fill={colors.wheel} />
            
            {/* Armrests */}
            {defaultMeasurements.armrestType !== 'None' && (
              <>
                <rect x={130} y={180} width={15} height={40} fill={colors.frame} />
                <rect x={255} y={180} width={15} height={40} fill={colors.frame} />
              </>
            )}
            
            <text x={200} y={30} textAnchor="middle" fill={colors.annotation} className="text-sm font-medium">
              Front View
            </text>
            <text x={50} y={290} fill={colors.annotation} className="text-xs">
              Width: {defaultChairSpecs.seatWidth}mm
            </text>
          </svg>
        );
      
      case '2d-top':
        return (
          <svg width="100%" height="100%" viewBox="0 0 400 300">
            {/* Top view */}
            <rect x={150} y={130} width={100} height={100} fill={colors.cushion} rx={5} />
            <rect x={170} y={230} width={60} height={20} fill={colors.frame} />
            
            {/* Armrests from top */}
            {defaultMeasurements.armrestType !== 'None' && (
              <>
                <rect x={130} y={140} width={15} height={80} fill={colors.frame} />
                <rect x={255} y={140} width={15} height={80} fill={colors.frame} />
              </>
            )}
            
            <text x={200} y={30} textAnchor="middle" fill={colors.annotation} className="text-sm font-medium">
              Top View
            </text>
            <text x={50} y={290} fill={colors.annotation} className="text-xs">
              Depth: {defaultChairSpecs.seatDepth}mm
            </text>
          </svg>
        );
      
      default:
        return null;
    }
  };
  
  return (
    <div className="border border-gray-200 rounded-lg p-4 h-full flex flex-col bg-white">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold flex items-center">
          <Maximize2 className="mr-2 h-5 w-5" />
          Chair Visualization
          {modelLoaded && fileType && (
            <span className="ml-2 text-sm text-green-600">({fileType} Model)</span>
          )}
        </h3>
        <div className="flex gap-2">
          {/* 3D Model Upload */}
          <label className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 flex items-center cursor-pointer">
            <Upload className="mr-1 h-4 w-4" />
            Upload Model
            <input 
              type="file" 
              accept=".stl,.obj" 
              onChange={(e) => handleFileUpload(e, 'model')}
              className="hidden"
            />
          </label>
          
          {/* Material Upload (for OBJ files) */}
          {(uploadedModel && getFileExtension(uploadedModel) === 'obj') || 
           (modelFileName && getFileExtension(modelFileName) === 'obj') ? (
            <label className="px-3 py-1 text-sm border border-orange-300 bg-orange-50 rounded-md hover:bg-orange-100 flex items-center cursor-pointer">
              <FileText className="mr-1 h-4 w-4" />
              Upload MTL
              <input 
                type="file" 
                accept=".mtl" 
                onChange={(e) => handleFileUpload(e, 'material')}
                className="hidden"
              />
            </label>
          ) : null}
          
          <button 
            className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 flex items-center"
            onClick={toggleViewMode}
          >
            <RotateCcw className="mr-1 h-4 w-4" />
            {viewMode === '3d' ? 'Switch to 2D' : 'Switch View'}
          </button>
          {viewMode === '3d' && (
            <button
              className={`px-3 py-1 text-sm rounded-md flex items-center ${
                animated 
                  ? 'bg-blue-600 text-white' 
                  : 'border border-gray-300 hover:bg-gray-50'
              }`}
              onClick={toggleAnimation}
            >
              <Settings className="mr-1 h-4 w-4" />
              Animate
            </button>
          )}
        </div>
      </div>
      
      <div className="flex-1 flex items-center justify-center bg-gray-50 rounded-lg min-h-80 relative overflow-hidden">
        {viewMode === '3d' ? (
          <>
            <div 
              ref={threeContainer}
              className="w-full h-full"
            />
            
            {/* Loading indicator */}
            {loadingModel && (
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <div className="bg-white p-4 rounded-lg flex items-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mr-3"></div>
                  <span>Loading 3D model...</span>
                </div>
              </div>
            )}
            
            {/* Error indicator */}
            {modelError && (
              <div className="absolute top-4 left-4 bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded-md text-sm max-w-xs">
                <FileText className="inline mr-1 h-4 w-4" />
                {modelError}
              </div>
            )}
            
            {/* Model file info */}
            {(modelFileName || uploadedModel) && !modelError && (
              <div className="absolute top-4 left-4 bg-blue-100 border border-blue-400 text-blue-700 px-3 py-2 rounded-md text-sm">
                <FileText className="inline mr-1 h-4 w-4" />
                {modelFileName || uploadedModel}
                {(materialFileName || uploadedMaterial) && (
                  <div className="text-xs mt-1">
                    + {materialFileName || uploadedMaterial}
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          render2DView()
        )}
        
        {/* View mode indicator */}
        <div className="absolute top-2 right-2 px-2 py-1 bg-blue-600 text-white text-xs rounded-md">
          {viewMode === '3d' ? "3D View" : 
           viewMode === '2d-side' ? "Side View" : 
           viewMode === '2d-front' ? "Front View" : "Top View"}
        </div>
      </div>
      
      {/* Features */}
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-md">
          {defaultMeasurements.cushionType} Cushion
        </span>
        {defaultMeasurements.headrestRequired && (
          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-md">
            Headrest
          </span>
        )}
        {defaultMeasurements.footrestAdjustable && (
          <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-md">
            Footrest
          </span>
        )}
        <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-md">
          {defaultMeasurements.armrestType} Armrests
        </span>
      </div>
    </div>
  );
};

// Demo component with sample data
const ChairVisualizationDemo = () => {
  const sampleChairSpecs = {
    seatWidth: 520,
    seatDepth: 480,
    backHeight: 850
  };
  
  const sampleMeasurements = {
    backAngle: 18,
    seatAngle: 3,
    cushionType: 'Memory Foam',
    headrestRequired: true,
    footrestAdjustable: false,
    armrestType: 'Adjustable'
  };
  
  // Example file names from your directory
  // const modelFileName = "bugatti.obj";  // or "bugatti.stl"
  // const materialFileName = "bugatti.mtl";
  
  return (
    <div className="w-full h-96">
      <Chair 
        chairSpecs={sampleChairSpecs} 
        measurements={sampleMeasurements}
        // modelFileName={modelFileName}
        // materialFileName={materialFileName}
      />
      
      {/* Instructions */}
      <div className="mt-4 p-4 bg-blue-50 rounded-lg">
        <h4 className="font-semibold mb-2">Supported 3D File Formats:</h4>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div>
            <h5 className="font-medium text-green-700 mb-1"> Supported Formats:</h5>
            <ul className="space-y-1">
              <li>• <strong>STL files</strong> (.stl) - ASCII and Binary</li>
              <li>• <strong>OBJ files</strong> (.obj) - Wavefront format</li>
              <li>• <strong>MTL files</strong> (.mtl) - Material library for OBJ</li>
            </ul>
          </div>
          <div>
            <h5 className="font-medium text-orange-700 mb-1">⚠️ Not Directly Supported:</h5>
            <ul className="space-y-1">
              <li>• <strong>Blender files</strong> (.blend) - Export as OBJ/STL</li>
              <li>• <strong>FBX/GLTF</strong> - Complex formats (future support)</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-3 p-3 bg-white rounded border">
          <h5 className="font-medium mb-2">Usage Examples:</h5>
          <div className="text-xs space-y-1 font-mono bg-gray-100 p-2 rounded">
            <div>// For your bugatti files:</div>
            <div>&lt;Chair modelFileName="bugatti.obj" materialFileName="bugatti.mtl" /&gt;</div>
            <div>// For STL files:</div>
            <div>&lt;Chair modelFileName="model.stl" /&gt;</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChairVisualizationDemo;