import React, { useState } from 'react';
import html2canvas from 'html2canvas';
import { Download, LoaderCircle } from 'lucide-react';

/**
 * ScreenshotProcessor – captures a screenshot of a given element (by selector)
 * and provides a preview with download capability.
 *
 * Props:
 *   selector (string): CSS selector of the element to capture. Defaults to "body".
 *   buttonLabel (string): Text for the capture button.
 */
const ScreenshotProcessor = ({ selector = 'body', buttonLabel = 'Capture Screenshot' }) => {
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
    } catch (e) {
      setError(e.message || 'Failed to capture screenshot');
    } finally {
      setLoading(false);
    }
  };

  const download = () => {
    if (!image) return;
    const link = document.createElement('a');
    link.href = image;
    link.download = 'screenshot.png';
    link.click();
  };

  return (
    <div className="mt-4 p-4 border rounded bg-gray-50">
      <button
        onClick={capture}
        className="flex items-center gap-2 px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
        disabled={loading}
      >
        {loading ? <LoaderCircle className="animate-spin" size={16} /> : null}
        {buttonLabel}
      </button>
      {error && <p className="text-red-600 mt-2">{error}</p>}
      {image && (
        <div className="mt-4">
          <img src={image} alt="Screenshot preview" className="max-w-full border" />
          <button
            onClick={download}
            className="flex items-center gap-2 mt-2 px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
          >
            <Download size={16} /> Download
          </button>
        </div>
      )}
    </div>
  );
};

export default ScreenshotProcessor;
