import React, { useEffect, useRef, useState } from 'react';
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Smile } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { analysisWorker } from '../services/analysisWorker';
import { AnalysisResult, SocialPost } from '../types';

// Mock Data
const MOCK_POSTS: SocialPost[] = [
  {
    id: '1',
    author: 'calvarymagazine',
    handle: 'calvarymagazine',
    avatar: 'https://picsum.photos/seed/calvary/50/50',
    content: 'AS IRON SHARPENS IRON ~ SOCAL MEN\'S CONFERENCE Eight thousand men attended the free event at the Anaheim Convention...',
    imageUrl: 'https://picsum.photos/seed/concert/800/800',
    simulationType: 'real' 
  },
  {
    id: '2',
    author: 'future_arch',
    handle: 'future_arch',
    avatar: 'https://picsum.photos/seed/avatar2/50/50',
    content: 'The new architecture in Neo-Tokyo is absolutely mind-blowing. 🏙️✨',
    imageUrl: 'https://picsum.photos/seed/city/800/800',
    simulationType: 'ai' 
  },
  {
    id: '4',
    author: 'protest_lens',
    handle: 'protest_lens',
    avatar: 'https://picsum.photos/seed/avatar4/50/50',
    content: 'A powerful moment from the protest downtown. Metadata stripped by platform. 🏳️',
    imageUrl: 'https://picsum.photos/seed/protest/800/800',
    simulationType: 'stripped_metadata' 
  },
  {
    id: '5',
    author: 'truth_seeker',
    handle: 'truth_seeker',
    avatar: 'https://picsum.photos/seed/carl/50/50',
    content: 'They don’t want you to see this! Found this image of the secret base. 🤔',
    imageUrl: 'https://picsum.photos/seed/ufo/800/800',
    simulationType: 'suspicious'
  },
  {
    id: '3',
    author: 'daily_memes',
    handle: 'daily_memes',
    avatar: 'https://picsum.photos/seed/avatar3/50/50',
    content: 'Me trying to fix the production bug on a Friday afternoon. 🤡',
    imageUrl: 'https://picsum.photos/seed/clown/800/800',
    simulationType: 'unknown' 
  },
];

// Instagram-style Story Bubble
const StoryBubble: React.FC<{ name: string; img: string }> = ({ name, img }) => (
  <div className="flex flex-col items-center gap-1.5 w-[66px] cursor-pointer group">
    <div className="p-[2px] rounded-full bg-gradient-to-tr from-[#fec053] via-[#f13a36] to-[#c72d8f] group-hover:p-[3px] transition-all">
      <div className="bg-white p-[2px] rounded-full">
        <img src={img} alt={name} className="w-14 h-14 rounded-full object-cover" />
      </div>
    </div>
    <span className="text-xs text-gray-800 truncate w-full text-center font-normal">{name}</span>
  </div>
);

const PostItem: React.FC<{ post: SocialPost }> = ({ post }) => {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [liked, setLiked] = useState(false);

  const runAnalysis = async (mode: 'local' | 'cloud' = 'local') => {
    setLoading(true);
    try {
      const result = await analysisWorker.schedule(post.imageUrl, post.simulationType, mode);
      setAnalysis(result);
    } catch (e) {
      console.error("Analysis crashed", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !analysis && !loading) {
          if (isMounted) runAnalysis('local');
        }
      },
      { threshold: 0.5, rootMargin: "50px" }
    );

    if (containerRef.current) observer.observe(containerRef.current);
    return () => {
      isMounted = false;
      observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post.imageUrl, post.simulationType]);

  return (
    <article className="bg-white border-b border-gray-200 mb-4 pb-2">
      {/* Post Header */}
      <div className="flex items-center justify-between py-3 px-1">
        <div className="flex items-center gap-3 cursor-pointer">
          <div className="p-[2px] rounded-full bg-gradient-to-tr from-[#fec053] to-[#c72d8f]">
            <div className="bg-white p-[1.5px] rounded-full">
              <img src={post.avatar} alt={post.author} className="w-7 h-7 rounded-full object-cover" />
            </div>
          </div>
          <span className="font-semibold text-sm text-gray-900 hover:opacity-70">{post.author}</span>
        </div>
        <button className="text-gray-900 hover:opacity-50">
          <MoreHorizontal size={24} />
        </button>
      </div>

      {/* Image Container with Truth Lens Overlay */}
      <div 
        ref={containerRef}
        className="relative w-full border border-gray-100 rounded-[3px] overflow-hidden"
      >
        <StatusBadge 
          result={analysis} 
          loading={loading} 
          imageUrl={post.imageUrl}
          onDeepScan={() => runAnalysis('cloud')} 
        />
        
        <img 
          src={post.imageUrl} 
          alt="Post content" 
          className="w-full h-auto object-cover"
          loading="lazy"
        />
      </div>

      {/* Action Bar */}
      <div className="pt-3 pb-1">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-4 text-gray-900">
            <button 
              onClick={() => setLiked(!liked)} 
              className={`hover:opacity-60 transition-transform active:scale-95 ${liked ? 'text-[#ed4956]' : ''}`}
            >
              <Heart size={24} fill={liked ? "currentColor" : "none"} strokeWidth={liked ? 0 : 2} />
            </button>
            <button className="hover:opacity-60 transition-transform active:scale-95 transform -rotate-90">
              <MessageCircle size={24} strokeWidth={2} />
            </button>
            <button className="hover:opacity-60 transition-transform active:scale-95">
              <Send size={24} strokeWidth={2} className="transform rotate-0" />
            </button>
          </div>
          <button className="hover:opacity-60 transition-transform active:scale-95">
            <Bookmark size={24} strokeWidth={2} />
          </button>
        </div>

        {/* Likes Section */}
        <div className="flex items-center gap-1.5 mb-2 text-sm text-gray-900">
           <div className="flex -space-x-1.5">
             <img src="https://picsum.photos/seed/calvarymv/20/20" className="w-4 h-4 rounded-full border border-white" alt="like1" />
             <img src="https://picsum.photos/seed/other/20/20" className="w-4 h-4 rounded-full border border-white" alt="like2" />
           </div>
           <p>
             Liked by <span className="font-semibold cursor-pointer hover:opacity-70">calvarymv</span> and <span className="font-semibold cursor-pointer hover:opacity-70">others</span>
           </p>
        </div>

        {/* Caption */}
        <div className="text-sm text-gray-900 mb-1 leading-snug">
          <span className="font-semibold mr-1.5 cursor-pointer hover:opacity-70">{post.author}</span>
          <span className="">{post.content}</span>
          <span className="text-gray-500 cursor-pointer ml-1">more</span>
        </div>

        {/* Comments Link */}
        <div className="text-gray-500 text-sm mb-1 cursor-pointer hover:text-gray-400 font-normal">
          View all 7 comments
        </div>

        {/* Timestamp */}
        <div className="text-[10px] text-gray-400 mb-3 uppercase tracking-wide">
          3 days ago
        </div>

        {/* Add Comment Input */}
        <div className="border-t border-gray-100 pt-3 flex items-center gap-3">
           <button className="text-gray-900 hover:opacity-50">
             <Smile size={24} strokeWidth={1.5} />
           </button>
           <input 
             type="text" 
             placeholder="Add a comment..." 
             className="w-full bg-transparent text-sm focus:outline-none placeholder-gray-500 text-gray-900"
           />
           <button className="text-[#0095f6] text-sm font-semibold opacity-50 hover:opacity-100 disabled:opacity-30">
             Post
           </button>
        </div>
      </div>
    </article>
  );
};

export const SimulatedFeed: React.FC = () => {
  return (
    <div className="w-full">
      {/* Stories Tray */}
      <div className="bg-white border border-gray-200 rounded-lg py-4 mb-6 flex gap-4 overflow-x-auto px-4 scrollbar-hide">
        <StoryBubble name="jonathan_..." img="https://picsum.photos/seed/jonathan/60/60" />
        <StoryBubble name="johnnyolth..." img="https://picsum.photos/seed/johnny/60/60" />
        <StoryBubble name="calvaryma..." img="https://picsum.photos/seed/calvary/60/60" />
        <StoryBubble name="theorigina..." img="https://picsum.photos/seed/origin/60/60" />
        <StoryBubble name="thejakema..." img="https://picsum.photos/seed/jake/60/60" />
        <StoryBubble name="calvarycla..." img="https://picsum.photos/seed/class/60/60" />
        <StoryBubble name="wanderlus..." img="https://picsum.photos/seed/wander/60/60" />
      </div>

      <div className="flex flex-col">
        {MOCK_POSTS.map(post => (
          <PostItem key={post.id} post={post} />
        ))}
      </div>
      
      <div className="flex flex-col items-center justify-center py-8">
        <div className="w-8 h-8 rounded-full border-2 border-gray-200 border-t-gray-500 animate-spin"></div>
      </div>
    </div>
  );
};