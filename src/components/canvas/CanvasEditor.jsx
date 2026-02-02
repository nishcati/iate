// src/components/canvas/CanvasEditor.jsx
import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef, useCallback } from 'react';
import {
  Box,
  IconButton,
  Tooltip,
  Typography,
  Slider,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Paper,
  CircularProgress
} from '@mui/material';
import {
  Brush as BrushIcon,
  Create as LineIcon,
  TextFields as TextIcon,
  Delete as DeleteIcon,
  Undo as UndoIcon,
  Redo as RedoIcon,
  CloudUpload as UploadIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  Save as SaveIcon
} from '@mui/icons-material';

const CanvasEditor = forwardRef(({ 
  width = 500, 
  height = 350, 
  onSave, 
  initialImage = null,
  disabled = false 
}, ref) => {
  const canvasRef = useRef(null);
  const fabricCanvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const fabricRef = useRef(null);
  const mountedRef = useRef(true);
  
  const [isReady, setIsReady] = useState(false);
  const [activeColor, setActiveColor] = useState('#ff0000');
  const [brushWidth, setBrushWidth] = useState(3);
  const [activeTool, setActiveTool] = useState('select');
  const [textDialog, setTextDialog] = useState(false);
  const [newText, setNewText] = useState('');
  const [canvasHistory, setCanvasHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [imageScale, setImageScale] = useState(1);
  const [backgroundImage, setBackgroundImage] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#000000', '#ffffff'];

  // Load Fabric.js and initialize canvas
  useEffect(() => {
    mountedRef.current = true;
    
    const loadFabricAndInitialize = async () => {
      try {
        setIsLoading(true);
        setError(null);
        console.log('Starting to load Fabric.js...');
        
        // Try different import methods
        let fabric;
        
        try {
          // Method 1: Try dynamic import first
          const fabricModule = await import('fabric');
          fabric = fabricModule.fabric || fabricModule.default?.fabric || fabricModule.default;
          console.log('Fabric.js loaded via dynamic import');
        } catch (dynamicImportError) {
          console.warn('Dynamic import failed, trying alternative method:', dynamicImportError);
          
          // Method 2: Try accessing from window (if loaded via CDN)
          if (window.fabric) {
            fabric = window.fabric;
            console.log('Fabric.js loaded from window object');
          } else {
            throw new Error('Fabric.js not available via dynamic import or window object');
          }
        }
        
        if (!fabric) {
          throw new Error('Fabric.js could not be loaded');
        }
        
        if (!mountedRef.current) return;
        
        fabricRef.current = fabric;
        console.log('Fabric.js successfully loaded and stored');
        
        // Small delay to ensure DOM is ready
        setTimeout(() => {
          if (mountedRef.current && canvasRef.current && fabricRef.current) {
            initializeCanvas();
          } else {
            console.warn('Canvas initialization skipped - component unmounted or refs not ready');
            setIsLoading(false);
          }
        }, 100);
        
      } catch (error) {
        console.error('Failed to load Fabric.js:', error);
        setError(`Failed to load canvas editor: ${error.message}`);
        setIsLoading(false);
      }
    };

    const initializeCanvas = () => {
      try {
        console.log('Initializing canvas...');
        
        if (!fabricRef.current) {
          throw new Error('Fabric.js not available for canvas initialization');
        }
        
        const fabric = fabricRef.current;
        
        // Dispose existing canvas if any
        if (fabricCanvasRef.current) {
          fabricCanvasRef.current.dispose();
          fabricCanvasRef.current = null;
        }
        
        const canvas = new fabric.Canvas(canvasRef.current, {
          width: width,
          height: height,
          backgroundColor: '#ffffff'
        });

        fabricCanvasRef.current = canvas;
        
        // Set up event listeners
        canvas.on('path:created', handleCanvasChange);
        canvas.on('object:added', handleCanvasChange);
        canvas.on('object:removed', handleCanvasChange);
        canvas.on('object:modified', handleCanvasChange);

        // Load initial image if provided
        if (initialImage) {
          loadImageToCanvas(initialImage);
        }

        saveCanvasState();
        setIsReady(true);
        setIsLoading(false);
        setError(null);
        
        console.log('Canvas initialized successfully');
        
      } catch (error) {
        console.error('Failed to initialize canvas:', error);
        setError(`Failed to initialize canvas: ${error.message}`);
        setIsLoading(false);
      }
    };

    loadFabricAndInitialize();

    return () => {
      mountedRef.current = false;
      if (fabricCanvasRef.current) {
        try {
          fabricCanvasRef.current.dispose();
          fabricCanvasRef.current = null;
        } catch (error) {
          console.warn('Error disposing canvas:', error);
        }
      }
    };
  }, [width, height, initialImage]);

  const handleCanvasChange = useCallback(() => {
    if (isReady && mountedRef.current) {
      saveCanvasState();
    }
  }, [isReady]);

  // Expose methods to parent
  useImperativeHandle(ref, () => ({
    getCanvasImage: () => {
      if (!isReady || !fabricCanvasRef.current) {
        console.warn('Canvas not ready for image export');
        return null;
      }
      return getCanvasAsImage();
    },
    clearCanvas: () => {
      if (isReady && fabricCanvasRef.current) {
        clearCanvas();
      }
    },
    loadImage: (imageUrl) => {
      if (isReady && fabricRef.current && fabricCanvasRef.current) {
        loadImageToCanvas(imageUrl);
      } else {
        console.warn('Canvas not ready for image loading');
      }
    }
  }));

  const saveCanvasState = () => {
    if (!isReady || !fabricCanvasRef.current || !mountedRef.current) return;

    try {
      const state = JSON.stringify(fabricCanvasRef.current.toJSON());
      const newHistory = canvasHistory.slice(0, historyIndex + 1);
      newHistory.push(state);
      setCanvasHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
    } catch (error) {
      console.error('Failed to save canvas state:', error);
    }
  };

  const undo = () => {
    if (!isReady || !fabricCanvasRef.current || historyIndex <= 0) return;
    
    try {
      const prevIndex = historyIndex - 1;
      const prevState = canvasHistory[prevIndex];
      
      fabricCanvasRef.current.loadFromJSON(prevState, () => {
        fabricCanvasRef.current.renderAll();
        setHistoryIndex(prevIndex);
      });
    } catch (error) {
      console.error('Undo failed:', error);
    }
  };

  const redo = () => {
    if (!isReady || !fabricCanvasRef.current || historyIndex >= canvasHistory.length - 1) return;
    
    try {
      const nextIndex = historyIndex + 1;
      const nextState = canvasHistory[nextIndex];
      
      fabricCanvasRef.current.loadFromJSON(nextState, () => {
        fabricCanvasRef.current.renderAll();
        setHistoryIndex(nextIndex);
      });
    } catch (error) {
      console.error('Redo failed:', error);
    }
  };

  const setSelectTool = () => {
    if (!isReady || !fabricCanvasRef.current) return;
    
    const canvas = fabricCanvasRef.current;
    canvas.isDrawingMode = false;
    canvas.selection = true;
    setActiveTool('select');
  };

  const setBrushTool = () => {
    if (!isReady || !fabricRef.current || !fabricCanvasRef.current) return;
    
    try {
      const fabric = fabricRef.current;
      const canvas = fabricCanvasRef.current;
      
      canvas.isDrawingMode = true;
      canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
      canvas.freeDrawingBrush.width = brushWidth;
      canvas.freeDrawingBrush.color = activeColor;
      canvas.selection = false;
      setActiveTool('brush');
    } catch (error) {
      console.error('Failed to set brush tool:', error);
    }
  };

  const setLineTool = () => {
    if (!isReady || !fabricRef.current || !fabricCanvasRef.current) return;
    
    try {
      const fabric = fabricRef.current;
      const canvas = fabricCanvasRef.current;
      
      canvas.isDrawingMode = false;
      canvas.selection = false;
      setActiveTool('line');
      
      let line, isDown;
      
      // Remove existing event listeners
      canvas.off('mouse:down');
      canvas.off('mouse:move');
      canvas.off('mouse:up');
      
      canvas.on('mouse:down', (o) => {
        if (activeTool !== 'line') return;
        isDown = true;
        const pointer = canvas.getPointer(o.e);
        line = new fabric.Line([pointer.x, pointer.y, pointer.x, pointer.y], {
          strokeWidth: brushWidth,
          stroke: activeColor,
          selectable: true,
          evented: true
        });
        canvas.add(line);
      });

      canvas.on('mouse:move', (o) => {
        if (!isDown || activeTool !== 'line' || !line) return;
        const pointer = canvas.getPointer(o.e);
        line.set({ x2: pointer.x, y2: pointer.y });
        canvas.renderAll();
      });

      canvas.on('mouse:up', () => {
        if (activeTool === 'line') {
          isDown = false;
          line = null;
        }
      });
    } catch (error) {
      console.error('Failed to set line tool:', error);
    }
  };

  const addText = () => {
    if (!isReady) return;
    setTextDialog(true);
  };

  const handleAddText = () => {
    if (!newText.trim() || !isReady || !fabricRef.current || !fabricCanvasRef.current) return;
    
    try {
      const fabric = fabricRef.current;
      const canvas = fabricCanvasRef.current;
      
      const text = new fabric.Text(newText, {
        left: 100,
        top: 100,
        fontFamily: 'Arial',
        fontSize: 20,
        fill: activeColor,
        selectable: true,
        evented: true
      });
      
      canvas.add(text);
      canvas.setActiveObject(text);
      canvas.renderAll();
      
      setNewText('');
      setTextDialog(false);
    } catch (error) {
      console.error('Failed to add text:', error);
    }
  };

  const deleteSelected = () => {
    if (!isReady || !fabricCanvasRef.current) return;
    
    try {
      const canvas = fabricCanvasRef.current;
      const activeObjects = canvas.getActiveObjects();
      
      if (activeObjects.length) {
        canvas.discardActiveObject();
        activeObjects.forEach(obj => {
          if (obj !== backgroundImage) { // Don't delete background image
            canvas.remove(obj);
          }
        });
        canvas.renderAll();
      }
    } catch (error) {
      console.error('Failed to delete selected objects:', error);
    }
  };

  const clearCanvas = () => {
    if (!isReady || !fabricCanvasRef.current) return;
    
    try {
      const canvas = fabricCanvasRef.current;
      canvas.clear();
      canvas.backgroundColor = '#ffffff';
      setBackgroundImage(null);
      canvas.renderAll();
      saveCanvasState();
    } catch (error) {
      console.error('Failed to clear canvas:', error);
    }
  };

  const uploadImage = () => {
    if (!isReady) return;
    fileInputRef.current?.click();
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (!file || !isReady) {
      console.warn('No file selected or canvas not ready');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target.result) {
        loadImageToCanvas(e.target.result);
      }
    };
    reader.onerror = () => {
      console.error('Failed to read file');
    };
    reader.readAsDataURL(file);
  };

  const loadImageToCanvas = (imageUrl) => {
    if (!isReady || !fabricRef.current || !fabricCanvasRef.current) {
      console.warn('Canvas not ready for image loading');
      return;
    }

    try {
      const fabric = fabricRef.current;
      const canvas = fabricCanvasRef.current;
      
      fabric.Image.fromURL(imageUrl, (img) => {
        if (!img) {
          console.error('Failed to load image');
          return;
        }

        // Remove existing background image
        if (backgroundImage) {
          canvas.remove(backgroundImage);
        }

        // Calculate scale to fit canvas
        const scaleX = (canvas.width * 0.8) / img.width;
        const scaleY = (canvas.height * 0.8) / img.height;
        const scale = Math.min(scaleX, scaleY) * imageScale;
        
        img.set({
          scaleX: scale,
          scaleY: scale,
          left: canvas.width / 2,
          top: canvas.height / 2,
          originX: 'center',
          originY: 'center',
          selectable: true,
          evented: true
        });
        
        canvas.add(img);
        canvas.sendToBack(img);
        setBackgroundImage(img);
        canvas.renderAll();
        
        console.log('Image loaded successfully');
      }, { crossOrigin: 'anonymous' });
    } catch (error) {
      console.error('Failed to load image to canvas:', error);
    }
  };

  const handleImageScale = (event, newValue) => {
    if (!isReady || !backgroundImage || !fabricCanvasRef.current) return;
    
    try {
      setImageScale(newValue);
      const baseScale = Math.min(
        (fabricCanvasRef.current.width * 0.8) / (backgroundImage.width / backgroundImage.scaleX),
        (fabricCanvasRef.current.height * 0.8) / (backgroundImage.height / backgroundImage.scaleY)
      );
      backgroundImage.set({
        scaleX: baseScale * newValue,
        scaleY: baseScale * newValue
      });
      fabricCanvasRef.current.renderAll();
    } catch (error) {
      console.error('Failed to scale image:', error);
    }
  };

  const getCanvasAsImage = () => {
    if (!isReady || !fabricCanvasRef.current) return null;
    
    try {
      return fabricCanvasRef.current.toDataURL({
        format: 'png',
        quality: 1
      });
    } catch (error) {
      console.error('Failed to export canvas as image:', error);
      return null;
    }
  };

  const handleSave = () => {
    const imageData = getCanvasAsImage();
    if (imageData && onSave) {
      onSave(imageData);
    }
  };

  // Update brush when color or width changes
  useEffect(() => {
    if (isReady && fabricCanvasRef.current && fabricCanvasRef.current.freeDrawingBrush) {
      fabricCanvasRef.current.freeDrawingBrush.color = activeColor;
      fabricCanvasRef.current.freeDrawingBrush.width = brushWidth;
    }
  }, [activeColor, brushWidth, isReady]);

  // Loading state
  if (isLoading) {
    return (
      <Box display="flex" flexDirection="column" justifyContent="center" alignItems="center" height="300px" p={3}>
        <CircularProgress size={60} />
        <Typography sx={{ mt: 2, mb: 1 }}>Loading canvas editor...</Typography>
        <Typography variant="caption" color="text.secondary" align="center">
          Initializing Fabric.js drawing canvas
        </Typography>
      </Box>
    );
  }

  // Error state
  if (error) {
    return (
      <Box display="flex" flexDirection="column" justifyContent="center" alignItems="center" height="300px" p={3}>
        <Typography color="error" gutterBottom>
          Canvas Editor Error
        </Typography>
        <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 2 }}>
          {error}
        </Typography>
        <Button 
          variant="outlined" 
          onClick={() => window.location.reload()}
          size="small"
        >
          Refresh Page
        </Button>
      </Box>
    );
  }

  // Canvas ready state
  if (!isReady) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="300px">
        <Typography color="text.secondary">
          Canvas is not ready. Please check console for errors.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', gap: 2, height: '400px' }}>
      {/* Left Toolbar */}
      <Paper sx={{ p: 1, display: 'flex', flexDirection: 'column', gap: 1, width: '80px' }}>
        <Tooltip title="Upload Image">
          <IconButton 
            onClick={uploadImage} 
            disabled={disabled || !isReady}
            sx={{ bgcolor: 'primary.light', color: 'white', mb: 1 }}
          >
            <UploadIcon />
          </IconButton>
        </Tooltip>

        <Tooltip title="Draw Lines">
          <IconButton
            onClick={setLineTool}
            color={activeTool === 'line' ? 'primary' : 'default'}
            disabled={disabled || !isReady}
            sx={{ bgcolor: activeTool === 'line' ? 'primary.light' : 'transparent' }}
          >
            <LineIcon />
          </IconButton>
        </Tooltip>
        
        <Tooltip title="Draw Freehand">
          <IconButton
            onClick={setBrushTool}
            color={activeTool === 'brush' ? 'primary' : 'default'}
            disabled={disabled || !isReady}
            sx={{ bgcolor: activeTool === 'brush' ? 'primary.light' : 'transparent' }}
          >
            <BrushIcon />
          </IconButton>
        </Tooltip>
        
        <Tooltip title="Add Text">
          <IconButton
            onClick={addText}
            disabled={disabled || !isReady}
          >
            <TextIcon />
          </IconButton>
        </Tooltip>
        
        <Tooltip title="Delete Selected">
          <IconButton
            onClick={deleteSelected}
            disabled={disabled || !isReady}
            color="error"
          >
            <DeleteIcon />
          </IconButton>
        </Tooltip>

        {/* Colors */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mt: 2 }}>
          {colors.map((color) => (
            <Box
              key={color}
              onClick={() => !disabled && isReady && setActiveColor(color)}
              sx={{
                width: 24,
                height: 24,
                backgroundColor: color,
                border: activeColor === color ? '3px solid #333' : '1px solid #ccc',
                borderRadius: '4px',
                cursor: disabled || !isReady ? 'not-allowed' : 'pointer',
                mx: 'auto'
              }}
            />
          ))}
        </Box>
      </Paper>

      {/* Canvas Area */}
      <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        {/* Canvas */}
        <Paper elevation={2} sx={{ p: 1, flexGrow: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <canvas ref={canvasRef} style={{ border: '1px solid #ddd' }} />
        </Paper>

        {/* Bottom Controls */}
        <Paper sx={{ p: 1, mt: 1, display: 'flex', alignItems: 'center', gap: 2 }}>
          <Tooltip title="Undo">
            <IconButton 
              onClick={undo} 
              disabled={disabled || !isReady || historyIndex <= 0}
              size="small"
            >
              <UndoIcon />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Redo">
            <IconButton 
              onClick={redo} 
              disabled={disabled || !isReady || historyIndex >= canvasHistory.length - 1}
              size="small"
            >
              <RedoIcon />
            </IconButton>
          </Tooltip>

          {/* Brush Width */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: '120px' }}>
            <Typography variant="caption">Width:</Typography>
            <Slider
              value={brushWidth}
              onChange={(e, value) => setBrushWidth(value)}
              min={1}
              max={10}
              step={1}
              disabled={disabled || !isReady}
              size="small"
              sx={{ flexGrow: 1 }}
            />
            <Typography variant="caption" sx={{ minWidth: '20px' }}>{brushWidth}</Typography>
          </Box>

          {/* Image Scale */}
          {backgroundImage && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: '120px' }}>
              <IconButton 
                size="small" 
                onClick={() => handleImageScale(null, Math.max(0.1, imageScale - 0.1))}
                disabled={disabled || !isReady}
              >
                <ZoomOutIcon />
              </IconButton>
              <Slider
                value={imageScale}
                onChange={handleImageScale}
                min={0.1}
                max={2}
                step={0.1}
                disabled={disabled || !isReady}
                size="small"
                sx={{ flexGrow: 1 }}
              />
              <IconButton 
                size="small" 
                onClick={() => handleImageScale(null, Math.min(2, imageScale + 0.1))}
                disabled={disabled || !isReady}
              >
                <ZoomInIcon />
              </IconButton>
            </Box>
          )}

          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSave}
            disabled={disabled || !isReady}
            size="small"
            sx={{ ml: 'auto' }}
          >
            Save
          </Button>
        </Paper>
      </Box>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleImageUpload}
      />

      {/* Text Dialog */}
      <Dialog open={textDialog} onClose={() => setTextDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Add Text</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Enter text"
            fullWidth
            variant="outlined"
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTextDialog(false)}>Cancel</Button>
          <Button onClick={handleAddText} variant="contained">Add</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
});

export default CanvasEditor;