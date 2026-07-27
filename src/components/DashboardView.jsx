import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  UploadCloud, 
  Copy, 
  Download, 
  RefreshCw, 
  Check, 
  AlertTriangle, 
  FileText, 
  Clock, 
  Award, 
  Search, 
  Eye,
  Trash2,
  Settings,
  X,
  Target,
  Maximize2
} from 'lucide-react';
import Tesseract from 'tesseract.js';

export default function DashboardView({ 
  currentDoc, 
  setCurrentDoc, 
  addHistoryItem, 
  searchQuery, 
  setSearchQuery,
  settings 
}) {
  const [processingMode, setProcessingMode] = useState('standard');
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  
  // OCR states
  const [ocrStatus, setOcrStatus] = useState('idle'); // idle | processing | success | error
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Standby...');
  const [errorMsg, setErrorMsg] = useState('');
  const [largeWarning, setLargeWarning] = useState(false);
  
  // Extracted content states
  const [extractedText, setExtractedText] = useState('');
  const [confidence, setConfidence] = useState(0);
  const [wordsData, setWordsData] = useState([]); // holds word details: { text, bbox, confidence }
  const [copied, setCopied] = useState(false);

  // Editor View toggle: 'paper' (proofreading view) | 'edit' (raw textarea)
  const [editorMode, setEditorMode] = useState('paper');
  const [hoveredWord, setHoveredWord] = useState(null);

  const fileInputRef = useRef(null);
  const imageRef = useRef(null);
  const [imageSize, setImageSize] = useState({ width: 0, height: 0, naturalWidth: 1, naturalHeight: 1 });

  // Hero Simulator Typing Animation States
  const [heroStep, setHeroStep] = useState(0); // 0: Idle, 1: Laser Sweeping, 2: Typing Text
  const [heroStreamText, setHeroStreamText] = useState('');
  const heroMockWords = "[CALIBRATION APERTURE INITIATING]\n>> Grayscale conversion: COMPLETED\n>> Spatial binarization: COMPLETED\n>> Bounding matrix matched.\n\nTEXT EXTRACTED:\n-------------------------\nThe optical character reader has successfully parsed the digital matrix. Words are transcribed to monospaced format.";

  // Sync with currentDoc if selected from history
  useEffect(() => {
    if (currentDoc) {
      setExtractedText(currentDoc.text);
      setConfidence(currentDoc.confidence);
      setPreviewUrl(currentDoc.thumbnail);
      setFile({ name: currentDoc.filename, size: currentDoc.size || 0 });
      setWordsData(currentDoc.wordsData || []);
      setOcrStatus('success');
    }
  }, [currentDoc]);

  // Recalculate rendered image dimensions on container resize to fit bounding boxes
  const updateImageDimensions = () => {
    if (imageRef.current) {
      setImageSize({
        width: imageRef.current.clientWidth,
        height: imageRef.current.clientHeight,
        naturalWidth: imageRef.current.naturalWidth || 1,
        naturalHeight: imageRef.current.naturalHeight || 1
      });
    }
  };

  useEffect(() => {
    window.addEventListener('resize', updateImageDimensions);
    return () => window.removeEventListener('resize', updateImageDimensions);
  }, []);

  // Run Hero Simulation Loops
  useEffect(() => {
    if (ocrStatus !== 'idle') return;

    let textIdx = 0;
    let timer;

    // Phase 1: Wait, then Trigger Laser
    const runSequence = () => {
      setHeroStep(1); // scan sweep
      setHeroStreamText('');
      
      // Phase 2: Start typing text
      timer = setTimeout(() => {
        setHeroStep(2);
        const typeChar = () => {
          if (textIdx < heroMockWords.length) {
            setHeroStreamText(prev => prev + heroMockWords.charAt(textIdx));
            textIdx++;
            timer = setTimeout(typeChar, 15);
          } else {
            // Phase 3: Wait and loop
            timer = setTimeout(() => {
              textIdx = 0;
              setHeroStep(0);
              timer = setTimeout(runSequence, 1500);
            }, 3000);
          }
        };
        typeChar();
      }, 1500);
    };

    const startTimer = setTimeout(runSequence, 1000);
    return () => {
      clearTimeout(startTimer);
      clearTimeout(timer);
    };
  }, [ocrStatus]);

  // Handle Drag & Drop
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFileSelection = (selectedFile) => {
    if (!selectedFile) return;

    // Validate type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!validTypes.includes(selectedFile.type)) {
      setOcrStatus('error');
      setErrorMsg("Couldn't read this file format. Please insert a JPG, JPEG, PNG, or WebP image.");
      setFile(null);
      return;
    }

    setFile(selectedFile);
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    if (selectedFile.size > 5 * 1024 * 1024) {
      setLargeWarning(true);
    } else {
      setLargeWarning(false);
      startOcr(selectedFile);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFileSelection(e.target.files[0]);
    }
  };

  const generateThumbnail = (imageFile) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const max_width = 120;
          const scale = max_width / img.width;
          canvas.width = max_width;
          canvas.height = img.height * scale;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.6));
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(imageFile);
    });
  };

  // Otsu's thresholding algorithm
  const otsuThreshold = (grayData) => {
    const histogram = new Array(256).fill(0);
    const total = grayData.length;
    for (let i = 0; i < total; i++) {
      histogram[grayData[i]]++;
    }

    let sum = 0;
    for (let t = 0; t < 256; t++) {
      sum += t * histogram[t];
    }

    let sumB = 0;
    let wB = 0;
    let wF = 0;
    let varMax = 0;
    let threshold = 0;

    for (let t = 0; t < 256; t++) {
      wB += histogram[t];
      if (wB === 0) continue;

      wF = total - wB;
      if (wF === 0) break;

      sumB += t * histogram[t];

      const mB = sumB / wB;
      const mF = (sum - sumB) / wF;

      const varBetween = wB * wF * (mB - mF) * (mB - mF);

      if (varBetween > varMax) {
        varMax = varBetween;
        threshold = t;
      }
    }
    return threshold;
  };

  // Sharpening Convolution Filter (3x3 Laplacian sharpening kernel)
  const sharpenImage = (imgData) => {
    const src = imgData.data;
    const sw = imgData.width;
    const sh = imgData.height;
    
    const canvas = document.createElement('canvas');
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext('2d');
    const output = ctx.createImageData(sw, sh);
    const dst = output.data;
    
    const weights = [
       0, -1,  0,
      -1,  5, -1,
       0, -1,  0
    ];
    
    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        const dstOff = (y * sw + x) * 4;
        let r = 0, g = 0, b = 0;
        
        for (let cy = 0; cy < 3; cy++) {
          for (let cx = 0; cx < 3; cx++) {
            const scy = Math.min(sh - 1, Math.max(0, y + cy - 1));
            const scx = Math.min(sw - 1, Math.max(0, x + cx - 1));
            const srcOff = (scy * sw + scx) * 4;
            const wt = weights[cy * 3 + cx];
            
            r += src[srcOff] * wt;
            g += src[srcOff + 1] * wt;
            b += src[srcOff + 2] * wt;
          }
        }
        
        dst[dstOff] = Math.max(0, Math.min(255, r));
        dst[dstOff + 1] = Math.max(0, Math.min(255, g));
        dst[dstOff + 2] = Math.max(0, Math.min(255, b));
        dst[dstOff + 3] = src[dstOff + 3];
      }
    }
    return output;
  };

  // 3x3 Median Denoising Filter to clear high-frequency camera noise
  const medianFilterDenoise = (grayData, w, h) => {
    const dst = new Uint8Array(grayData.length);
    const neighbors = new Uint8Array(9);
    
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        let nIdx = 0;
        for (let cy = -1; cy <= 1; cy++) {
          for (let cx = -1; cx <= 1; cx++) {
            neighbors[nIdx++] = grayData[(y + cy) * w + (x + cx)];
          }
        }
        // Simple bubble sort
        for (let i = 0; i < 5; i++) {
          for (let j = i + 1; j < 9; j++) {
            if (neighbors[i] > neighbors[j]) {
              const temp = neighbors[i];
              neighbors[i] = neighbors[j];
              neighbors[j] = temp;
            }
          }
        }
        dst[y * w + x] = neighbors[4]; // median value
      }
    }
    return dst;
  };

  // Bradley Integral-Image Local Adaptive Thresholding with Inverted Dark-Mode Text Support (O(N) performance)
  const bradleyAdaptiveThreshold = (grayData, w, h, s, t) => {
    const dst = new Uint8ClampedArray(grayData.length);
    
    // Float64Array prevents uint32 overflow on large images
    const integral = new Float64Array(w * h);
    for (let x = 0; x < w; x++) {
      let sum = 0;
      for (let y = 0; y < h; y++) {
        const idx = y * w + x;
        sum += grayData[idx];
        if (x === 0) {
          integral[idx] = sum;
        } else {
          integral[idx] = integral[idx - 1] + sum;
        }
      }
    }
    
    const halfS = Math.floor(s / 2);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        
        const x1 = Math.max(0, x - halfS);
        const x2 = Math.min(w - 1, x + halfS);
        const y1 = Math.max(0, y - halfS);
        const y2 = Math.min(h - 1, y + halfS);
        
        const count = (x2 - x1 + 1) * (y2 - y1 + 1);
        
        // Sum from integral image boundaries
        const i_x2_y2 = integral[y2 * w + x2];
        const i_x1_1_y2 = x1 > 0 ? integral[y2 * w + (x1 - 1)] : 0;
        const i_x2_y1_1 = y1 > 0 ? integral[(y1 - 1) * w + x2] : 0;
        const i_x1_1_y1_1 = (x1 > 0 && y1 > 0) ? integral[(y1 - 1) * w + (x1 - 1)] : 0;
        
        const sum = i_x2_y2 - i_x1_1_y2 - i_x2_y1_1 + i_x1_1_y1_1;
        const localAvg = sum / count;
        
        // Auto-detect inverted dark-mode blocks vs standard light background
        if (localAvg < 110) {
          // Dark background / negative code blocks: pixel significantly brighter than local mean -> black text (0), else white background (255)
          dst[idx] = grayData[idx] > (localAvg + 20) ? 0 : 255;
        } else {
          // Standard light background: pixel significantly darker than local mean -> black text (0), else white background (255)
          dst[idx] = grayData[idx] < localAvg * (1.0 - t) ? 0 : 255;
        }
      }
    }
    return dst;
  };

  // OCR Post-Processing Text Cleaner
  const cleanOcrOutput = (rawText) => {
    if (!rawText) return '';
    return rawText
      .replace(/\r\n/g, '\n')
      // Standardize pipe dividers e.g. "Castor|100%" -> "Castor | 100%"
      .replace(/([A-Za-z0-9])\|([A-Za-z0-9])/g, '$1 | $2')
      .split('\n')
      .map(line => {
        let trimmed = line.trim();
        // Remove lines that are purely symbol garbage from icons e.g. "/ oR \" or "[ |"
        if (/^[\/\s\\|\[\]\{\}\+=_~`\-—.]{2,}$/.test(trimmed)) {
          return '';
        }
        return trimmed;
      })
      .filter((line, i, arr) => !(line === '' && arr[i - 1] === ''))
      .join('\n');
  };

  // Grayscale & high contrast canvas preprocessing to improve OCR accuracy
  const enhanceImageForOcr = (imageFile, mode) => {
    return new Promise((resolve) => {
      try {
        const reader = new FileReader();
        reader.onerror = () => resolve(imageFile);
        reader.onload = (event) => {
          try {
            const img = new Image();
            img.onerror = () => resolve(imageFile);
            img.onload = () => {
              const canvas = document.createElement('canvas');
              const ctx = canvas.getContext('2d');
              
              // Multi-scale resolution targeting: Enlarge small screenshots to 2200px
              let scaleFactor = 1.0;
              const minTargetSize = 2200;
              if (img.width < minTargetSize || img.height < minTargetSize) {
                const scaleX = minTargetSize / img.width;
                const scaleY = minTargetSize / img.height;
                scaleFactor = Math.min(3.0, Math.max(scaleX, scaleY));
              }
              
              canvas.width = Math.round(img.width * scaleFactor);
              canvas.height = Math.round(img.height * scaleFactor);
              
              ctx.imageSmoothingEnabled = true;
              ctx.imageSmoothingQuality = 'high';
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              
              if (mode === 'raw') {
                canvas.toBlob((blob) => resolve(blob || imageFile), 'image/jpeg', 0.95);
                return;
              }
              
              let imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
              
              // Apply sharpening filter for Ultra and Peak modes
              if (mode === 'ultra' || mode === 'peak') {
                imgData = sharpenImage(imgData);
              }
              
              const data = imgData.data;
              const len = data.length;
              const w = imgData.width;
              const h = imgData.height;
              
              // Convert to grayscale array
              let grayData = new Uint8Array(len / 4);
              for (let i = 0; i < len; i += 4) {
                const r = data[i];
                const g = data[i+1];
                const b = data[i+2];
                grayData[i / 4] = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
              }
              
              if (mode === 'peak') {
                // Apply Median noise removal
                grayData = medianFilterDenoise(grayData, w, h);
                // Apply Bradley local adaptive thresholding
                const windowSize = Math.max(16, Math.floor(w / 8));
                const binarized = bradleyAdaptiveThreshold(grayData, w, h, windowSize, 0.15);
                
                for (let i = 0; i < len; i += 4) {
                  const v = binarized[i / 4];
                  data[i] = v;
                  data[i+1] = v;
                  data[i+2] = v;
                }
              } else if (mode === 'ultra') {
                // Global Otsu binarization
                const threshold = otsuThreshold(grayData);
                for (let i = 0; i < len; i += 4) {
                  const v = grayData[i / 4] > threshold ? 255 : 0;
                  data[i] = v;
                  data[i+1] = v;
                  data[i+2] = v;
                }
              } else {
                // Standard: Grayscale + 40% optimal contrast boost
                const contrast = 40;
                const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));
                for (let i = 0; i < len; i += 4) {
                  let cVal = factor * (grayData[i / 4] - 128) + 128;
                  cVal = Math.max(0, Math.min(255, cVal));
                  data[i] = cVal;
                  data[i+1] = cVal;
                  data[i+2] = cVal;
                }
              }
              
              ctx.putImageData(imgData, 0, 0);
              canvas.toBlob((blob) => {
                resolve(blob || imageFile);
              }, 'image/jpeg', 0.9);
            };
            img.src = event.target.result;
          } catch (e) {
            console.error("Enhance image error:", e);
            resolve(imageFile);
          }
        };
        reader.readAsDataURL(imageFile);
      } catch (e) {
        console.error("Enhance file reader error:", e);
        resolve(imageFile);
      }
    });
  };

  // Run Tesseract OCR using Tesseract.createWorker (Bulletproof Vercel Fix)
  const startOcr = async (imageFile) => {
    setOcrStatus('processing');
    setProgress(5);
    setStatusText('Optical alignment...');
    setErrorMsg('');

    try {
      const thumbUrl = await generateThumbnail(imageFile);

      let ocrInput = imageFile;
      if (processingMode !== 'raw') {
        setStatusText(processingMode === 'peak' ? 'Running Bradley Local Adaptive Filter...' : 'Calibrating Reticle focus...');
        ocrInput = await enhanceImageForOcr(imageFile, processingMode);
      }

      setStatusText('Opening optical aperture...');
      setProgress(15);

      // Options for zero-dependency local worker initialization
      const workerOptions = {
        workerPath: '/worker.min.js',
        corePath: '/tesseract-core-simd-lstm.wasm.js',
        langPath: '/tessdata',
        logger: (m) => {
          if (m.status === 'loading tesseract core' || m.status === 'initializing tesseract' || m.status === 'loading language traineddata') {
            setStatusText('Opening optical aperture...');
            setProgress(15 + Math.round((m.progress || 0) * 35));
          } else if (m.status === 'initializing api') {
            setStatusText('Scanning lines...');
            setProgress(55);
          } else if (m.status === 'recognizing text') {
            if (m.progress < 0.5) {
              setStatusText('Reading darkroom plate...');
            } else {
              setStatusText('Rendering characters...');
            }
            setProgress(60 + Math.round((m.progress || 0) * 38));
          }
        }
      };

      // Initialize Tesseract Worker
      const worker = await Tesseract.createWorker('eng', 1, workerOptions);

      if (settings.pagesegMode) {
        await worker.setParameters({
          tessedit_pageseg_mode: String(settings.pagesegMode),
          preserve_interword_spaces: '1',
        });
      }

      const result = await worker.recognize(ocrInput);
      await worker.terminate();

      const rawText = result?.data?.text || '';
      const extracted = cleanOcrOutput(rawText);
      const ocrConfidence = Math.round(result?.data?.confidence || 0);

      if (!extracted || extracted.trim().length === 0) {
        setOcrStatus('error');
        setErrorMsg("Couldn't read this image — try a clearer scan with higher contrast characters.");
        return;
      }

      // Map Word positions for Bounding Box Hover Highlight (Safely fallback if words array is missing)
      const rawWords = result?.data?.words || [];
      const words = rawWords.map(w => ({
        text: w?.text || '',
        confidence: w?.confidence || 0,
        bbox: w?.bbox || { x0: 0, y0: 0, x1: 0, y1: 0 }
      }));

      const charCount = extracted.length;
      const wordCount = extracted.trim().split(/\s+/).filter(Boolean).length;
      const lineCount = extracted.split('\n').filter(line => line.trim().length > 0).length;
      const readingTimeVal = Math.max(1, Math.ceil(wordCount / 200));

      setExtractedText(extracted);
      setConfidence(ocrConfidence);
      setWordsData(words);
      setProgress(100);
      setOcrStatus('success');

      // Update size coordinates on next DOM paint
      setTimeout(updateImageDimensions, 150);

      addHistoryItem({
        filename: imageFile.name,
        size: imageFile.size,
        text: extracted,
        confidence: ocrConfidence,
        thumbnail: thumbUrl,
        wordsData: words,
        characters: charCount,
        words: wordCount,
        lines: lineCount,
        readingTime: readingTimeVal,
        date: new Date().toLocaleDateString(undefined, { 
          month: 'short', 
          day: 'numeric', 
          hour: '2-digit', 
          minute: '2-digit' 
        })
      });

    } catch (err) {
      console.error("Tesseract Execution Error:", err);
      setOcrStatus('error');
      setErrorMsg(err?.message || "Optical capture failed. Please check your network or try a clearer image.");
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(extractedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadText = () => {
    const element = document.createElement("a");
    const fileBlob = new Blob([extractedText], {type: 'text/plain'});
    element.href = URL.createObjectURL(fileBlob);
    element.download = `${file?.name?.split('.')[0] || 'matrix-output'}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleReset = () => {
    setFile(null);
    setPreviewUrl('');
    setOcrStatus('idle');
    setProgress(0);
    setExtractedText('');
    setConfidence(0);
    setWordsData([]);
    setErrorMsg('');
    setCurrentDoc(null);
    setSearchQuery('');
  };

  // Live calculated variables
  const wordCount = extractedText.trim().split(/\s+/).filter(Boolean).length;
  const charCount = extractedText.length;
  const lineCount = extractedText.split('\n').filter(line => line.trim().length > 0).length;
  const readingTimeVal = Math.max(1, Math.ceil(wordCount / 200));

  const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // Multi-Mode word-level rendering logic
  const renderConfidenceWords = () => {
    if (!extractedText) return null;
    
    // Renders the words, checks if matches search, checks if low confidence
    const searchVal = searchQuery.trim().toLowerCase();
    const words = extractedText.split(/(\s+)/);
    
    return words.map((chunk, idx) => {
      if (/\s+/.test(chunk)) return chunk;
      
      const cleanWord = chunk.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").toLowerCase();
      // Match with Tesseract word arrays (safely handle optional wordsData)
      const matchingWord = (wordsData || []).find(w => w && w.text && w.text.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "") === cleanWord);
      
      const wordConf = matchingWord ? matchingWord.confidence : 95;
      const isSearchMatch = searchVal && chunk.toLowerCase().includes(searchVal);
      
      let borderStyle = "";
      if (wordConf < 75) {
        borderStyle = "ocr-word-low text-amber-laser font-bold";
      } else if (wordConf < 85) {
        borderStyle = "ocr-word-med border-warning text-warning";
      }

      return (
        <span 
          key={idx}
          className={`ocr-word ${borderStyle} ${isSearchMatch ? 'highlight-yellow' : ''} ${
            hoveredWord === cleanWord ? 'bg-laser/20 ring-1 ring-laser text-[#E2E8F0]' : ''
          }`}
          onMouseEnter={() => matchingWord && setHoveredWord(cleanWord)}
          onMouseLeave={() => setHoveredWord(null)}
          title={matchingWord ? `Confidence: ${matchingWord.confidence}%` : undefined}
        >
          {chunk}
        </span>
      );
    });
  };

  const matchCount = searchQuery.trim() 
    ? (extractedText.match(new RegExp(escapeRegExp(searchQuery), 'gi')) || []).length 
    : 0;

  return (
    <div className="w-full flex flex-col gap-10 text-[#E2E8F0]">
      
      {/* 1. Hero: Scanned Before/After simulated loop (Idle state only) */}
      <AnimatePresence>
        {ocrStatus === 'idle' && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-[#13161C] border border-[#222834] rounded-xl p-8 relative overflow-hidden shadow-2xl"
          >
            {/* Focal guide corner markers */}
            <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#2D3648]"></div>
            <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#2D3648]"></div>
            <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-[#2D3648]"></div>
            <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-[#2D3648]"></div>

            {/* Left: Input Simulated Document Scan */}
            <div className="flex flex-col gap-4 text-left">
              <span className="text-[10px] font-bold tracking-widest text-laser uppercase">Before Focus</span>
              <div className="scanner-platen min-h-[180px] p-4 flex items-center justify-center bg-[#0C0E12] relative">
                <div className="scanner-ruler-x"></div>
                <div className="scanner-ruler-y"></div>
                
                {/* Simulated laser beam line */}
                {heroStep === 1 && settings.animations !== false && (
                  <div className="laser-line laser-active"></div>
                )}
                {heroStep === 1 && settings.animations !== false && (
                  <div className="laser-glimmer"></div>
                )}
                
                {/* Mock document sheet */}
                <div className="w-40 h-28 border border-[#222834] bg-slate-900/30 rounded flex flex-col gap-2 p-3 relative group">
                  <div className="w-12 h-2.5 rounded bg-laser/45"></div>
                  <div className="w-full h-1.5 rounded bg-[#2D3648]"></div>
                  <div className="w-3/4 h-1.5 rounded bg-[#2D3648]"></div>
                  <div className="w-full h-1.5 rounded bg-[#2D3648]"></div>
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Target className="w-6 h-6 text-laser animate-spin-slow" />
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Output Monospaced streaming console */}
            <div className="flex flex-col gap-4 text-left md:border-l md:border-[#222834] md:pl-8">
              <span className="text-[10px] font-bold tracking-widest text-laser uppercase">Captured Output Stream</span>
              <div className="w-full h-[180px] rounded bg-[#090A0F] border border-[#222834] p-4 overflow-y-auto font-mono text-[11px] leading-relaxed text-laser/90">
                {heroStep === 0 && <span className="animate-pulse text-[#707E94]">&gt; Device Standby... Insert document</span>}
                {heroStep === 1 && <span className="animate-pulse text-laser">&gt; Scanning document pixels...</span>}
                {heroStep === 2 && (
                  <pre className="whitespace-pre-wrap font-sans font-mono break-words select-none">{heroStreamText}<span className="w-1.5 h-3.5 bg-laser inline-block animate-pulse ml-0.5" /></pre>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left platen columns (Span 5) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Uploader styled as a flatbed scan platen */}
          <div className="scanner-platen p-6 flex flex-col items-center justify-center min-h-[340px] bg-[#0E1015]">
            
            {/* Coordinate markings */}
            <div className="scanner-ruler-x"></div>
            <div className="scanner-ruler-y"></div>
            
            {/* Focal corner targets */}
            <div className="scanner-corner-tl"></div>
            <div className="scanner-corner-tr"></div>
            <div className="scanner-corner-bl"></div>
            <div className="scanner-corner-br"></div>
            <div className="scanner-glare"></div>

            {/* Active sweep laser */}
            {ocrStatus === 'processing' && settings.animations !== false && (
              <>
                <div className="laser-line laser-active" />
                <div className="laser-glimmer" />
              </>
            )}

            <AnimatePresence mode="wait">
              {/* IDLE: Upload Zone */}
              {ocrStatus === 'idle' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full z-10"
                >
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current.click()}
                    className={`w-full border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center gap-4 transition-all duration-300 cursor-pointer ${
                      dragActive 
                        ? 'border-laser bg-laser/5 shadow-[0_0_15px_rgba(0,255,209,0.06)]' 
                        : 'border-[#222834] hover:border-laser/50 hover:bg-[#13161C]'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      accept=".jpg,.jpeg,.png,.webp"
                      onChange={handleChange}
                    />
                    
                    <div className="w-12 h-12 rounded-full border border-laser/20 bg-laser/5 flex items-center justify-center text-laser">
                      <UploadCloud className="w-5 h-5" />
                    </div>

                    <div className="text-center">
                      <p className="text-xs font-semibold tracking-wide uppercase text-[#E2E8F0]">Drop a document to extract its text</p>
                      <p className="text-[10px] text-[#707E94] tracking-wide mt-1 uppercase">Supports JPG, JPEG, PNG, WebP image formats</p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* PROCESSING: Laser Sweep Loader */}
              {ocrStatus === 'processing' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center py-6 w-full z-10"
                >
                  {previewUrl && (
                    <div className="w-20 h-20 rounded border border-[#222834] overflow-hidden mb-6 relative opacity-30">
                      <img src={previewUrl} alt="Scanning preview" className="w-full h-full object-cover" />
                    </div>
                  )}

                  <div className="w-16 h-16 rounded-full border border-laser/10 flex items-center justify-center relative">
                    {/* Pulsing focal ring */}
                    <div className="absolute inset-0 border border-laser/30 rounded-full animate-ping"></div>
                    <Target className="w-6 h-6 text-laser animate-spin-slow" />
                  </div>

                  <div className="text-center mt-6">
                    <p className="text-xs font-bold uppercase tracking-widest text-[#E2E8F0] animate-pulse">{statusText}</p>
                    <p className="text-[9px] text-[#707E94] uppercase mt-1 tracking-wider">Aperture parsing {progress}%</p>
                  </div>
                </motion.div>
              )}

              {/* SUCCESS: Visual bounding box overlay map */}
              {ocrStatus === 'success' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full flex flex-col gap-4 z-10"
                >
                  <div className="w-full min-h-[220px] max-h-[300px] border border-[#222834] bg-black/30 rounded overflow-hidden relative flex items-center justify-center">
                    
                    <img 
                      ref={imageRef}
                      src={previewUrl} 
                      alt="Scanned original platens" 
                      onLoad={updateImageDimensions}
                      className="max-w-full max-h-[300px] object-contain" 
                    />

                    {/* SVG Bounding Boxes Overlay */}
                    {(wordsData || []).length > 0 && imageSize.width > 0 && (
                      <svg 
                        className="absolute inset-0 pointer-events-none" 
                        style={{
                          left: `${imageRef.current?.offsetLeft || 0}px`,
                          top: `${imageRef.current?.offsetTop || 0}px`,
                          width: `${imageRef.current?.clientWidth || 0}px`,
                          height: `${imageRef.current?.clientHeight || 0}px`
                        }}
                      >
                        {(wordsData || []).map((w, i) => {
                          if (!w || !w.bbox || !w.text) return null;
                          const scaleX = imageSize.width / (imageSize.naturalWidth || 1);
                          const scaleY = imageSize.height / (imageSize.naturalHeight || 1);
                          const x = (w.bbox.x0 || 0) * scaleX;
                          const y = (w.bbox.y0 || 0) * scaleY;
                          const width = ((w.bbox.x1 || 0) - (w.bbox.x0 || 0)) * scaleX;
                          const height = ((w.bbox.y1 || 0) - (w.bbox.y0 || 0)) * scaleY;
                          const cleanWord = (w.text || "").toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");

                          return (
                            <rect
                              key={i}
                              x={x}
                              y={y}
                              width={width}
                              height={height}
                              fill="transparent"
                              stroke={hoveredWord === cleanWord ? "rgba(0, 255, 209, 0.85)" : "rgba(0, 255, 209, 0.08)"}
                              strokeWidth={hoveredWord === cleanWord ? 2 : 1}
                              className="pointer-events-auto cursor-help"
                              style={{ transition: 'stroke-width 0.1s, stroke 0.1s' }}
                              onMouseEnter={() => setHoveredWord(cleanWord)}
                              onMouseLeave={() => setHoveredWord(null)}
                            />
                          );
                        })}
                      </svg>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-[#222834] pt-4">
                    <div className="flex flex-col text-left">
                      <p className="text-[10px] font-bold text-[#E2E8F0] uppercase tracking-wider truncate max-w-[150px]">{file?.name}</p>
                      <p className="text-[9px] text-[#707E94] uppercase tracking-wide mt-0.5">
                        {(file?.size / 1024 / 1024).toFixed(2)} MB • {confidence}% Match
                      </p>
                    </div>
                    <button
                      onClick={handleReset}
                      className="px-3.5 py-2 rounded-lg border border-[#222834] hover:border-laser text-[10px] uppercase font-bold text-laser flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Re-Scan Bed
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ERROR state */}
              {ocrStatus === 'error' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center p-6 text-center w-full z-10"
                >
                  <div className="w-12 h-12 rounded-full border border-danger/25 bg-danger/5 text-danger flex items-center justify-center mb-4">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-extrabold text-xs uppercase tracking-widest text-[#E2E8F0]">Scan Aborted</h3>
                  <p className="text-[10px] text-[#707E94] mt-2 max-w-sm leading-relaxed uppercase">{errorMsg}</p>
                  
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={handleReset}
                      className="px-4 py-2 rounded-lg bg-laser hover:bg-[#00E0B8] text-[#0C0E12] text-[10px] uppercase font-bold tracking-widest transition-all cursor-pointer shadow-lg shadow-laser/10"
                    >
                      Retry Focus
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>

          {/* Segmented Optimization Selector */}
          {ocrStatus === 'idle' && (
            <div className="w-full flex flex-col gap-3 p-4 rounded-xl border border-[#222834] bg-[#13161C] text-left">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-[#E2E8F0] tracking-wider uppercase">Lens Filter Optimization</span>
                <span className="text-[9px] text-[#707E94] uppercase tracking-wide mt-0.5">Pre-process document pixels to maximize recognition metrics.</span>
              </div>
              
              <div className="flex bg-[#0C0E12] p-1 rounded-lg border border-[#222834] overflow-x-auto">
                {[
                  { id: 'raw', label: 'Raw' },
                  { id: 'standard', label: 'Balanced' },
                  { id: 'ultra', label: 'Ultra' },
                  { id: 'peak', label: 'Peak Engine' }
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setProcessingMode(mode.id)}
                    className={`flex-1 text-center py-2 text-[9px] font-extrabold rounded uppercase tracking-wider transition-all cursor-pointer min-w-[70px] ${
                      processingMode === mode.id
                        ? 'bg-laser text-[#0C0E12] shadow-sm'
                        : 'text-[#707E94] hover:text-[#E2E8F0]'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
              
              <p className="text-[9px] text-[#707E94] italic leading-relaxed">
                {processingMode === 'raw' && '✓ Omit pre-processing. Direct pixel feed.'}
                {processingMode === 'standard' && '✓ High-contrast grayscale conversion (standard).'}
                {processingMode === 'ultra' && '✓ Laplacian sharpening + 2x bilinear interpolation upscaling + Otsu binarization.'}
                {processingMode === 'peak' && '✓ 2x Bilinear upscaling + 3x3 Laplacian sharpening + 3x3 Median Denoising + Bradley Local Adaptive Binarization (Peak accuracy for receipts/folded papers).'}
              </p>
            </div>
          )}

          {/* Large Image Warning Banner */}
          {largeWarning && (
            <div className="p-4 border border-warning/35 bg-warning/5 text-warning flex items-start gap-3 rounded-lg">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-left text-[10px] uppercase">
                <p className="font-bold">Heavy File warning</p>
                <p className="text-[#707E94] mt-1">This document is larger than 5MB. Running convolution matrices inside the client browser will draw high RAM load.</p>
                <div className="flex gap-3 mt-3">
                  <button 
                    onClick={() => {
                      setLargeWarning(false);
                      startOcr(file);
                    }}
                    className="px-3 py-1 rounded bg-warning text-[#0C0E12] font-bold hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    Calibrate Anyway
                  </button>
                  <button 
                    onClick={handleReset}
                    className="px-3 py-1 rounded border border-warning/30 hover:bg-warning/10 text-warning transition-colors cursor-pointer"
                  >
                    Abstain
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* OCR Confidence Indicator */}
          {ocrStatus === 'success' && (
            <div className="w-full p-5 text-left border border-[#222834] bg-[#13161C] rounded-xl flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-laser" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#E2E8F0]">Focal Confidence Score</span>
                </div>
                <span className="text-xs font-bold font-mono text-laser">{confidence}%</span>
              </div>
              <div className="w-full h-1.5 rounded bg-black/40 overflow-hidden">
                <div 
                  className={`h-full rounded bg-laser`}
                  style={{ width: `${confidence}%` }}
                ></div>
              </div>
              <p className="text-[9px] text-[#707E94] uppercase tracking-wide leading-tight">
                Scored using deep learning character match matrix validation.
              </p>
            </div>
          )}

        </div>

        {/* Right columns (Span 7) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Main Paper Text editor platen */}
          <div className="glass-panel p-6 flex flex-col gap-4 min-h-[460px] bg-[#13161C] border-[#222834]">
            
            {/* Editor Header */}
            <div className="flex items-center justify-between gap-4 border-b border-[#222834] pb-4">
              <div className="flex items-center gap-2">
                <FileText className="w-4.5 h-4.5 text-laser" />
                <h3 className="font-display font-extrabold text-xs uppercase tracking-widest text-[#E2E8F0]">Aperture Text Transcriber</h3>
              </div>
              
              {/* Proofread vs Raw Edit Tab Segment */}
              {ocrStatus === 'success' && (
                <div className="flex bg-[#0C0E12] p-0.5 rounded-lg border border-[#222834]">
                  <button
                    onClick={() => setEditorMode('paper')}
                    className={`px-3 py-1.5 text-[9px] font-bold rounded uppercase tracking-wider transition-all cursor-pointer ${
                      editorMode === 'paper' ? 'bg-[#181C25] text-laser shadow-sm' : 'text-[#707E94] hover:text-[#E2E8F0]'
                    }`}
                  >
                    Proofread
                  </button>
                  <button
                    onClick={() => setEditorMode('edit')}
                    className={`px-3 py-1.5 text-[9px] font-bold rounded uppercase tracking-wider transition-all cursor-pointer ${
                      editorMode === 'edit' ? 'bg-[#181C25] text-laser shadow-sm' : 'text-[#707E94] hover:text-[#E2E8F0]'
                    }`}
                  >
                    Raw Edit
                  </button>
                </div>
              )}

              {searchQuery.trim() && ocrStatus === 'success' && (
                <div className="px-2.5 py-1 rounded bg-laser/10 border border-laser/20 text-laser text-[9px] font-bold font-mono tracking-widest uppercase">
                  MATCHES: {matchCount}
                </div>
              )}
            </div>

            {/* Content Sheets */}
            <div className="flex-1 flex flex-col relative">
              
              {/* Empty state: invites document load */}
              {ocrStatus === 'idle' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 border border-dashed border-[#222834] rounded-xl bg-black/10">
                  <div className="relative w-12 h-12 flex items-center justify-center mb-4">
                    {/* Visual corner guides */}
                    <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-[#707E94]"></div>
                    <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-[#707E94]"></div>
                    <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-[#707E94]"></div>
                    <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-[#707E94]"></div>
                    <FileText className="w-5 h-5 text-[#707E94]" />
                  </div>
                  <h4 className="font-display font-extrabold text-xs uppercase tracking-widest text-[#E2E8F0]">Console Empty</h4>
                  <p className="text-[10px] text-[#707E94] max-w-xs mt-2 leading-relaxed uppercase">No scanner input detected. Load a document on the scanner bed to scan its characters.</p>
                </div>
              )}

              {ocrStatus === 'processing' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 rounded-xl bg-black/10 border border-[#222834]">
                  <div className="w-7 h-7 rounded-full border border-laser border-t-transparent animate-spin mb-4"></div>
                  <p className="text-[10px] font-bold tracking-widest text-laser uppercase animate-pulse">Optics Translating Pixels...</p>
                </div>
              )}

              {ocrStatus === 'success' && (
                <div className="w-full flex-1 flex flex-col gap-4 text-left">
                  
                  {/* Paper sheet mimicking raw printed texture white sheet */}
                  <div className="w-full flex-1 min-h-[280px] max-h-[380px] overflow-y-auto paper-sheet p-5 text-left border border-black/10">
                    
                    {editorMode === 'paper' ? (
                      <div className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed tracking-wide select-text">
                        {renderConfidenceWords()}
                      </div>
                    ) : (
                      <textarea
                        value={extractedText}
                        onChange={(e) => setExtractedText(e.target.value)}
                        className="w-full h-full min-h-[250px] bg-transparent border-none outline-none focus:ring-0 font-mono text-xs leading-relaxed tracking-wide resize-none"
                        placeholder="Calibrate text sheets..."
                      />
                    )}
                  </div>

                  {/* Actions buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#222834] pt-4">
                    <div className="flex gap-2">
                      <button
                        onClick={copyToClipboard}
                        className="px-4 py-2.5 rounded bg-laser text-[#0C0E12] text-[10px] font-extrabold uppercase tracking-widest flex items-center gap-1.5 transition-all shadow-md shadow-laser/5 cursor-pointer"
                      >
                        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copied ? 'Copied' : 'Copy Sheet'}</span>
                      </button>
                      <button
                        onClick={downloadText}
                        className="px-4 py-2.5 rounded border border-[#222834] hover:border-laser text-[10px] font-extrabold uppercase tracking-widest text-[#E2E8F0] flex items-center gap-1.5 transition-all cursor-pointer bg-[#0C0E12]"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download TXT</span>
                      </button>
                    </div>

                    <button
                      onClick={() => setExtractedText('')}
                      className="px-3 py-2.5 rounded border border-danger/25 bg-danger/5 hover:bg-danger/10 text-danger text-[10px] uppercase font-bold tracking-widest flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Wipe</span>
                    </button>
                  </div>

                </div>
              )}

            </div>

          </div>

          {/* Statistics Panel (Success state only) */}
          {ocrStatus === 'success' && (
            <div className="w-full p-4 border border-[#222834] bg-[#13161C] rounded-xl grid grid-cols-2 md:grid-cols-4 gap-4 text-left">
              
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded border border-laser/15 bg-laser/5 flex items-center justify-center text-laser">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[9px] text-[#707E94] font-bold uppercase tracking-wider">Words</p>
                  <p className="text-xs font-mono font-bold text-[#E2E8F0]">{wordCount}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded border border-[#222834] bg-slate-900/30 flex items-center justify-center text-[#707E94]">
                  <Target className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[9px] text-[#707E94] font-bold uppercase tracking-wider">Chars</p>
                  <p className="text-xs font-mono font-bold text-[#E2E8F0]">{charCount}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded border border-[#222834] bg-slate-900/30 flex items-center justify-center text-[#707E94]">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[9px] text-[#707E94] font-bold uppercase tracking-wider">Lines</p>
                  <p className="text-xs font-mono font-bold text-[#E2E8F0]">{lineCount}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded border border-laser/15 bg-laser/5 flex items-center justify-center text-laser">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[9px] text-[#707E94] font-bold uppercase tracking-wider">Read Time</p>
                  <p className="text-xs font-mono font-bold text-[#E2E8F0]">{readingTimeVal} min</p>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
