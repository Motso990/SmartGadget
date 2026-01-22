import React, { useState } from 'react';
import { Product, Review } from '../types';
import { Button } from './Button';
import { X, Loader2, Upload, Image as ImageIcon } from 'lucide-react';
import { analyzeReviewSentiment } from '../services/geminiService';

interface ReviewModalProps {
  products: Product[];
  isOpen: boolean;
  onClose: () => void;
  onReviewSubmit: (review: Review) => void;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({ products, isOpen, onClose, onReviewSubmit }) => {
  const [selectedProductId, setSelectedProductId] = useState<string>(products[0]?.id || '');
  const [customerName, setCustomerName] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const product = products.find(p => p.id === selectedProductId);
    if (!product) return;

    let imagePart = undefined;
    if (imagePreview && imageFile) {
      // Extract base64 data without the prefix
      const base64Data = imagePreview.split(',')[1];
      imagePart = {
        inlineData: {
          data: base64Data,
          mimeType: imageFile.type
        }
      };
    }

    // Call Gemini to analyze
    const sentimentData = await analyzeReviewSentiment(reviewText, imagePart);

    const newReview: Review = {
      id: Date.now().toString(),
      productId: product.id,
      productName: product.name,
      category: product.category,
      customerName,
      text: reviewText,
      date: new Date().toISOString(),
      sentiment: sentimentData.sentiment!,
      sentimentScore: sentimentData.sentimentScore!,
      keywords: sentimentData.keywords!,
      image: imagePreview || undefined,
      imageAnalysis: sentimentData.imageAnalysis,
    };

    onReviewSubmit(newReview);
    setIsSubmitting(false);
    
    // Reset form
    setCustomerName('');
    setReviewText('');
    setImageFile(null);
    setImagePreview('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-4 border-b border-slate-700 bg-slate-800/50">
          <h2 className="text-xl font-semibold text-white">Write a Review</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Product</label>
            <select 
              value={selectedProductId} 
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-pink-500 focus:outline-none"
            >
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.category})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Your Name</label>
            <input 
              type="text" 
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-pink-500 focus:outline-none"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Review</label>
            <textarea 
              required
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-pink-500 focus:outline-none h-24 resize-none"
              placeholder="Tell us about your experience..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Upload Image (Optional)</label>
            <div className="flex items-start space-x-4">
              <label className="flex-1 cursor-pointer group">
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageChange}
                  className="hidden" 
                />
                <div className="flex items-center justify-center w-full h-24 border-2 border-dashed border-slate-600 rounded-lg group-hover:border-pink-500/50 transition-colors bg-slate-800/50">
                  <div className="flex flex-col items-center space-y-1 text-slate-400 group-hover:text-pink-400">
                    <Upload size={20} />
                    <span className="text-xs">Click to upload</span>
                  </div>
                </div>
              </label>
              
              {imagePreview && (
                <div className="relative w-24 h-24 bg-slate-800 rounded-lg overflow-hidden border border-slate-600">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  <button 
                    type="button"
                    onClick={() => { setImageFile(null); setImagePreview(''); }}
                    className="absolute top-1 right-1 bg-black/50 hover:bg-red-500 text-white p-1 rounded-full transition-colors"
                  >
                    <X size={12} />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="button" variant="ghost" onClick={onClose} className="mr-2">Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin mr-2" size={16} />
                  Analyzing...
                </>
              ) : 'Submit Review'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};