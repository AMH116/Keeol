import React, { useState } from 'react';
import { Star, MessageSquare, Quote, Heart, CheckCircle2 } from 'lucide-react';
import { Feedback } from '../types';

interface FeedbackSectionProps {
  feedbacks: Feedback[];
  onAddFeedback: (feedback: Omit<Feedback, 'id' | 'createdAt'>) => void;
}

export default function FeedbackSection({
  feedbacks,
  onAddFeedback,
}: FeedbackSectionProps) {
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [foodRating, setFoodRating] = useState(5);
  const [serviceRating, setServiceRating] = useState(5);
  const [cleanlinessRating, setCleanlinessRating] = useState(5);
  const [comment, setComment] = useState('');
  
  const [submitted, setSubmitted] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  // Compute aggregate statistics
  const totalReviews = feedbacks.length;
  const avgRating = feedbacks.reduce((acc, f) => acc + f.rating, 0) / totalReviews;
  const avgFood = feedbacks.reduce((acc, f) => acc + f.foodRating, 0) / totalReviews;
  const avgService = feedbacks.reduce((acc, f) => acc + f.serviceRating, 0) / totalReviews;
  const avgCleanliness = feedbacks.reduce((acc, f) => acc + f.cleanlinessRating, 0) / totalReviews;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) return;

    onAddFeedback({
      name,
      rating,
      foodRating,
      serviceRating,
      cleanlinessRating,
      comment,
    });

    setSubmitted(true);
    setName('');
    setComment('');
    setRating(5);
    setFoodRating(5);
    setServiceRating(5);
    setCleanlinessRating(5);

    setTimeout(() => {
      setSubmitted(false);
    }, 5000);
  };

  const handleNextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % feedbacks.length);
  };

  const handlePrevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + feedbacks.length) % feedbacks.length);
  };

  return (
    <section id="feedback-section" className="bg-[#f2ebd1] py-16 px-4 md:px-8 border-t-4 border-[#1e3f32]/10 text-left">
      <div className="max-w-7xl mx-auto">
        
        {/* Title Block */}
        <div className="text-center mb-12 max-w-xl mx-auto">
          <p className="font-mono text-xs font-bold text-[#d94e34] tracking-widest uppercase mb-2">
            BITES OF HAPPINESS
          </p>
          <h2 className="font-display font-black text-3xl md:text-4xl text-[#1e3f32] leading-none mb-3">
            WHAT OUR GUESTS SAY
          </h2>
          <div className="h-1.5 w-24 bg-[#1e3f32] mx-auto rounded-full"></div>
        </div>

        {/* Testimonial slider matching BunBite style */}
        <div className="bg-[#1e3f32] text-[#fbf9f1] border-4 border-[#1e3f32] rounded-[36px] p-8 md:p-12 relative shadow-xl overflow-hidden mb-16">
          <div className="absolute inset-0 bg-[radial-gradient(#f5c249_1px,transparent_1px)] [background-size:20px_20px] opacity-[0.05]"></div>
          <Quote className="absolute right-8 top-8 text-white/10" size={100} />

          <div className="relative z-10 max-w-3xl mx-auto text-center space-y-6">
            {/* Stars */}
            <div className="flex justify-center gap-1 text-[#f5c249]">
              {Array(feedbacks[activeSlide]?.rating || 5).fill(0).map((_, i) => (
                <Star key={i} size={24} className="fill-[#f5c249]" />
              ))}
            </div>

            {/* Comment Text */}
            <p className="font-display font-black text-xl md:text-2xl leading-relaxed text-[#fbf9f1] uppercase tracking-wide">
              "{feedbacks[activeSlide]?.comment}"
            </p>

            {/* Author */}
            <div className="flex items-center justify-center gap-3">
              <div className="h-12 w-12 rounded-full border-2 border-[#f5c249] bg-[#f5c249]/20 flex items-center justify-center font-display font-black text-[#f5c249] text-lg uppercase shadow-sm">
                {feedbacks[activeSlide]?.name.charAt(0)}
              </div>
              <div className="text-left">
                <p className="font-display font-black text-base text-[#f5c249] uppercase tracking-wide">
                  {feedbacks[activeSlide]?.name}
                </p>
                <p className="font-mono text-[10px] text-white/50">Verified Kee'ol Guest</p>
              </div>
            </div>

            {/* Slider arrows */}
            <div className="flex justify-center gap-4 pt-4">
              <button
                onClick={handlePrevSlide}
                className="h-11 w-11 rounded-full border border-white/20 hover:border-[#f5c249] hover:bg-[#f5c249] hover:text-[#1e3f32] text-white flex items-center justify-center transition-all cursor-pointer"
                id="testimonial-prev-btn"
              >
                ←
              </button>
              <button
                onClick={handleNextSlide}
                className="h-11 w-11 rounded-full border border-white/20 hover:border-[#f5c249] hover:bg-[#f5c249] hover:text-[#1e3f32] text-white flex items-center justify-center transition-all cursor-pointer"
                id="testimonial-next-btn"
              >
                →
              </button>
            </div>
          </div>
        </div>

        {/* Aggregate Ratings & Submission grid */}
        <div className="grid md:grid-cols-12 gap-8 items-start">
          
          {/* Aggregate metrics box (4 cols) */}
          <div className="md:col-span-4 bg-[#fbf9f1] border-2 border-[#1e3f32] rounded-3xl p-6 shadow-md text-center">
            <h3 className="font-display font-black text-lg text-[#1e3f32] uppercase mb-4 border-b border-[#1e3f32]/10 pb-2">
              📊 RATING BREAKDOWN
            </h3>

            {/* Large overall number */}
            <div className="py-4">
              <p className="font-display font-black text-5xl text-[#d94e34] leading-none">
                {avgRating.toFixed(1)}
              </p>
              <div className="flex justify-center gap-1 text-[#f5c249] mt-2">
                {Array(5).fill(0).map((_, i) => (
                  <Star 
                    key={i} 
                    size={16} 
                    className={i < Math.round(avgRating) ? 'fill-[#f5c249]' : 'text-[#1e3f32]/10'} 
                  />
                ))}
              </div>
              <p className="text-xs text-[#1e3f32]/60 font-mono mt-1.5 uppercase">Based on {totalReviews} Reviews</p>
            </div>

            {/* Individual sliders */}
            <div className="space-y-3 pt-4 border-t border-[#1e3f32]/10 text-left">
              <div>
                <div className="flex justify-between font-mono text-[10px] font-bold text-[#1e3f32]/80 uppercase mb-1">
                  <span>🍔 Food taste</span>
                  <span>{avgFood.toFixed(1)} / 5.0</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-[#d94e34]" style={{ width: `${(avgFood / 5) * 100}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-mono text-[10px] font-bold text-[#1e3f32]/80 uppercase mb-1">
                  <span>⚡ service speed</span>
                  <span>{avgService.toFixed(1)} / 5.0</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-[#2b5a47]" style={{ width: `${(avgService / 5) * 100}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-mono text-[10px] font-bold text-[#1e3f32]/80 uppercase mb-1">
                  <span>🧼 cleanliness</span>
                  <span>{avgCleanliness.toFixed(1)} / 5.0</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-[#f5c249]" style={{ width: `${(avgCleanliness / 5) * 100}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Form submission box (8 cols) */}
          <div className="md:col-span-8 bg-[#fbf9f1] border-2 border-[#1e3f32] rounded-3xl p-6 md:p-8 shadow-md">
            <h3 className="font-display font-black text-xl text-[#1e3f32] uppercase mb-4 flex items-center gap-2">
              <MessageSquare size={20} className="text-[#d94e34]" /> SHARE YOUR EXPERIENCE
            </h3>
            
            {submitted ? (
              <div className="py-12 text-center space-y-3 animate-fade-in">
                <CheckCircle2 size={40} className="text-[#2b5a47] mx-auto animate-bounce" />
                <h4 className="font-display font-black text-[#1e3f32] uppercase">FEEDBACK SAVED!</h4>
                <p className="text-sm text-[#1e3f32]/70 font-sans max-w-sm mx-auto">
                  Thank you for helping us polish our service. Your rating has been integrated into our management dashboard metrics!
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" id="feedback-form">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[10px] font-bold text-[#1e3f32]/60 uppercase mb-1">Your Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Liam Porter"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3 bg-white border-2 border-[#1e3f32]/10 focus:border-[#1e3f32] rounded-xl outline-none text-xs font-semibold text-[#1e3f32]"
                      id="feed-name-input"
                    />
                  </div>
                  
                  {/* Overall star selection */}
                  <div>
                    <label className="block font-mono text-[10px] font-bold text-[#1e3f32]/60 uppercase mb-2">Overall Star Rating</label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="text-[#f5c249] transition-transform hover:scale-110"
                        >
                          <Star 
                            size={24} 
                            className={star <= rating ? 'fill-[#f5c249]' : 'text-[#1e3f32]/10'} 
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Sub ratings matrices */}
                <div className="bg-[#1e3f32]/5 rounded-2xl p-4 grid sm:grid-cols-3 gap-4 border border-[#1e3f32]/10">
                  {/* Food */}
                  <div>
                    <label className="block font-mono text-[9px] font-bold text-[#1e3f32]/70 uppercase mb-1 text-center">Food taste</label>
                    <div className="flex justify-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button key={star} type="button" onClick={() => setFoodRating(star)}>
                          <Star size={14} className={star <= foodRating ? 'fill-[#f5c249] text-[#f5c249]' : 'text-[#1e3f32]/10'} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Service */}
                  <div>
                    <label className="block font-mono text-[9px] font-bold text-[#1e3f32]/70 uppercase mb-1 text-center">Service speed</label>
                    <div className="flex justify-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button key={star} type="button" onClick={() => setServiceRating(star)}>
                          <Star size={14} className={star <= serviceRating ? 'fill-[#f5c249] text-[#f5c249]' : 'text-[#1e3f32]/10'} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Cleanliness */}
                  <div>
                    <label className="block font-mono text-[9px] font-bold text-[#1e3f32]/70 uppercase mb-1 text-center">Cleanliness</label>
                    <div className="flex justify-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button key={star} type="button" onClick={() => setCleanlinessRating(star)}>
                          <Star size={14} className={star <= cleanlinessRating ? 'fill-[#f5c249] text-[#f5c249]' : 'text-[#1e3f32]/10'} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Comment area */}
                <div>
                  <label className="block font-mono text-[10px] font-bold text-[#1e3f32]/60 uppercase mb-1">Your Comment</label>
                  <textarea
                    placeholder="Tell us what you loved about our smashed patties, pizzas or service!"
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full p-4 bg-white border-2 border-[#1e3f32]/10 focus:border-[#1e3f32] rounded-xl outline-none font-sans text-xs font-medium text-[#1e3f32] min-h-[90px]"
                    id="feed-comment-input"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#d94e34] hover:bg-[#1e3f32] text-white hover:text-[#f5c249] rounded-2xl font-display font-black uppercase text-xs transition-all shadow-md border border-[#d94e34]"
                  id="feed-submit-btn"
                >
                  Submit Review
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </section>
  );
}
