import React, { useState } from 'react';
import html2canvas from 'html2canvas';
import { Download, LoaderCircle, Image as ImageIcon } from 'lucide-react';

/**
 * ScreenshotProcessor – captures a screenshot of a given element (by selector)
 * and provides a preview with download capability. Additionally, it can display
 * a gallery of pre‑uploaded screenshots (e.g., the seven images you supplied).
 *
 * Props:
 *   selector (string)          – CSS selector of the element to capture. Default "body".
 *   buttonLabel (string)       – Text for the capture button.
 *   galleryImages (string[])   – Array of image URLs to display as a gallery.
 *   onCapture (fn)             – Callback invoked with the data‑URL of the captured image.
 */
const ScreenshotProcessor = ({
  selector = 'body',
  buttonLabel = 'Capture Screenshot',
  galleryImages = [],
  onCapture,
}) => {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const capture = async () => {
    setLoading(true);
    setError('');
    try {
      const element = document.querySelector(selector);
      if (!element) throw new Error(`No element found for selector "${selector}"`);
      const canvas = await html2canvas(element, { backgroundColor: null });
      const dataUrl = canvas.toDataURL('image/png');
      setImage(dataUrl);
      if (typeof onCapture === 'function') onCapture(dataUrl);
    } catch (e) {
      setError(e.message || 'Failed to capture screenshot');
    } finally {
      setLoading(false);
    }
  };

  const download = (url, name = 'screenshot.png') => {
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
  };

  return (
    <div className="mt-4 p-4 border rounded bg-gray-50">
      {/* Capture button */}
      <button
        onClick={capture}
        className="flex items-center gap-2 px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
        disabled={loading}
      >
        {loading ? <LoaderCircle className="animate-spin" size={16} /> : null}
        {buttonLabel}
      </button>

      {/* Error message */}
      {error && <p className="text-red-600 mt-2">{error}</p>}

      {/* Captured image preview */}
      {image && (
        <div className="mt-4">
          <img src={image} alt="Screenshot preview" className="max-w-full border" />
          <button
            onClick={() => download(image, 'screenshot.png')}
            className="flex items-center gap-2 mt-2 px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
          >
            <Download size={16} /> Download
          </button>
        </div>
      )}

      {/* Optional gallery of pre‑uploaded screenshots */}
      {galleryImages.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-medium mb-2 flex items-center gap-2">
            <ImageIcon size={18} /> Uploaded Screenshots
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {galleryImages.map((src, idx) => (
              <div key={idx} className="relative group">
                <img src={src} alt={`Uploaded ${idx + 1}`} className="w-full h-auto rounded" />
                <button
                  onClick={() => download(src, `uploaded_${idx + 1}.png`)}
                  className="absolute top-2 right-2 bg-white/80 hover:bg-white text-gray-800 rounded-full p-1"
                  title="Download"
                >
                  <Download size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ScreenshotProcessor;
