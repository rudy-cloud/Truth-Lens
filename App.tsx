import React from 'react';
import { SimulatedFeed } from './components/SimulatedFeed';
import { SystemMonitor } from './components/SystemMonitor';
import { ShieldCheck, Home, Search, Compass, MessageCircle, Heart, PlusSquare, Menu, BadgeCheck } from 'lucide-react';

const App: React.FC = () => {
  return (
    <div className="h-screen bg-white text-gray-900 flex flex-col font-sans overflow-hidden">
      {/* 
        EXTENSION HEADER 
        Fixed at the top due to flex layout and h-screen on parent
      */}
      <header className="shrink-0 w-full bg-white border-b border-gray-200 shadow-sm h-14 z-50">
        <div className="max-w-[1200px] mx-auto px-2 sm:px-4 h-full flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center text-white shrink-0 shadow-sm">
              <ShieldCheck size={16} strokeWidth={3} />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sm tracking-tight leading-none text-gray-900">Truth Lens</span>
              <span className="text-[9px] text-gray-500 font-medium leading-none mt-0.5">Active Extension</span>
            </div>
          </div>
          <SystemMonitor />
        </div>
      </header>

      <div className="flex-1 flex w-full max-w-[1200px] mx-auto overflow-hidden">
        
        {/* 
          LEFT SIDEBAR (Static)
          This area is completely separate from the feed scroll container.
          It will NOT move when the feed is scrolled.
        */}
        <aside className="hidden md:flex flex-col md:w-[280px] lg:w-[244px] h-full border-r border-gray-100 px-3 pt-8 pb-5 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
          {/* Logo */}
          <div className="px-3 mb-8 shrink-0">
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Instagram_logo.svg/800px-Instagram_logo.svg.png" 
              alt="Instagram" 
              className="h-7 w-auto" 
            />
          </div>

          {/* TABLET ONLY: Profile Header */}
          <div className="hidden md:flex lg:hidden flex-col px-2 mb-6 shrink-0">
            <div className="flex items-center gap-3 mb-4">
              <div className="relative shrink-0">
                <img src="https://picsum.photos/seed/me/80/80" className="w-16 h-16 rounded-full border border-gray-200" alt="Profile" />
                <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-[2px]">
                   <BadgeCheck className="w-5 h-5 text-blue-500 fill-blue-500 text-white" />
                </div>
              </div>
              <div className="flex flex-col min-w-0">
                 <span className="font-bold text-lg leading-tight truncate">Rudranil</span>
                 <span className="text-gray-500 text-sm truncate">Truth Lens User</span>
              </div>
            </div>
            
            <p className="text-xs text-gray-800 mb-5 leading-relaxed">
              Documenting the unseen reality through the lens of truth. 📸 <br/>
              <span className="text-blue-600">#TruthLens</span> <span className="text-blue-600">#Verified</span>
            </p>

            <div className="flex items-center justify-between text-sm border-t border-b border-gray-100 py-3 mb-2">
               <div className="flex flex-col items-center">
                 <span className="font-bold text-gray-900">1.2K</span>
                 <span className="text-[10px] text-gray-500 uppercase tracking-wide">Posts</span>
               </div>
               <div className="flex flex-col items-center border-l border-gray-100 pl-4">
                 <span className="font-bold text-gray-900">5.4M</span>
                 <span className="text-[10px] text-gray-500 uppercase tracking-wide">Followers</span>
               </div>
               <div className="flex flex-col items-center border-l border-gray-100 pl-4">
                 <span className="font-bold text-gray-900">1.1K</span>
                 <span className="text-[10px] text-gray-500 uppercase tracking-wide">Following</span>
               </div>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="flex-1 space-y-2">
            {[
              { icon: <Home size={24} strokeWidth={2.5} />, label: 'Home', active: true },
              { icon: <Search size={24} />, label: 'Search' },
              { icon: <Compass size={24} />, label: 'Explore' },
              { icon: <MessageCircle size={24} />, label: 'Messages' },
              { icon: <Heart size={24} />, label: 'Notifications' },
              { icon: <PlusSquare size={24} />, label: 'Create' },
            ].map((item, idx) => (
              <button 
                key={idx}
                className={`flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors w-full text-left group ${item.active ? 'font-bold' : ''}`}
              >
                <span className={`group-hover:scale-105 transition-transform ${item.active ? 'text-black' : 'text-gray-800'}`}>
                  {item.icon}
                </span>
                <span className="hidden lg:block md:block text-base tracking-wide">{item.label}</span>
              </button>
            ))}
            
            <button 
              className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors w-full text-left group md:hidden lg:flex"
            >
              <img 
                src="https://picsum.photos/seed/me/50/50" 
                className="w-6 h-6 rounded-full border border-gray-200 group-hover:scale-105 transition-transform"
                alt="Profile"
              />
              <span className="hidden lg:block text-base tracking-wide text-gray-800 font-normal">Profile</span>
            </button>
          </nav>
          
          <div className="mt-auto pt-4">
            <button className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors w-full text-left text-gray-800">
              <Menu size={24} />
              <span className="hidden lg:block md:block text-base tracking-wide">More</span>
            </button>
          </div>
        </aside>

        {/* 
          MAIN CONTENT AREA (Scrollable)
          This container handles the scrolling for the feed.
        */}
        <div className="flex-1 h-full overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
          <div className="flex justify-center pt-2 md:pt-8 md:pl-8 md:pr-8 lg:pl-16 lg:pr-4 min-h-full">
            
            {/* FEED COLUMN */}
            <main className="w-full max-w-[470px] pb-20 md:pb-8">
              <SimulatedFeed />
            </main>

            {/* RIGHT SIDEBAR (Desktop Only) */}
            <aside className="hidden lg:block w-[320px] pl-16 pt-2 sticky top-0 h-fit">
              {/* User Switcher */}
              <div className="flex items-center justify-between mb-6">
                 <div className="flex items-center gap-3">
                   <img src="https://picsum.photos/seed/me/60/60" className="w-12 h-12 rounded-full border border-gray-100" alt="current_user" />
                   <div className="text-sm leading-tight">
                     <div className="font-semibold text-gray-900">Rudranil</div>
                     <div className="text-gray-500">Truth Lens User</div>
                   </div>
                 </div>
                 <button className="text-xs font-semibold text-blue-500 hover:text-blue-700">Switch</button>
              </div>

              {/* Suggestions Header */}
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm font-semibold text-gray-500">Suggestions For You</span>
                <button className="text-xs font-semibold text-gray-900 hover:opacity-50">See All</button>
              </div>

              {/* Suggestions List */}
              <div className="space-y-4">
                {[
                  { u: 'cthurmanrea', f: 'Followed by theoriginalavery' },
                  { u: 'border_wulf', f: 'Followed by danielleharris95 + 6 more' },
                  { u: 'amazinglegendkun', f: 'Suggested for you' },
                  { u: 'the_first_turtle', f: 'Followed by callie.marolf + 3 more' },
                  { u: 'didagus.fb', f: 'Followed by aslan__diaz + 5 more' }
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={`https://picsum.photos/seed/sug${i}/40/40`} className="w-8 h-8 rounded-full bg-gray-100" alt="suggested" />
                      <div className="text-xs leading-tight">
                        <div className="font-semibold text-gray-900 hover:underline cursor-pointer">{item.u}</div>
                        <div className="text-gray-500 truncate max-w-[160px]">{item.f}</div>
                      </div>
                    </div>
                    <button className="text-xs font-semibold text-blue-500 hover:text-blue-700">Follow</button>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="mt-8">
                 <nav className="flex flex-wrap gap-x-1 text-xs text-gray-300 mb-4">
                   {['About', 'Help', 'Press', 'API', 'Jobs', 'Privacy', 'Terms', 'Locations', 'Language'].map((link, i) => (
                     <React.Fragment key={link}>
                       <span className="hover:underline cursor-pointer">{link}</span>
                       {i < 8 && <span>•</span>}
                     </React.Fragment>
                   ))}
                 </nav>
                 <p className="text-xs text-gray-300 uppercase">© 2025 INSTAGRAM FROM TRUTH LENS</p>
              </div>
            </aside>
          </div>
        </div>

      </div>

      {/* 
        MOBILE BOTTOM NAV 
      */}
      <div className="md:hidden fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 z-50 px-2 pb-safe">
        <div className="flex justify-around items-center h-12">
          <button className="p-2"><Home size={24} strokeWidth={2.5} /></button>
          <button className="p-2"><Compass size={24} /></button>
          <button className="p-2"><PlusSquare size={24} /></button>
          <button className="p-2"><MessageCircle size={24} /></button>
          <button className="p-2">
            <div className="w-6 h-6 rounded-full bg-gray-200 overflow-hidden border border-gray-300">
               <img src="https://picsum.photos/seed/me/30/30" className="w-full h-full" alt="profile" />
            </div>
          </button>
        </div>
      </div>

    </div>
  );
};

export default App;