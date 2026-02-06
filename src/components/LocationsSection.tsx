import React, { useState, useRef, useEffect } from 'react';
import { 
  MapPin, Phone, Mail, Navigation, ExternalLink, Calendar, 
  ZoomIn, ZoomOut, RotateCcw, Compass, Search, Car, HelpCircle,
  Footprints, Train, LocateFixed, ArrowRight, CheckCircle2
} from 'lucide-react';

interface Branch {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  coords: { x: number; y: number }; // Percentage coords on our New York map grid
  hours: string;
  description: string;
}

export default function LocationsSection() {
  const branches: Branch[] = [
    {
      id: 'b-downtown',
      name: 'Downtown Food District (Main Flagship)',
      address: '123 Kee\'ol Plaza, Food District, NY 10001',
      phone: '+1 (555) 123-4567',
      email: 'downtown@keeol.com',
      coords: { x: 38, y: 45 },
      hours: 'Mon-Fri: 8AM-10PM | Sat-Sun: 9AM-12PM',
      description: 'Our premium flagship kitchen features full indoor/outdoor seating, customizable beer bars, and advanced double-patty smash configurations.',
    },
    {
      id: 'b-brooklyn',
      name: 'Brooklyn Heights (Waterfront Branch)',
      address: '45 Harbor View Way, Brooklyn, NY 11201',
      phone: '+1 (555) 987-6543',
      email: 'brooklyn@keeol.com',
      coords: { x: 72, y: 78 },
      hours: 'Mon-Sun: 10AM-11PM',
      description: 'Overlooking the waterfront skyline. The perfect spot to enjoy seasoned twister fries and premium truffle pizzas during summer sunsets.',
    },
    {
      id: 'b-central',
      name: 'Central Park Plaza (Express Kiosk)',
      address: '800 Fifth Avenue Plaza, New York, NY 10021',
      phone: '+1 (555) 246-8100',
      email: 'express@keeol.com',
      coords: { x: 50, y: 18 },
      hours: 'Mon-Sun: 9AM-8PM',
      description: 'Fast counter kiosk specialized in prompt takeaways, quick-smash lunch boxes, and refreshing cold brewed hibiscus sodas.',
    },
  ];

  const [selectedBranch, setSelectedBranch] = useState<Branch>(branches[0]);
  const [viewMode, setViewMode] = useState<'vector' | 'live'>('live');

  // Map Navigation States
  const [zoom, setZoom] = useState<number>(1.2);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const mapRef = useRef<HTMLDivElement>(null);

  // Directions States
  const [userLocation, setUserLocation] = useState<string>('');
  const [travelMode, setTravelMode] = useState<'driving' | 'walking' | 'transit'>('driving');
  const [isCalculatingRoute, setIsCalculatingRoute] = useState<boolean>(false);
  const [routeInfo, setRouteInfo] = useState<{
    distance: string;
    duration: string;
    steps: string[];
    startCoords: { x: number; y: number };
  } | null>(null);

  // Auto-center map on selected branch
  useEffect(() => {
    // Focus map coords center around branch coords
    const newX = (50 - selectedBranch.coords.x) * zoom;
    const newY = (50 - selectedBranch.coords.y) * zoom;
    setPan({ x: newX, y: newY });
  }, [selectedBranch]);

  // Zoom helpers
  const handleZoomIn = () => setZoom(z => Math.min(3.5, z + 0.3));
  const handleZoomOut = () => setZoom(z => Math.max(0.6, z - 0.3));
  const handleResetMap = () => {
    setZoom(1.2);
    setPan({ x: 0, y: 0 });
    setRouteInfo(null);
    setUserLocation('');
  };

  // Drag handlers for Panning
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  // Touch panning support
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX - pan.x,
        y: e.touches[0].clientY - pan.y
      });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    setPan({
      x: e.touches[0].clientX - dragStart.x,
      y: e.touches[0].clientY - dragStart.y
    });
  };

  // Geolocation trigger
  const handleGeolocate = () => {
    if (navigator.geolocation) {
      setUserLocation("Fetching coordinates...");
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude.toFixed(4);
          const lng = position.coords.longitude.toFixed(4);
          setUserLocation(`My Location (${lat}, ${lng})`);
          // Mock route from a relative corner onto our NY grid
          calculateMockRoute(`My Location (${lat}, ${lng})`);
        },
        (error) => {
          setUserLocation("Grand Central Station, NY");
          calculateMockRoute("Grand Central Station, NY");
        }
      );
    } else {
      setUserLocation("Grand Central Station, NY");
      calculateMockRoute("Grand Central Station, NY");
    }
  };

  // Dynamic Routing Logic
  const calculateMockRoute = (origin: string) => {
    if (!origin.trim()) return;
    setIsCalculatingRoute(true);

    setTimeout(() => {
      // Calculate a randomized offset starting point for drawing the path
      let startX = 15;
      let startY = 85;

      if (origin.toLowerCase().includes("times") || origin.toLowerCase().includes("grand")) {
        startX = 30;
        startY = 35;
      } else if (origin.toLowerCase().includes("brooklyn") || origin.toLowerCase().includes("harbor")) {
        startX = 80;
        startY = 85;
      } else if (origin.toLowerCase().includes("central") || origin.toLowerCase().includes("park")) {
        startX = 45;
        startY = 15;
      } else {
        // Pseudo-random coordinate on grid based on address hash code
        let hash = 0;
        for (let i = 0; i < origin.length; i++) {
          hash = origin.charCodeAt(i) + ((hash << 5) - hash);
        }
        startX = Math.abs((hash % 40) + 10);
        startY = Math.abs(((hash >> 3) % 40) + 50);
      }

      // Generate realistic step-by-step navigation instructions
      const stepsList: string[] = [];
      let distance = "2.4 miles";
      let duration = "12 mins";

      if (travelMode === 'driving') {
        stepsList.push(`Head northwest toward Broadway from ${origin}`);
        stepsList.push("Turn right onto Broadway Ave (1.1 mi)");
        stepsList.push(`Take the exit towards ${selectedBranch.name.split(' (')[0]}`);
        stepsList.push(`Merge onto main service plaza near ${selectedBranch.address.split(',')[1]}`);
        stepsList.push("Kee'ol Restaurant flagship kitchen is on your right!");
        distance = "3.2 miles";
        duration = "14 mins";
      } else if (travelMode === 'transit') {
        stepsList.push(`Walk 250ft to the nearest Subway Transit Station near ${origin}`);
        stepsList.push("Board the Downtown N/R Train (Express Line)");
        stepsList.push(`Ride 4 stops and alight at plaza terminal nearest to ${selectedBranch.name.split(' (')[0]}`);
        stepsList.push(`Take exit C and walk 120 yards south to ${selectedBranch.address}`);
        distance = "4.1 miles";
        duration = "22 mins";
      } else {
        // walking
        stepsList.push(`Step out onto pedestrian walkway toward ${origin}`);
        stepsList.push("Walk south-east along Broadway Pedestrian lanes (0.8 mi)");
        stepsList.push("Cross the intersection using the pedestrian crossing lights");
        stepsList.push(`Walk directly to the storefront entrance at ${selectedBranch.address}`);
        distance = "1.8 miles";
        duration = "36 mins";
      }

      setRouteInfo({
        distance,
        duration,
        steps: stepsList,
        startCoords: { x: startX, y: startY }
      });

      // Pan map smoothly to fit both start and end
      const midX = (startX + selectedBranch.coords.x) / 2;
      const midY = (startY + selectedBranch.coords.y) / 2;
      setPan({
        x: (50 - midX) * zoom,
        y: (50 - midY) * zoom
      });

      setIsCalculatingRoute(false);
    }, 850);
  };

  return (
    <section id="locations-section" className="bg-[#fbf9f1] py-16 px-4 md:px-8 border-t-4 border-[#1e3f32]/10 text-left">
      <div className="max-w-7xl mx-auto">
        
        {/* Title Block */}
        <div className="text-center mb-12 max-w-xl mx-auto">
          <p className="font-mono text-xs font-bold text-[#d94e34] tracking-widest uppercase mb-2">
            STREETFINDER & DIRECTIONS
          </p>
          <h2 className="font-display font-black text-3xl md:text-4xl text-[#1e3f32] leading-none mb-3">
            VISIT KEE'OL PLAZA
          </h2>
          <div className="h-1.5 w-24 bg-[#1e3f32] mx-auto rounded-full"></div>
          <p className="text-xs font-sans text-gray-500 mt-3">
            Drag to pan, scroll or use controls to zoom, click any branch pin, and get precise step-by-step routes.
          </p>
        </div>

        {/* Map & List Grid */}
        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left Column: Branch selector list & Directions Input (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Branch Switcher cards */}
            <div className="space-y-3">
              <span className="font-mono text-[10px] font-black uppercase text-gray-400">Select Restaurant Location</span>
              {branches.map((branch) => {
                const isSelected = selectedBranch.id === branch.id;
                return (
                  <div
                    key={branch.id}
                    onClick={() => {
                      setSelectedBranch(branch);
                      if (userLocation) calculateMockRoute(userLocation);
                    }}
                    className={`border-2 rounded-2xl p-4 cursor-pointer text-left transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'bg-[#1e3f32] text-[#fbf9f1] border-[#1e3f32] scale-[1.01] shadow-lg'
                        : 'bg-[#f2ebd1] hover:bg-[#1e3f32]/5 text-[#1e3f32] border-[#1e3f32]/10 hover:border-[#1e3f32]/30'
                    }`}
                    id={`branch-card-${branch.id}`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-display font-black text-base leading-tight uppercase">
                          {branch.name.split(' (')[0]}
                        </h4>
                        <span className={`text-[8px] font-mono font-black px-2 py-0.5 rounded-full border shrink-0 ${
                          isSelected 
                            ? 'bg-[#f5c249] text-[#1e3f32] border-[#f5c249]' 
                            : 'bg-[#1e3f32] text-[#f5c249] border-[#1e3f32]'
                        }`}>
                          {branch.name.includes('Express') ? 'Kiosk' : 'Dine-In'}
                        </span>
                      </div>

                      <p className={`text-[11px] mt-1 font-medium leading-relaxed ${isSelected ? 'text-[#fbf9f1]/80' : 'text-[#1e3f32]/75'}`}>
                        {branch.description}
                      </p>
                    </div>

                    <div className="mt-3 pt-3 border-t border-dashed border-current/25 space-y-1.5 text-[11px] font-mono">
                      <p className="flex items-center gap-2">
                        <MapPin size={12} className="shrink-0 text-[#d94e34]" />
                        <span className="truncate">{branch.address}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Calendar size={12} className="shrink-0 text-[#f5c249]" />
                        <span className="truncate">{branch.hours}</span>
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Directions calculator block */}
            <div className="bg-[#f2ebd1] border-2 border-[#1e3f32] p-5 rounded-3xl text-left space-y-4 shadow-md">
              <span className="bg-[#d94e34] text-white text-[9px] font-mono font-black uppercase px-2.5 py-1 rounded-full border border-transparent">
                🧭 Google Directions Interface
              </span>
              <h3 className="font-display font-black text-lg text-[#1e3f32] uppercase leading-none">
                Get Directions
              </h3>
              <p className="text-[11px] font-sans text-[#1e3f32]/70 leading-relaxed">
                Type your starting address, select travel method, and let our map route you directly to Kee'ol restaurant.
              </p>

              <div className="space-y-3">
                {/* Search / input line */}
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                    <input
                      type="text"
                      placeholder="Enter starting location..."
                      value={userLocation}
                      onChange={(e) => setUserLocation(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && calculateMockRoute(userLocation)}
                      className="w-full bg-white border border-[#1e3f32]/20 rounded-xl pl-9 pr-3 py-2 text-xs font-semibold outline-none focus:border-[#1e3f32]"
                    />
                  </div>
                  
                  <button
                    onClick={handleGeolocate}
                    title="Use my GPS coordinates"
                    className="p-2.5 bg-white border border-[#1e3f32]/20 hover:border-[#1e3f32] rounded-xl text-[#1e3f32] transition-all"
                  >
                    <LocateFixed size={14} />
                  </button>
                </div>

                {/* Travel mode toggles */}
                <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                  <button
                    onClick={() => setTravelMode('driving')}
                    className={`py-2 rounded-xl border flex items-center justify-center gap-1.5 transition-all ${
                      travelMode === 'driving'
                        ? 'bg-[#1e3f32] text-[#f5c249] border-[#1e3f32] font-black'
                        : 'bg-white hover:bg-gray-50 text-[#1e3f32]/80 border-[#1e3f32]/10'
                    }`}
                  >
                    <Car size={12} /> Drive
                  </button>
                  <button
                    onClick={() => setTravelMode('transit')}
                    className={`py-2 rounded-xl border flex items-center justify-center gap-1.5 transition-all ${
                      travelMode === 'transit'
                        ? 'bg-[#1e3f32] text-[#f5c249] border-[#1e3f32] font-black'
                        : 'bg-white hover:bg-gray-50 text-[#1e3f32]/80 border-[#1e3f32]/10'
                    }`}
                  >
                    <Train size={12} /> Transit
                  </button>
                  <button
                    onClick={() => setTravelMode('walking')}
                    className={`py-2 rounded-xl border flex items-center justify-center gap-1.5 transition-all ${
                      travelMode === 'walking'
                        ? 'bg-[#1e3f32] text-[#f5c249] border-[#1e3f32] font-black'
                        : 'bg-white hover:bg-gray-50 text-[#1e3f32]/80 border-[#1e3f32]/10'
                    }`}
                  >
                    <Footprints size={12} /> Walk
                  </button>
                </div>

                {/* Calculate triggers */}
                <button
                  onClick={() => calculateMockRoute(userLocation)}
                  disabled={!userLocation || isCalculatingRoute}
                  className="w-full py-2.5 bg-[#d94e34] hover:bg-[#1e3f32] disabled:opacity-50 text-white hover:text-[#f5c249] font-display font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5"
                >
                  {isCalculatingRoute ? "Drawing Route..." : "Calculate Vector Route"} <ArrowRight size={14} />
                </button>
              </div>

            </div>

          </div>

          {/* Right Column: Stylized Vector Map with Interactive Drag, Zoom & Routing overlay (7 cols) */}
          <div className="lg:col-span-7 bg-[#f2ebd1] border-4 border-[#1e3f32] rounded-[36px] overflow-hidden min-h-[500px] flex flex-col relative shadow-xl">
            
            {/* Map Container View Switcher Wrapper */}
            <div className="flex-1 relative bg-sky-100 overflow-hidden">
              
              {/* View Mode Toggle Buttons (Top-Left) */}
              <div className="absolute top-4 left-4 z-20 flex bg-white/95 border border-[#1e3f32]/20 p-1 rounded-2xl shadow-lg font-display text-[10px] font-black uppercase tracking-wider">
                <button
                  type="button"
                  onClick={() => setViewMode('live')}
                  className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                    viewMode === 'live'
                      ? 'bg-[#1e3f32] text-white shadow-sm font-black'
                      : 'text-[#1e3f32]/60 hover:text-[#1e3f32]'
                  }`}
                >
                  🌐 Live Map
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('vector')}
                  className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                    viewMode === 'vector'
                      ? 'bg-[#1e3f32] text-white shadow-sm font-black'
                      : 'text-[#1e3f32]/60 hover:text-[#1e3f32]'
                  }`}
                >
                  🗺️ Sketch
                </button>
              </div>

              {viewMode === 'live' ? (
                /* Google Maps Real Live Embedded View */
                <div className="absolute inset-0 w-full h-full bg-slate-100">
                  <iframe
                    src={routeInfo && userLocation
                      ? `https://maps.google.com/maps?saddr=${encodeURIComponent(userLocation)}&daddr=${encodeURIComponent(selectedBranch.address)}&output=embed`
                      : `https://maps.google.com/maps?q=${encodeURIComponent(selectedBranch.address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`
                    }
                    className="w-full h-full border-0 absolute inset-0"
                    allowFullScreen={true}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    title={`${selectedBranch.name} Live Map`}
                    id={`live-map-iframe-${selectedBranch.id}`}
                  />
                </div>
              ) : (
                /* Interactive Vector Map Grid */
                <div 
                  ref={mapRef}
                  className="absolute inset-0 w-full h-full select-none cursor-grab active:cursor-grabbing"
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUpOrLeave}
                  onMouseLeave={handleMouseUpOrLeave}
                  onTouchStart={handleTouchStart}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleMouseUpOrLeave}
                >
                  {/* Dynamic Pan/Zoom Map Viewport Wrapper */}
                  <div 
                    className="absolute inset-0 w-full h-full origin-center transition-transform duration-200 ease-out"
                    style={{
                      transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    }}
                  >
                    {/* Styled Map Background */}
                    <svg className="absolute inset-0 w-full h-full object-cover bg-sky-100" viewBox="0 0 100 100" preserveAspectRatio="none">
                      {/* Central Park (Green park block) */}
                      <rect x="35" y="10" width="30" height="25" fill="#22c55e" opacity="0.35" rx="1" />
                      <text x="50" y="22" fill="#15803d" fontSize="2.5" fontFamily="sans-serif" fontWeight="bold" textAnchor="middle" opacity="0.6">CENTRAL PARK</text>
                      
                      {/* Hudson River (Waterways) */}
                      <path d="M 0,-10 Q 18,30 12,65 T -10,110 L -20,110 L -20,-10 Z" fill="#7dd3fc" opacity="0.7" />
                      {/* East River */}
                      <path d="M 110,-10 Q 82,45 88,75 T 110,110 Z" fill="#7dd3fc" opacity="0.7" />

                      {/* Major roads grids */}
                      {/* Street Avenues */}
                      <line x1="20" y1="0" x2="20" y2="100" stroke="#94a3b8" strokeWidth="0.6" strokeDasharray="1.5 1" opacity="0.6" />
                      <line x1="35" y1="0" x2="35" y2="100" stroke="#94a3b8" strokeWidth="0.6" strokeDasharray="1.5 1" opacity="0.6" />
                      <line x1="50" y1="0" x2="50" y2="100" stroke="#94a3b8" strokeWidth="0.6" strokeDasharray="1.5 1" opacity="0.6" />
                      <line x1="65" y1="0" x2="65" y2="100" stroke="#94a3b8" strokeWidth="0.6" strokeDasharray="1.5 1" opacity="0.6" />
                      <line x1="80" y1="0" x2="80" y2="100" stroke="#94a3b8" strokeWidth="0.6" strokeDasharray="1.5 1" opacity="0.6" />
                      
                      {/* Cross Streets */}
                      <line x1="0" y1="20" x2="100" y2="20" stroke="#94a3b8" strokeWidth="0.6" strokeDasharray="1.5 1" opacity="0.6" />
                      <line x1="0" y1="40" x2="100" y2="40" stroke="#94a3b8" strokeWidth="0.6" strokeDasharray="1.5 1" opacity="0.6" />
                      <line x1="0" y1="60" x2="100" y2="60" stroke="#94a3b8" strokeWidth="0.6" strokeDasharray="1.5 1" opacity="0.6" />
                      <line x1="0" y1="80" x2="100" y2="80" stroke="#94a3b8" strokeWidth="0.6" strokeDasharray="1.5 1" opacity="0.6" />
                      
                      {/* Broadway Avenue */}
                      <line x1="15" y1="0" x2="85" y2="100" stroke="#cbd5e1" strokeWidth="1.8" opacity="0.8" />
                      <text x="35" y="32" fill="#475569" fontSize="1.8" fontFamily="monospace" transform="rotate(50 35 32)" opacity="0.5">BROADWAY</text>

                      {/* Active Animated Navigation Route Drawn on SVG */}
                      {routeInfo && (
                        <g>
                          {/* Route Path line with running dashes */}
                          <path 
                            d={`M ${routeInfo.startCoords.x},${routeInfo.startCoords.y} L ${selectedBranch.coords.x},${selectedBranch.coords.y}`}
                            fill="none" 
                            stroke="#d94e34" 
                            strokeWidth="1.2" 
                            strokeLinecap="round"
                            strokeDasharray="2 1" 
                            className="animate-[dash_20s_linear_infinite]"
                          />
                          
                          {/* Start Location custom pin */}
                          <circle cx={routeInfo.startCoords.x} cy={routeInfo.startCoords.y} r="1.5" fill="#1e3f32" stroke="#ffffff" strokeWidth="0.4" />
                          <text x={routeInfo.startCoords.x} y={routeInfo.startCoords.y - 2.5} fill="#1e3f32" fontSize="2.2" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                            START
                          </text>
                        </g>
                      )}
                    </svg>

                    {/* Glowing Interactive Branch Pin Markers overlays */}
                    {branches.map((branch) => {
                      const isSelected = selectedBranch.id === branch.id;
                      return (
                        <div
                          key={branch.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedBranch(branch);
                          }}
                          className="absolute cursor-pointer transition-all duration-300"
                          style={{
                            left: `${branch.coords.x}%`,
                            top: `${branch.coords.y}%`,
                            transform: 'translate(-50%, -50%)',
                          }}
                          id={`map-marker-${branch.id}`}
                        >
                          {/* Active Pulse Ring */}
                          {isSelected && (
                            <span className="absolute -inset-4 rounded-full bg-[#d94e34]/35 animate-ping"></span>
                          )}

                          {/* Pin visual asset */}
                          <div className={`p-2 rounded-full border-2 shadow-lg transition-all hover:scale-110 flex items-center justify-center ${
                            isSelected
                              ? 'bg-[#d94e34] border-[#1e3f32] text-white scale-125 z-20'
                              : 'bg-[#1e3f32] border-[#f5c249] text-[#f5c249]'
                          }`}>
                            <MapPin size={16} className={isSelected ? 'animate-bounce' : ''} />
                          </div>

                          {/* Floating tooltip label */}
                          <div className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 bg-[#1e3f32] text-white text-[9px] font-display font-black px-2 py-0.5 rounded border border-[#f5c249]/20 shadow-md whitespace-nowrap transition-opacity ${
                            isSelected ? 'opacity-100 z-20' : 'opacity-60'
                          }`}>
                            {branch.name.split(' (')[0]}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Floating Navigation Tools - Only visible in Vector mode */}
              {viewMode === 'vector' && (
                <div className="absolute top-4 right-4 z-10 flex flex-col gap-2 bg-white/95 border border-[#1e3f32]/20 p-2 rounded-2xl shadow-lg">
                  <button
                    onClick={handleZoomIn}
                    title="Zoom In"
                    className="p-2 bg-white hover:bg-gray-50 rounded-xl text-[#1e3f32] border border-[#1e3f32]/5 transition-all shadow-sm cursor-pointer"
                  >
                    <ZoomIn size={14} />
                  </button>
                  <button
                    onClick={handleZoomOut}
                    title="Zoom Out"
                    className="p-2 bg-white hover:bg-gray-50 rounded-xl text-[#1e3f32] border border-[#1e3f32]/5 transition-all shadow-sm cursor-pointer"
                  >
                    <ZoomOut size={14} />
                  </button>
                  <button
                    onClick={handleResetMap}
                    title="Reset Map View"
                    className="p-2 bg-[#d94e34] hover:bg-[#1e3f32] rounded-xl text-white transition-all shadow-sm cursor-pointer"
                  >
                    <RotateCcw size={14} />
                  </button>
                </div>
              )}

              {/* Bottom Left Watermark indicator */}
              <div className="absolute bottom-4 left-4 bg-[#1e3f32] border border-[#f5c249]/20 px-3 py-1.5 rounded-xl flex items-center gap-1.5 text-white font-display font-bold text-[9px] shadow-md z-10">
                <Compass size={12} className="text-[#f5c249] rotate-45 animate-pulse shrink-0" />
                <span>{viewMode === 'live' ? "KEE'OL LIVE CONNECT v1.0" : "KEE'OL VECTOR NAV v2.4"}</span>
              </div>
            </div>

            {/* If a route is calculated, show details first */}
            {routeInfo && (
              <div className="bg-white border-t border-[#1e3f32]/20 p-5 text-left animate-fade-in max-h-[190px] overflow-y-auto font-mono text-xs text-gray-700">
                <div className="flex justify-between items-center mb-2.5">
                  <span className="bg-[#2b5a47]/10 text-[#2b5a47] font-black text-[10px] px-2.5 py-1 rounded-full uppercase">
                    Route calculated
                  </span>
                  <div className="text-right space-x-3 text-[11px] font-black">
                    <span>Distance: <strong className="text-black">{routeInfo.distance}</strong></span>
                    <span>Est: <strong className="text-red-600">{routeInfo.duration}</strong></span>
                  </div>
                </div>

                <div className="space-y-2 divide-y divide-gray-100">
                  {routeInfo.steps.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-2 pt-1.5 first:pt-0 font-sans text-xs">
                      <span className="font-mono font-black text-[#d94e34] text-[10px] bg-red-50 border border-red-100 px-1.5 py-0.5 rounded shrink-0">{idx + 1}</span>
                      <p className="font-medium text-gray-700 leading-tight">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Bottom active branch detail ledger bar */}
            <div className="bg-[#1e3f32] p-5 text-[#fbf9f1] border-t-4 border-[#1e3f32] text-left flex justify-between items-center flex-wrap gap-4">
              <div className="space-y-1">
                <span className="text-[9px] font-mono font-black text-[#f5c249] uppercase">Currently Selected Location</span>
                <h4 className="font-display font-black text-base text-white uppercase">{selectedBranch.name}</h4>
                <p className="text-xs text-[#fbf9f1]/70">{selectedBranch.address}</p>
              </div>

              <div className="flex gap-2">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(userLocation || "Current Location")}&destination=${encodeURIComponent(selectedBranch.address)}&travelmode=${travelMode}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 bg-[#f5c249] hover:bg-[#d94e34] hover:text-white text-[#1e3f32] rounded-xl font-display font-black text-[10px] uppercase transition-all shadow-md flex items-center gap-1 border border-[#f5c249]/20"
                >
                  Get Real Route <ExternalLink size={12} />
                </a>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
