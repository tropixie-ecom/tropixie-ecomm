import { Check, Crop, Maximize2, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export default function BannerCropModal({
  file,
  slotLabel,
  aspectRatio = 16 / 9,
  targetWidth = 1200,
  initialLinkUrl = '',
  onCancel,
  onConfirm,
}) {
  const [imageSrc, setImageSrc] = useState('');
  const [imgSize, setImgSize] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [linkUrl, setLinkUrl] = useState(initialLinkUrl || '');
  const [exporting, setExporting] = useState(false);

  const containerRef = useRef(null);
  const imgRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  useEffect(() => {
    if (!file) return undefined;
    const url = URL.createObjectURL(file);
    setImageSrc(url);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // Compute maximum pan bounds so the image always covers the crop box cleanly
  function getClampedOffset(nextX, nextY, currentZoom = zoom) {
    const box = containerRef.current;
    if (!box || !imgSize.width || !imgSize.height) return { x: 0, y: 0 };

    const boxW = box.clientWidth;
    const boxH = box.clientHeight;
    const baseScale = Math.max(boxW / imgSize.width, boxH / imgSize.height);
    const drawW = imgSize.width * baseScale * currentZoom;
    const drawH = imgSize.height * baseScale * currentZoom;

    const maxX = Math.max(0, (drawW - boxW) / 2);
    const maxY = Math.max(0, (drawH - boxH) / 2);

    return {
      x: Math.max(-maxX, Math.min(maxX, nextX)),
      y: Math.max(-maxY, Math.min(maxY, nextY)),
    };
  }

  function handleZoomChange(nextZoom) {
    const clampedZoom = Math.max(1, Math.min(3, nextZoom));
    setZoom(clampedZoom);
    setOffset((prev) => getClampedOffset(prev.x, prev.y, clampedZoom));
  }

  function handlePointerDown(e) {
    e.preventDefault();
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }

  function handlePointerMove(e) {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset(getClampedOffset(dragRef.current.origX + dx, dragRef.current.origY + dy));
  }

  function handlePointerUp(e) {
    dragRef.current.active = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  }

  async function handleSaveCropped(useOriginal = false) {
    if (!file) return;
    if (useOriginal || !imgRef.current || !containerRef.current) {
      onConfirm(file, linkUrl.trim());
      return;
    }

    setExporting(true);
    try {
      const box = containerRef.current;
      const boxW = box.clientWidth;
      const boxH = box.clientHeight;
      const img = imgRef.current;

      const outW = Math.min(targetWidth, Math.max(800, Math.round(img.naturalWidth)));
      const outH = Math.max(200, Math.round(outW / aspectRatio));

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');

      const baseScale = Math.max(boxW / imgSize.width, boxH / imgSize.height);
      const drawW = imgSize.width * baseScale * zoom;
      const drawH = imgSize.height * baseScale * zoom;

      // Map visible box rectangle back into natural image pixel coordinates
      const imgLeftInBox = (boxW - drawW) / 2 + offset.x;
      const imgTopInBox = (boxH - drawH) / 2 + offset.y;

      const sx = Math.max(0, (-imgLeftInBox / drawW) * img.naturalWidth);
      const sy = Math.max(0, (-imgTopInBox / drawH) * img.naturalHeight);
      const sWidth = Math.min(img.naturalWidth - sx, (boxW / drawW) * img.naturalWidth);
      const sHeight = Math.min(img.naturalHeight - sy, (boxH / drawH) * img.naturalHeight);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, outW, outH);
      ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, outW, outH);

      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', 0.92)
      );
      const croppedFile = new File(
        [blob],
        file.name.replace(/\.[^.]+$/, '') + '-cropped.jpg',
        { type: 'image/jpeg' }
      );
      onConfirm(croppedFile, linkUrl.trim());
    } finally {
      setExporting(false);
    }
  }

  const boxWidth = containerRef.current?.clientWidth || 1;
  const boxHeight = containerRef.current?.clientHeight || 1;
  const baseScale =
    imgSize.width && imgSize.height
      ? Math.max(boxWidth / imgSize.width, boxHeight / imgSize.height)
      : 1;
  const renderedW = imgSize.width * baseScale * zoom;
  const renderedH = imgSize.height * baseScale * zoom;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-2xl flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Crop className="w-4 h-4 text-[#811F69]" />
            <div>
              <h3 className="text-sm font-bold text-[#141628]">
                Adjust &amp; Crop — {slotLabel}
              </h3>
              <p className="text-[11px] text-zinc-500">
                Drag the image to position and zoom to fit this exact banner frame.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close cropper"
            className="w-8 h-8 rounded-lg border border-zinc-200 flex items-center justify-center text-zinc-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-4">
          {/* Interactive Drag-to-Crop Frame matching Exact Slot Aspect Ratio */}
          <div className="bg-zinc-900 rounded-xl p-3 flex items-center justify-center">
            <div
              ref={containerRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{
                aspectRatio: String(aspectRatio),
                width: `min(100%, calc(45vh * ${aspectRatio}))`,
              }}
              className="relative overflow-hidden rounded-lg border-2 border-[#FCD829] bg-zinc-950 cursor-grab active:cursor-grabbing select-none touch-none"
            >
              {imageSrc ? (
                <img
                  ref={imgRef}
                  src={imageSrc}
                  alt="Crop preview"
                  draggable={false}
                  onLoad={(e) => {
                    const img = e.currentTarget;
                    setImgSize({ width: img.naturalWidth, height: img.naturalHeight });
                    setOffset({ x: 0, y: 0 });
                  }}
                  style={
                    imgSize.width
                      ? {
                          width: `${renderedW}px`,
                          height: `${renderedH}px`,
                          left: `calc(50% + ${offset.x}px)`,
                          top: `calc(50% + ${offset.y}px)`,
                          transform: 'translate(-50%, -50%)',
                          maxWidth: 'none',
                        }
                      : undefined
                  }
                  className="absolute pointer-events-none select-none"
                />
              ) : null}

              {/* Rule-of-thirds visual crop guides */}
              <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3 opacity-35">
                {Array.from({ length: 9 }).map((_, i) => (
                  <div key={i} className="border border-white/40" />
                ))}
              </div>
            </div>
          </div>

          {/* Zoom & Reset Controls */}
          <div className="flex flex-wrap items-center gap-3 bg-zinc-50 border border-zinc-200 rounded-xl p-3">
            <button
              type="button"
              onClick={() => handleZoomChange(zoom - 0.15)}
              aria-label="Zoom out"
              className="p-1.5 rounded-lg border border-zinc-300 bg-white text-zinc-700"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <input
              type="range"
              min="1"
              max="3"
              step="0.02"
              value={zoom}
              onChange={(e) => handleZoomChange(Number(e.target.value))}
              className="flex-1 accent-[#811F69]"
            />
            <button
              type="button"
              onClick={() => handleZoomChange(zoom + 0.15)}
              aria-label="Zoom in"
              className="p-1.5 rounded-lg border border-zinc-300 bg-white text-zinc-700"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono font-semibold text-zinc-700 w-10 text-right">
              {zoom.toFixed(1)}x
            </span>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setOffset({ x: 0, y: 0 });
              }}
              className="px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-white text-xs font-semibold text-zinc-700 inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {/* Optional Click Destination */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Click Link (optional — defaults to All Gifts `/shop`)
            </label>
            <input
              type="text"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="/shop or /category/gift-hampers"
              className="w-full px-3 py-2 text-xs sm:text-sm border border-zinc-300 rounded-lg"
            />
          </div>
        </div>

        <div className="px-4 py-3 border-t border-zinc-200 bg-zinc-50 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            disabled={exporting}
            onClick={() => handleSaveCropped(true)}
            className="px-3.5 py-2 rounded-xl border border-zinc-300 bg-white text-xs font-semibold text-zinc-700 inline-flex items-center gap-1.5 hover:bg-zinc-100"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Upload Original Without Crop</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-xl border border-zinc-300 bg-white text-xs font-semibold text-zinc-700"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={exporting}
              onClick={() => handleSaveCropped(false)}
              className="px-5 py-2 rounded-xl bg-[#141628] hover:bg-[#811F69] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              <Check className="w-4 h-4" />
              <span>{exporting ? 'Uploading...' : 'Crop & Upload'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
