import { VectorLayer } from "../types";

export function enrichLayersWithFullScroll(layers: VectorLayer[]): VectorLayer[] {
  // We want to transform the 3 smart home screens of Veridian Flow (or others) into full scrollable 1500px tall screens
  const timestamp = Date.now();
  
  // 1. Identify and separate frames
  const frameIds = ["v-scr1-frame", "v-scr2-frame", "v-scr3-frame"];
  
  // Let's check if the current layers contain these frames
  const hasVeridian = layers.some(l => frameIds.includes(l.id));
  
  if (!hasVeridian) {
    // If it's a different preset, we can still increase any frame's height to 1500px and shift any bottom navbar!
    return layers.map(layer => {
      if (layer.type === "frame") {
        return { ...layer, height: 1500 };
      }
      // If there's a bottom navbar in other presets, we can move it to the bottom
      if (layer.name.toLowerCase().includes("bottom navbar") || layer.name.toLowerCase().includes("bottom bar")) {
        return { ...layer, y: 1450 };
      }
      if (layer.parentId) {
        // Find parent frame
        const parent = layers.find(l => l.id === layer.parentId);
        if (parent && (layer.name.toLowerCase().includes("nav tab") || layer.name.toLowerCase().includes("menu"))) {
          if (layer.y > 480) {
            return { ...layer, y: layer.y + 940 }; // shift down
          }
        }
      }
      return layer;
    });
  }

  // If it's Veridian Flow, we will perform a high-fidelity manual full-scroll design transformation!
  const result: VectorLayer[] = [];

  // Filter out the old bottom navbars and related tab text so we can place them cleanly at the very bottom
  const cleanBaseLayers = layers.filter(l => {
    const isNavElement = 
      l.id.includes("-nav") || 
      l.name.includes("Bottom Navbar") || 
      l.name.includes("Nav Tab");
    return !isNavElement;
  });

  // Transform existing frames to height: 1500
  cleanBaseLayers.forEach(l => {
    if (frameIds.includes(l.id)) {
      result.push({
        ...l,
        height: 1500,
      });
    } else {
      result.push(l);
    }
  });

  // Now, let's inject rich, precise scrollable elements for each screen between y: 500 and y: 1400

  // ===================================================
  // SCREEN 1 EXTRA LAYERS: y: 500 to y: 1430
  // ===================================================
  const s1Id = "v-scr1-frame";
  
  // A. Savings Widget Summary Panel (y: 510 to 630)
  result.push({
    id: `s1-widget-bg-${timestamp}`,
    type: "rect",
    name: "Co2 Offset Summary Card",
    x: 65,
    y: 510,
    width: 230,
    height: 110,
    fill: "#FFFFFF",
    borderRadius: 16,
    stroke: "#DCFCE7",
    strokeWidth: 1,
    opacity: 1,
    parentId: s1Id,
  });
  result.push({
    id: `s1-widget-title-${timestamp}`,
    type: "text",
    name: "Widget Header Text",
    x: 80,
    y: 525,
    width: 200,
    height: 16,
    fill: "transparent",
    opacity: 1,
    text: "ENVIRONMENTAL IMPACT",
    fontSize: 9,
    fontWeight: "bold",
    color: "#166534",
    parentId: s1Id,
  });
  result.push({
    id: `s1-widget-value-${timestamp}`,
    type: "text",
    name: "Co2 Saved Value",
    x: 80,
    y: 545,
    width: 200,
    height: 24,
    fill: "transparent",
    opacity: 1,
    text: "482.5 kg CO2",
    fontSize: 18,
    fontWeight: "bold",
    color: "#0F291B",
    parentId: s1Id,
  });
  result.push({
    id: `s1-widget-sub-${timestamp}`,
    type: "text",
    name: "Co2 Saved Meta",
    x: 80,
    y: 575,
    width: 200,
    height: 14,
    fill: "transparent",
    opacity: 0.6,
    text: "Equivalent to 24 newly planted trees",
    fontSize: 9,
    fontWeight: "medium",
    color: "#166534",
    parentId: s1Id,
  });
  result.push({
    id: `s1-widget-badge-${timestamp}`,
    type: "rect",
    name: "Impact Badge",
    x: 80,
    y: 594,
    width: 90,
    height: 16,
    fill: "#10B981",
    borderRadius: 8,
    opacity: 1,
    parentId: s1Id,
  });
  result.push({
    id: `s1-widget-badge-txt-${timestamp}`,
    type: "text",
    name: "Impact Badge Text",
    x: 80,
    y: 597,
    width: 90,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: "LEADERBOARD #4",
    fontSize: 7,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    parentId: s1Id,
  });

  // B. Customer Testimonials / Expert Tips Carousel (y: 640 to 760)
  result.push({
    id: `s1-tips-bg-${timestamp}`,
    type: "rect",
    name: "Eco Tips Carousel Container",
    x: 65,
    y: 640,
    width: 230,
    height: 110,
    fill: "#065F46", // Deep Forest Green accent
    borderRadius: 16,
    opacity: 1,
    parentId: s1Id,
  });
  result.push({
    id: `s1-tips-title-${timestamp}`,
    type: "text",
    name: "Tips Carousel Header",
    x: 80,
    y: 655,
    width: 200,
    height: 16,
    fill: "transparent",
    opacity: 0.8,
    text: "WEEKLY SMART ENERGY TIP",
    fontSize: 8,
    fontWeight: "bold",
    color: "#A7F3D0",
    parentId: s1Id,
  });
  result.push({
    id: `s1-tips-body-${timestamp}`,
    type: "text",
    name: "Tips Carousel Quote Text",
    x: 80,
    y: 675,
    width: 200,
    height: 48,
    fill: "transparent",
    opacity: 1,
    text: "\"Lowering thermostat by just 2 degrees during 4-6 PM peak saves on average 14% on heating expenses this month.\"",
    fontSize: 9,
    fontWeight: "medium",
    color: "#FFFFFF",
    parentId: s1Id,
  });
  result.push({
    id: `s1-tips-author-${timestamp}`,
    type: "text",
    name: "Tips Author Label",
    x: 80,
    y: 728,
    width: 200,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "— Dr. Evelyn Carter, Green Energy Specialist",
    fontSize: 7,
    fontWeight: "bold",
    color: "#34D399",
    parentId: s1Id,
  });

  // C. Interactive Control & System Status Sliders (y: 770 to 920)
  result.push({
    id: `s1-sliders-bg-${timestamp}`,
    type: "rect",
    name: "System Control Panel Container",
    x: 65,
    y: 770,
    width: 230,
    height: 140,
    fill: "#FFFFFF",
    borderRadius: 16,
    stroke: "#DCFCE7",
    strokeWidth: 1,
    opacity: 1,
    parentId: s1Id,
  });
  result.push({
    id: `s1-sliders-title-${timestamp}`,
    type: "text",
    name: "Control Panel Header",
    x: 80,
    y: 785,
    width: 200,
    height: 16,
    fill: "transparent",
    opacity: 1,
    text: "LOAD SHEDDING SENSITIVITY",
    fontSize: 9,
    fontWeight: "bold",
    color: "#166534",
    parentId: s1Id,
  });
  // Slider 1: HVAC Dimming (80%)
  result.push({
    id: `s1-sl1-lbl-${timestamp}`,
    type: "text",
    name: "HVAC Slider Label",
    x: 80,
    y: 808,
    width: 200,
    height: 14,
    fill: "transparent",
    opacity: 0.75,
    text: "HVAC Power Cap (Active: 80%)",
    fontSize: 8,
    fontWeight: "bold",
    color: "#0F291B",
    parentId: s1Id,
  });
  result.push({
    id: `s1-sl1-bar-${timestamp}`,
    type: "rect",
    name: "HVAC Slider Track",
    x: 80,
    y: 824,
    width: 200,
    height: 6,
    fill: "#E2E8F0",
    borderRadius: 3,
    opacity: 1,
    parentId: s1Id,
  });
  result.push({
    id: `s1-sl1-fill-${timestamp}`,
    type: "rect",
    name: "HVAC Slider Progress",
    x: 80,
    y: 824,
    width: 160,
    height: 6,
    fill: "#10B981",
    borderRadius: 3,
    opacity: 1,
    parentId: s1Id,
  });
  result.push({
    id: `s1-sl1-knob-${timestamp}`,
    type: "circle",
    name: "HVAC Slider Knob",
    x: 235,
    y: 821,
    width: 12,
    height: 12,
    fill: "#065F46",
    opacity: 1,
    parentId: s1Id,
  });

  // Slider 2: EV Charge Speed (50%)
  result.push({
    id: `s1-sl2-lbl-${timestamp}`,
    type: "text",
    name: "EV Charge Slider Label",
    x: 80,
    y: 848,
    width: 200,
    height: 14,
    fill: "transparent",
    opacity: 0.75,
    text: "EV Smart Charge Speed (Current: 50%)",
    fontSize: 8,
    fontWeight: "bold",
    color: "#0F291B",
    parentId: s1Id,
  });
  result.push({
    id: `s1-sl2-bar-${timestamp}`,
    type: "rect",
    name: "EV Slider Track",
    x: 80,
    y: 864,
    width: 200,
    height: 6,
    fill: "#E2E8F0",
    borderRadius: 3,
    opacity: 1,
    parentId: s1Id,
  });
  result.push({
    id: `s1-sl2-fill-${timestamp}`,
    type: "rect",
    name: "EV Slider Progress",
    x: 80,
    y: 864,
    width: 100,
    height: 6,
    fill: "#10B981",
    borderRadius: 3,
    opacity: 1,
    parentId: s1Id,
  });
  result.push({
    id: `s1-sl2-knob-${timestamp}`,
    type: "circle",
    name: "EV Slider Knob",
    x: 175,
    y: 861,
    width: 12,
    height: 12,
    fill: "#065F46",
    opacity: 1,
    parentId: s1Id,
  });

  // D. Co2 Reduction Goals Grid (y: 930 to 1050)
  result.push({
    id: `s1-grid-bg-${timestamp}`,
    type: "rect",
    name: "System Grid Container",
    x: 65,
    y: 930,
    width: 230,
    height: 110,
    fill: "#FFFFFF",
    borderRadius: 16,
    stroke: "#DCFCE7",
    strokeWidth: 1,
    opacity: 1,
    parentId: s1Id,
  });
  result.push({
    id: `s1-grid-title-${timestamp}`,
    type: "text",
    name: "Grid Title Header",
    x: 80,
    y: 944,
    width: 200,
    height: 14,
    fill: "transparent",
    opacity: 1,
    text: "SMART NETWORK STATUS",
    fontSize: 9,
    fontWeight: "bold",
    color: "#166534",
    parentId: s1Id,
  });
  // Grid Item 1: Solar Generator
  result.push({
    id: `s1-grid-item1-${timestamp}`,
    type: "rect",
    name: "Solar Item Container",
    x: 80,
    y: 964,
    width: 95,
    height: 62,
    fill: "#F0FDF4",
    borderRadius: 8,
    opacity: 1,
    parentId: s1Id,
  });
  result.push({
    id: `s1-grid-item1-lbl-${timestamp}`,
    type: "text",
    name: "Solar Item Title",
    x: 86,
    y: 972,
    width: 83,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: "☀️ Solar Array",
    fontSize: 8,
    fontWeight: "bold",
    color: "#0F291B",
    parentId: s1Id,
  });
  result.push({
    id: `s1-grid-item1-val-${timestamp}`,
    type: "text",
    name: "Solar Item Value",
    x: 86,
    y: 988,
    width: 83,
    height: 14,
    fill: "transparent",
    opacity: 1,
    text: "+3.4 kW active",
    fontSize: 9,
    fontWeight: "bold",
    color: "#059669",
    parentId: s1Id,
  });
  result.push({
    id: `s1-grid-item1-sub-${timestamp}`,
    type: "text",
    name: "Solar Item Status",
    x: 86,
    y: 1006,
    width: 83,
    height: 12,
    fill: "transparent",
    opacity: 0.6,
    text: "100% operational",
    fontSize: 7,
    fontWeight: "semibold",
    color: "#166534",
    parentId: s1Id,
  });

  // Grid Item 2: Battery Storage
  result.push({
    id: `s1-grid-item2-${timestamp}`,
    type: "rect",
    name: "Battery Item Container",
    x: 185,
    y: 964,
    width: 95,
    height: 62,
    fill: "#F0FDF4",
    borderRadius: 8,
    opacity: 1,
    parentId: s1Id,
  });
  result.push({
    id: `s1-grid-item2-lbl-${timestamp}`,
    type: "text",
    name: "Battery Item Title",
    x: 191,
    y: 972,
    width: 83,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: "🔋 Tesla Powerwall",
    fontSize: 8,
    fontWeight: "bold",
    color: "#0F291B",
    parentId: s1Id,
  });
  result.push({
    id: `s1-grid-item2-val-${timestamp}`,
    type: "text",
    name: "Battery Item Value",
    x: 191,
    y: 988,
    width: 83,
    height: 14,
    fill: "transparent",
    opacity: 1,
    text: "84% Charged",
    fontSize: 9,
    fontWeight: "bold",
    color: "#059669",
    parentId: s1Id,
  });
  result.push({
    id: `s1-grid-item2-sub-${timestamp}`,
    type: "text",
    name: "Battery Item Status",
    x: 191,
    y: 1006,
    width: 83,
    height: 12,
    fill: "transparent",
    opacity: 0.6,
    text: "Supplying HVAC",
    fontSize: 7,
    fontWeight: "semibold",
    color: "#166534",
    parentId: s1Id,
  });

  // E. Dynamic Smart Home News & Blog Cards (y: 1060 to 1210)
  result.push({
    id: `s1-news-bg-${timestamp}`,
    type: "rect",
    name: "Co2 Reductions Container",
    x: 65,
    y: 1060,
    width: 230,
    height: 130,
    fill: "#FFFFFF",
    borderRadius: 16,
    stroke: "#DCFCE7",
    strokeWidth: 1,
    opacity: 1,
    parentId: s1Id,
  });
  result.push({
    id: `s1-news-title-${timestamp}`,
    type: "text",
    name: "Reductions Container Title",
    x: 80,
    y: 1074,
    width: 200,
    height: 14,
    fill: "transparent",
    opacity: 1,
    text: "LATEST SUSTAINABILITY UPDATES",
    fontSize: 9,
    fontWeight: "bold",
    color: "#166534",
    parentId: s1Id,
  });
  result.push({
    id: `s1-news-item1-img-${timestamp}`,
    type: "rect",
    name: "Sustain Image Backdrop",
    x: 80,
    y: 1094,
    width: 50,
    height: 40,
    fill: "#065F46",
    borderRadius: 6,
    opacity: 1,
    imageUrl: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=200&auto=format&fit=crop&q=80",
    parentId: s1Id,
  });
  result.push({
    id: `s1-news-item1-txt-${timestamp}`,
    type: "text",
    name: "Sustain Title Header",
    x: 140,
    y: 1094,
    width: 140,
    height: 25,
    fill: "transparent",
    opacity: 1,
    text: "Community Smart Grid Pilot Launches in Portland Area",
    fontSize: 8,
    fontWeight: "bold",
    color: "#0F291B",
    parentId: s1Id,
  });
  result.push({
    id: `s1-news-item1-sub-${timestamp}`,
    type: "text",
    name: "Sustain Publish Date",
    x: 140,
    y: 1124,
    width: 140,
    height: 12,
    fill: "transparent",
    opacity: 0.5,
    text: "Published 2 days ago • Eco Journal",
    fontSize: 7,
    fontWeight: "medium",
    color: "#166534",
    parentId: s1Id,
  });
  
  result.push({
    id: `s1-news-item2-img-${timestamp}`,
    type: "rect",
    name: "Grid Image Backdrop",
    x: 80,
    y: 1144,
    width: 50,
    height: 36,
    fill: "#065F46",
    borderRadius: 6,
    opacity: 1,
    imageUrl: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=200&auto=format&fit=crop&q=80",
    parentId: s1Id,
  });
  result.push({
    id: `s1-news-item2-txt-${timestamp}`,
    type: "text",
    name: "Grid Article Header",
    x: 140,
    y: 1144,
    width: 140,
    height: 16,
    fill: "transparent",
    opacity: 1,
    text: "Understanding Peak and Off-Peak Electricity Tariffs",
    fontSize: 8,
    fontWeight: "bold",
    color: "#0F291B",
    parentId: s1Id,
  });
  result.push({
    id: `s1-news-item2-sub-${timestamp}`,
    type: "text",
    name: "Grid Publish Date",
    x: 140,
    y: 1164,
    width: 140,
    height: 12,
    fill: "transparent",
    opacity: 0.5,
    text: "Published 1 week ago • Guides",
    fontSize: 7,
    fontWeight: "medium",
    color: "#166534",
    parentId: s1Id,
  });

  // F. STUNNING FOOTER BLOCK: Solid Deep Slate/Black Footer (y: 1210 to 1430)
  result.push({
    id: `s1-footer-bg-${timestamp}`,
    type: "rect",
    name: "Solid Deep Footer Canvas",
    x: 50,
    y: 1210,
    width: 260,
    height: 220,
    fill: "#111420", // Premium luxury deep charcoal black
    borderRadius: 0,
    opacity: 1,
    parentId: s1Id,
  });
  result.push({
    id: `s1-footer-logo-${timestamp}`,
    type: "text",
    name: "Footer Logo Specimen",
    x: 65,
    y: 1235,
    width: 230,
    height: 16,
    fill: "transparent",
    opacity: 1,
    text: "VERIDIAN SYSTEMS",
    fontSize: 10,
    fontWeight: "bold",
    color: "#10B981", // Brand Primary Highlight
    parentId: s1Id,
  });
  result.push({
    id: `s1-footer-tagline-${timestamp}`,
    type: "text",
    name: "Footer Tagline",
    x: 65,
    y: 1254,
    width: 230,
    height: 14,
    fill: "transparent",
    opacity: 0.5,
    text: "Autonomous energy monitoring and grid integration",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    parentId: s1Id,
  });
  
  // Footer Columns Mockup
  result.push({
    id: `s1-footer-col1-hdr-${timestamp}`,
    type: "text",
    name: "Footer Product Links Header",
    x: 65,
    y: 1282,
    width: 70,
    height: 12,
    fill: "transparent",
    opacity: 0.4,
    text: "PRODUCT",
    fontSize: 6,
    fontWeight: "bold",
    color: "#FFFFFF",
    parentId: s1Id,
  });
  result.push({
    id: `s1-footer-col1-l1-${timestamp}`,
    type: "text",
    name: "Footer Link Product 1",
    x: 65,
    y: 1298,
    width: 70,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "Dashboard v2",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    parentId: s1Id,
  });
  result.push({
    id: `s1-footer-col1-l2-${timestamp}`,
    type: "text",
    name: "Footer Link Product 2",
    x: 65,
    y: 1312,
    width: 70,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "Integrations",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    parentId: s1Id,
  });
  result.push({
    id: `s1-footer-col1-l3-${timestamp}`,
    type: "text",
    name: "Footer Link Product 3",
    x: 65,
    y: 1326,
    width: 70,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "Hardware Kit",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    parentId: s1Id,
  });

  result.push({
    id: `s1-footer-col2-hdr-${timestamp}`,
    type: "text",
    name: "Footer Legal Links Header",
    x: 145,
    y: 1282,
    width: 70,
    height: 12,
    fill: "transparent",
    opacity: 0.4,
    text: "RESOURCES",
    fontSize: 6,
    fontWeight: "bold",
    color: "#FFFFFF",
    parentId: s1Id,
  });
  result.push({
    id: `s1-footer-col2-l1-${timestamp}`,
    type: "text",
    name: "Footer Link Res 1",
    x: 145,
    y: 1298,
    width: 70,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "Eco Blog",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    parentId: s1Id,
  });
  result.push({
    id: `s1-footer-col2-l2-${timestamp}`,
    type: "text",
    name: "Footer Link Res 2",
    x: 145,
    y: 1312,
    width: 70,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "Tariff Guides",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    parentId: s1Id,
  });
  result.push({
    id: `s1-footer-col2-l3-${timestamp}`,
    type: "text",
    name: "Footer Link Res 3",
    x: 145,
    y: 1326,
    width: 70,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "Developer API",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    parentId: s1Id,
  });

  result.push({
    id: `s1-footer-col3-hdr-${timestamp}`,
    type: "text",
    name: "Footer Company Links Header",
    x: 225,
    y: 1282,
    width: 70,
    height: 12,
    fill: "transparent",
    opacity: 0.4,
    text: "LEGAL",
    fontSize: 6,
    fontWeight: "bold",
    color: "#FFFFFF",
    parentId: s1Id,
  });
  result.push({
    id: `s1-footer-col3-l1-${timestamp}`,
    type: "text",
    name: "Footer Link Leg 1",
    x: 225,
    y: 1298,
    width: 70,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "Privacy Policy",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    parentId: s1Id,
  });
  result.push({
    id: `s1-footer-col3-l2-${timestamp}`,
    type: "text",
    name: "Footer Link Leg 2",
    x: 225,
    y: 1312,
    width: 70,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "Terms of Use",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    parentId: s1Id,
  });
  result.push({
    id: `s1-footer-col3-l3-${timestamp}`,
    type: "text",
    name: "Footer Link Leg 3",
    x: 225,
    y: 1326,
    width: 70,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "GDPR Consent",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    parentId: s1Id,
  });

  // Footer Divider and Copyright
  result.push({
    id: `s1-footer-divider-${timestamp}`,
    type: "rect",
    name: "Footer Inner Divider",
    x: 65,
    y: 1354,
    width: 230,
    height: 1,
    fill: "#1F2937",
    opacity: 1,
    parentId: s1Id,
  });
  result.push({
    id: `s1-footer-copy-${timestamp}`,
    type: "text",
    name: "Footer Fine Print Label",
    x: 65,
    y: 1370,
    width: 230,
    height: 12,
    fill: "transparent",
    opacity: 0.45,
    text: "© 2026 Veridian Ltd. Designed and simulated with elite standard. Made in Portland.",
    fontSize: 6,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    parentId: s1Id,
  });


  // ===================================================
  // SCREEN 2 EXTRA LAYERS: y: 500 to y: 1430
  // ===================================================
  const s2Id = "v-scr2-frame";
  
  // A. Detailed Hourly Breakdowns (y: 510 to 650)
  result.push({
    id: `s2-hour-bg-${timestamp}`,
    type: "rect",
    name: "Hourly Usage Analysis Container",
    x: 365,
    y: 510,
    width: 230,
    height: 130,
    fill: "#FFFFFF",
    borderRadius: 16,
    stroke: "#DCFCE7",
    strokeWidth: 1,
    opacity: 1,
    parentId: s2Id,
  });
  result.push({
    id: `s2-hour-title-${timestamp}`,
    type: "text",
    name: "Hourly Usage Title",
    x: 380,
    y: 524,
    width: 200,
    height: 14,
    fill: "transparent",
    opacity: 1,
    text: "HOURLY DETAILED CONSUMPTION",
    fontSize: 9,
    fontWeight: "bold",
    color: "#166534",
    parentId: s2Id,
  });
  // Mini charts inside - representing hourly bars
  const hours = ["12 PM", "2 PM", "4 PM", "6 PM", "8 PM", "10 PM"];
  const heights = [28, 38, 70, 85, 45, 25]; // Peak during 4PM-6PM
  hours.forEach((hr, idx) => {
    const barX = 390 + idx * 30;
    const barH = heights[idx];
    const barY = 615 - barH;
    result.push({
      id: `s2-bar-${idx}-${timestamp}`,
      type: "rect",
      name: `Hourly Bar ${hr}`,
      x: barX,
      y: barY,
      width: 14,
      height: barH,
      fill: idx === 2 || idx === 3 ? "#EF4444" : "#10B981", // red during peak, eco green otherwise
      borderRadius: 3,
      opacity: 1,
      parentId: s2Id,
    });
    result.push({
      id: `s2-bar-lbl-${idx}-${timestamp}`,
      type: "text",
      name: `Hourly Label ${hr}`,
      x: barX - 6,
      y: 622,
      width: 26,
      height: 10,
      fill: "transparent",
      opacity: 0.6,
      text: hr,
      fontSize: 6,
      fontWeight: "bold",
      color: "#166534",
      textAlign: "center",
      parentId: s2Id,
    });
  });

  // B. Weekly/Monthly Savings Leaderboard Section (y: 660 to 780)
  result.push({
    id: `s2-leader-bg-${timestamp}`,
    type: "rect",
    name: "Energy Community Board Container",
    x: 365,
    y: 660,
    width: 230,
    height: 130,
    fill: "#FFFFFF",
    borderRadius: 16,
    stroke: "#DCFCE7",
    strokeWidth: 1,
    opacity: 1,
    parentId: s2Id,
  });
  result.push({
    id: `s2-leader-title-${timestamp}`,
    type: "text",
    name: "Leaderboard Header",
    x: 380,
    y: 674,
    width: 200,
    height: 14,
    fill: "transparent",
    opacity: 1,
    text: "COMMUNITY NEIGHBORHOOD STANDING",
    fontSize: 9,
    fontWeight: "bold",
    color: "#166534",
    parentId: s2Id,
  });
  // Rank lists
  const standing = [
    { rank: "1st", name: "The Miller House", kwh: "8.2 kWh", col: "#065F46" },
    { rank: "2nd", name: "Greenfield Apts", kwh: "10.4 kWh", col: "#0F291B" },
    { rank: "3rd", name: "Suite 412 (You)", kwh: "12.4 kWh", col: "#10B981" },
  ];
  standing.forEach((st, idx) => {
    const rowY = 698 + idx * 26;
    result.push({
      id: `s2-rank-bg-${idx}-${timestamp}`,
      type: "rect",
      name: `Rank Row Backdrop ${idx}`,
      x: 380,
      y: rowY,
      width: 200,
      height: 22,
      fill: idx === 2 ? "#ECFDF5" : "#FAFDFB",
      borderRadius: 4,
      opacity: 1,
      parentId: s2Id,
    });
    result.push({
      id: `s2-rank-num-${idx}-${timestamp}`,
      type: "text",
      name: `Rank Row Num ${idx}`,
      x: 386,
      y: rowY + 5,
      width: 24,
      height: 12,
      fill: "transparent",
      opacity: 1,
      text: st.rank,
      fontSize: 8,
      fontWeight: "bold",
      color: st.col,
      parentId: s2Id,
    });
    result.push({
      id: `s2-rank-name-${idx}-${timestamp}`,
      type: "text",
      name: `Rank Row Name ${idx}`,
      x: 416,
      y: rowY + 5,
      width: 100,
      height: 12,
      fill: "transparent",
      opacity: 1,
      text: st.name,
      fontSize: 8,
      fontWeight: "semibold",
      color: "#1F2937",
      parentId: s2Id,
    });
    result.push({
      id: `s2-rank-val-${idx}-${timestamp}`,
      type: "text",
      name: `Rank Row Value ${idx}`,
      x: 520,
      y: rowY + 5,
      width: 50,
      height: 12,
      fill: "transparent",
      opacity: 1,
      text: st.kwh,
      fontSize: 8,
      fontWeight: "bold",
      color: st.col,
      textAlign: "right",
      parentId: s2Id,
    });
  });

  // C. Interactive Savings Estimator slider (y: 800 to 950)
  result.push({
    id: `s2-est-bg-${timestamp}`,
    type: "rect",
    name: "Savings Target Estimation Container",
    x: 365,
    y: 800,
    width: 230,
    height: 140,
    fill: "#FFFFFF",
    borderRadius: 16,
    stroke: "#DCFCE7",
    strokeWidth: 1,
    opacity: 1,
    parentId: s2Id,
  });
  result.push({
    id: `s2-est-title-${timestamp}`,
    type: "text",
    name: "Estimator Header",
    x: 380,
    y: 814,
    width: 200,
    height: 14,
    fill: "transparent",
    opacity: 1,
    text: "SAVINGS GOAL SIMULATOR",
    fontSize: 9,
    fontWeight: "bold",
    color: "#166534",
    parentId: s2Id,
  });
  result.push({
    id: `s2-est-desc-${timestamp}`,
    type: "text",
    name: "Estimator Body",
    x: 380,
    y: 832,
    width: 200,
    height: 28,
    fill: "transparent",
    opacity: 0.8,
    text: "Simulate monthly bill impact by altering your daily green target cutoff value",
    fontSize: 8,
    fontWeight: "medium",
    color: "#4B5563",
    parentId: s2Id,
  });
  // Estimates slider mockup
  result.push({
    id: `s2-est-bar-${timestamp}`,
    type: "rect",
    name: "Estimates Slider Track",
    x: 380,
    y: 875,
    width: 200,
    height: 6,
    fill: "#E2E8F0",
    borderRadius: 3,
    opacity: 1,
    parentId: s2Id,
  });
  result.push({
    id: `s2-est-bar-fill-${timestamp}`,
    type: "rect",
    name: "Estimates Slider Progress",
    x: 380,
    y: 875,
    width: 140,
    height: 6,
    fill: "#10B981",
    borderRadius: 3,
    opacity: 1,
    parentId: s2Id,
  });
  result.push({
    id: `s2-est-knob-${timestamp}`,
    type: "circle",
    name: "Estimates Slider Knob",
    x: 515,
    y: 872,
    width: 12,
    height: 12,
    fill: "#065F46",
    opacity: 1,
    parentId: s2Id,
  });
  result.push({
    id: `s2-est-val-${timestamp}`,
    type: "text",
    name: "Estimates Slider Output",
    x: 380,
    y: 896,
    width: 200,
    height: 18,
    fill: "transparent",
    opacity: 1,
    text: "Green Threshold: 15 kWh • Saves $42.50/mo",
    fontSize: 9,
    fontWeight: "bold",
    color: "#059669",
    parentId: s2Id,
  });

  // D. Detailed Analytics Logs & Device Reports (y: 955 to 1210)
  result.push({
    id: `s2-log-bg-${timestamp}`,
    type: "rect",
    name: "System Log Container",
    x: 365,
    y: 955,
    width: 230,
    height: 235,
    fill: "#FFFFFF",
    borderRadius: 16,
    stroke: "#DCFCE7",
    strokeWidth: 1,
    opacity: 1,
    parentId: s2Id,
  });
  result.push({
    id: `s2-log-title-${timestamp}`,
    type: "text",
    name: "Log Title Header",
    x: 380,
    y: 970,
    width: 200,
    height: 14,
    fill: "transparent",
    opacity: 1,
    text: "DETAILED APPLIANCE REPORT LOGS",
    fontSize: 9,
    fontWeight: "bold",
    color: "#166534",
    parentId: s2Id,
  });
  
  const reportLogs = [
    { dev: "Smart HVAC Heating Cycles", val: "3.2 kWh today", pct: "-12% vs yesterday", col: "#10B981" },
    { dev: "EV Level 2 Fast Charging", val: "6.8 kWh today", pct: "-4% vs yesterday", col: "#10B981" },
    { dev: "Smart Water Heater Loop", val: "1.4 kWh today", pct: "+2% vs yesterday", col: "#EF4444" },
    { dev: "Kitchen & Lighting Circuits", val: "0.8 kWh today", pct: "-25% vs yesterday", col: "#10B981" },
    { dev: "Home Server & Network Lab", val: "0.2 kWh today", pct: "Unchanged", col: "#6B7280" },
  ];
  reportLogs.forEach((log, idx) => {
    const logY = 998 + idx * 36;
    // Tiny Divider
    if (idx > 0) {
      result.push({
        id: `s2-log-div-${idx}-${timestamp}`,
        type: "rect",
        name: `Log Divider Line ${idx}`,
        x: 380,
        y: logY - 4,
        width: 200,
        height: 1,
        fill: "#F3F4F6",
        opacity: 1,
        parentId: s2Id,
      });
    }
    result.push({
      id: `s2-log-dev-${idx}-${timestamp}`,
      type: "text",
      name: `Log Item Dev ${idx}`,
      x: 380,
      y: logY,
      width: 140,
      height: 12,
      fill: "transparent",
      opacity: 1,
      text: log.dev,
      fontSize: 8,
      fontWeight: "bold",
      color: "#111827",
      parentId: s2Id,
    });
    result.push({
      id: `s2-log-val-${idx}-${timestamp}`,
      type: "text",
      name: `Log Item Val ${idx}`,
      x: 380,
      y: logY + 12,
      width: 100,
      height: 12,
      fill: "transparent",
      opacity: 0.6,
      text: log.val,
      fontSize: 7,
      fontWeight: "semibold",
      color: "#166534",
      parentId: s2Id,
    });
    result.push({
      id: `s2-log-pct-${idx}-${timestamp}`,
      type: "text",
      name: `Log Item Pct ${idx}`,
      x: 480,
      y: logY + 6,
      width: 100,
      height: 12,
      fill: "transparent",
      opacity: 1,
      text: log.pct,
      fontSize: 7,
      fontWeight: "bold",
      color: log.col,
      textAlign: "right",
      parentId: s2Id,
    });
  });

  // E. Solid dark footer on Screen 2
  result.push({
    id: `s2-footer-bg-${timestamp}`,
    type: "rect",
    name: "Solid Deep Footer Canvas",
    x: 350,
    y: 1210,
    width: 260,
    height: 220,
    fill: "#111420",
    borderRadius: 0,
    opacity: 1,
    parentId: s2Id,
  });
  result.push({
    id: `s2-footer-logo-${timestamp}`,
    type: "text",
    name: "Footer Logo Specimen",
    x: 365,
    y: 1235,
    width: 230,
    height: 16,
    fill: "transparent",
    opacity: 1,
    text: "VERIDIAN ECO",
    fontSize: 10,
    fontWeight: "bold",
    color: "#10B981",
    parentId: s2Id,
  });
  result.push({
    id: `s2-footer-tagline-${timestamp}`,
    type: "text",
    name: "Footer Tagline",
    x: 365,
    y: 1254,
    width: 230,
    height: 14,
    fill: "transparent",
    opacity: 0.5,
    text: "Continuous smart-grid telemetries and automated dispatch",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    parentId: s2Id,
  });
  // Footer links s2
  result.push({
    id: `s2-footer-l1-${timestamp}`,
    type: "text",
    name: "Footer Link Product 1",
    x: 365,
    y: 1286,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "• Advanced Analytics",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    parentId: s2Id,
  });
  result.push({
    id: `s2-footer-l2-${timestamp}`,
    type: "text",
    name: "Footer Link Product 2",
    x: 365,
    y: 1302,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "• Tariff Scheduling",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    parentId: s2Id,
  });
  result.push({
    id: `s2-footer-l3-${timestamp}`,
    type: "text",
    name: "Footer Link Product 3",
    x: 365,
    y: 1318,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "• API Webhooks",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    parentId: s2Id,
  });
  result.push({
    id: `s2-footer-l4-${timestamp}`,
    type: "text",
    name: "Footer Link Product 4",
    x: 365,
    y: 1334,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "• Export CSV/JSON",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    parentId: s2Id,
  });
  // legal links right side s2
  result.push({
    id: `s2-footer-r1-${timestamp}`,
    type: "text",
    name: "Footer Link Legal 1",
    x: 485,
    y: 1286,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "• Security Auditing",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    textAlign: "right",
    parentId: s2Id,
  });
  result.push({
    id: `s2-footer-r2-${timestamp}`,
    type: "text",
    name: "Footer Link Legal 2",
    x: 485,
    y: 1302,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "• Privacy Controls",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    textAlign: "right",
    parentId: s2Id,
  });
  result.push({
    id: `s2-footer-r3-${timestamp}`,
    type: "text",
    name: "Footer Link Legal 3",
    x: 485,
    y: 1318,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "• Grid SLA Agreement",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    textAlign: "right",
    parentId: s2Id,
  });
  result.push({
    id: `s2-footer-r4-${timestamp}`,
    type: "text",
    name: "Footer Link Legal 4",
    x: 485,
    y: 1334,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "• Contact Support",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    textAlign: "right",
    parentId: s2Id,
  });
  result.push({
    id: `s2-footer-divider-${timestamp}`,
    type: "rect",
    name: "Footer Inner Divider",
    x: 365,
    y: 1354,
    width: 230,
    height: 1,
    fill: "#1F2937",
    opacity: 1,
    parentId: s2Id,
  });
  result.push({
    id: `s2-footer-copy-${timestamp}`,
    type: "text",
    name: "Footer Fine Print Label",
    x: 365,
    y: 1370,
    width: 230,
    height: 12,
    fill: "transparent",
    opacity: 0.45,
    text: "© 2026 Veridian Ltd. Continuous performance monitoring. Standard compliant.",
    fontSize: 6,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    parentId: s2Id,
  });


  // ===================================================
  // SCREEN 3 EXTRA LAYERS: y: 500 to y: 1430
  // ===================================================
  const s3Id = "v-scr3-frame";
  
  // A. Automation Rule Builder Card / Form Panel (y: 510 to 650)
  result.push({
    id: `s3-form-bg-${timestamp}`,
    type: "rect",
    name: "Rule Generation Input Form",
    x: 665,
    y: 510,
    width: 230,
    height: 135,
    fill: "#FFFFFF",
    borderRadius: 16,
    stroke: "#DCFCE7",
    strokeWidth: 1,
    opacity: 1,
    parentId: s3Id,
  });
  result.push({
    id: `s3-form-title-${timestamp}`,
    type: "text",
    name: "Form Panel Header",
    x: 680,
    y: 524,
    width: 200,
    height: 14,
    fill: "transparent",
    opacity: 1,
    text: "CREATE NEW AUTOMATION RULE",
    fontSize: 9,
    fontWeight: "bold",
    color: "#166534",
    parentId: s3Id,
  });
  // Dropdown / Form fields mockup
  result.push({
    id: `s3-form-field1-${timestamp}`,
    type: "rect",
    name: "Form Dropdown Trigger Trigger",
    x: 680,
    y: 544,
    width: 200,
    height: 24,
    fill: "#F9FAFB",
    borderRadius: 6,
    stroke: "#E5E7EB",
    strokeWidth: 1,
    opacity: 1,
    parentId: s3Id,
  });
  result.push({
    id: `s3-form-field1-txt-${timestamp}`,
    type: "text",
    name: "Form Dropdown Value Trigger",
    x: 688,
    y: 550,
    width: 180,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: "IF: Grid Tariff increases past $0.32/kWh",
    fontSize: 8,
    fontWeight: "semibold",
    color: "#374151",
    parentId: s3Id,
  });
  
  result.push({
    id: `s3-form-field2-${timestamp}`,
    type: "rect",
    name: "Form Dropdown Action Action",
    x: 680,
    y: 576,
    width: 200,
    height: 24,
    fill: "#F9FAFB",
    borderRadius: 6,
    stroke: "#E5E7EB",
    strokeWidth: 1,
    opacity: 1,
    parentId: s3Id,
  });
  result.push({
    id: `s3-form-field2-txt-${timestamp}`,
    type: "text",
    name: "Form Dropdown Value Action",
    x: 688,
    y: 582,
    width: 180,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: "THEN: Throttle Smart HVAC to 50%",
    fontSize: 8,
    fontWeight: "semibold",
    color: "#374151",
    parentId: s3Id,
  });
  // Submit Rule Button
  result.push({
    id: `s3-form-btn-${timestamp}`,
    type: "rect",
    name: "Form Submit Button Button",
    x: 680,
    y: 608,
    width: 200,
    height: 24,
    fill: "#10B981",
    borderRadius: 6,
    opacity: 1,
    parentId: s3Id,
  });
  result.push({
    id: `s3-form-btn-txt-${timestamp}`,
    type: "text",
    name: "Form Submit Button Label",
    x: 680,
    y: 614,
    width: 200,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: "ADD ACTIVE AUTOMATION RULE",
    fontSize: 8,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    parentId: s3Id,
  });

  // B. Scheduled Devices Calendar view (y: 655 to 785)
  result.push({
    id: `s3-cal-bg-${timestamp}`,
    type: "rect",
    name: "Smart Calendar Container",
    x: 665,
    y: 655,
    width: 230,
    height: 130,
    fill: "#FFFFFF",
    borderRadius: 16,
    stroke: "#DCFCE7",
    strokeWidth: 1,
    opacity: 1,
    parentId: s3Id,
  });
  result.push({
    id: `s3-cal-title-${timestamp}`,
    type: "text",
    name: "Smart Calendar Header",
    x: 680,
    y: 669,
    width: 200,
    height: 14,
    fill: "transparent",
    opacity: 1,
    text: "WEEKLY DEVICE TIMELINE SCHEDULE",
    fontSize: 9,
    fontWeight: "bold",
    color: "#166534",
    parentId: s3Id,
  });
  // Render mini grid of days of week
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  days.forEach((day, idx) => {
    const dX = 678 + idx * 30;
    const isToday = idx === 2; // Wed is active
    result.push({
      id: `s3-day-bg-${idx}-${timestamp}`,
      type: "rect",
      name: `Calendar Day Box ${day}`,
      x: dX,
      y: 692,
      width: 24,
      height: 34,
      fill: isToday ? "#10B981" : "#FAFDFB",
      borderRadius: 4,
      stroke: isToday ? "none" : "#E5E7EB",
      strokeWidth: isToday ? 0 : 1,
      opacity: 1,
      parentId: s3Id,
    });
    result.push({
      id: `s3-day-txt-${idx}-${timestamp}`,
      type: "text",
      name: `Calendar Day Name ${day}`,
      x: dX - 3,
      y: 697,
      width: 30,
      height: 10,
      fill: "transparent",
      opacity: 1,
      text: day,
      fontSize: 7,
      fontWeight: "bold",
      color: isToday ? "#FFFFFF" : "#4B5563",
      textAlign: "center",
      parentId: s3Id,
    });
    result.push({
      id: `s3-day-num-${idx}-${timestamp}`,
      type: "text",
      name: `Calendar Day Number ${day}`,
      x: dX - 3,
      y: 711,
      width: 30,
      height: 12,
      fill: "transparent",
      opacity: 1,
      text: String(14 + idx),
      fontSize: 8,
      fontWeight: "bold",
      color: isToday ? "#FFFFFF" : "#111827",
      textAlign: "center",
      parentId: s3Id,
    });
  });
  result.push({
    id: `s3-cal-foot-${timestamp}`,
    type: "text",
    name: "Smart Calendar Status Footer",
    x: 680,
    y: 752,
    width: 200,
    height: 14,
    fill: "transparent",
    opacity: 0.75,
    text: "💡 Next scheduled event: EV Charging at 11:00 PM",
    fontSize: 8,
    fontWeight: "bold",
    color: "#059669",
    parentId: s3Id,
  });

  // C. Active Device Groups Switchboard (y: 795 to 925)
  result.push({
    id: `s3-switch-bg-${timestamp}`,
    type: "rect",
    name: "Interactive Switchboard Container",
    x: 665,
    y: 795,
    width: 230,
    height: 130,
    fill: "#FFFFFF",
    borderRadius: 16,
    stroke: "#DCFCE7",
    strokeWidth: 1,
    opacity: 1,
    parentId: s3Id,
  });
  result.push({
    id: `s3-switch-title-${timestamp}`,
    type: "text",
    name: "Switchboard Header",
    x: 680,
    y: 809,
    width: 200,
    height: 14,
    fill: "transparent",
    opacity: 1,
    text: "DIRECT DEVICE TOGGLES",
    fontSize: 9,
    fontWeight: "bold",
    color: "#166534",
    parentId: s3Id,
  });
  
  const devices = [
    { name: "Living Room HVAC Control", active: true },
    { name: "Master Suite Heating", active: false },
    { name: "Garage Smart Charger", active: true },
  ];
  devices.forEach((dev, idx) => {
    const devY = 832 + idx * 28;
    result.push({
      id: `s3-dev-name-${idx}-${timestamp}`,
      type: "text",
      name: `Switchboard Dev Name ${idx}`,
      x: 680,
      y: devY + 2,
      width: 140,
      height: 14,
      fill: "transparent",
      opacity: 1,
      text: dev.name,
      fontSize: 8,
      fontWeight: "semibold",
      color: "#1F2937",
      parentId: s3Id,
    });
    // Toggle Pill
    result.push({
      id: `s3-dev-pill-${idx}-${timestamp}`,
      type: "rect",
      name: `Switchboard Dev Toggle Pill ${idx}`,
      x: 840,
      y: devY,
      width: 32,
      height: 16,
      fill: dev.active ? "#10B981" : "#E5E7EB",
      borderRadius: 8,
      opacity: 1,
      parentId: s3Id,
    });
    // Toggle Knob
    result.push({
      id: `s3-dev-knob-${idx}-${timestamp}`,
      type: "circle",
      name: `Switchboard Dev Toggle Knob ${idx}`,
      x: dev.active ? 856 : 842,
      y: devY + 2,
      width: 12,
      height: 12,
      fill: "#FFFFFF",
      opacity: 1,
      parentId: s3Id,
    });
  });

  // D. System Integration Suggestions & Recommendations (y: 935 to 1065)
  result.push({
    id: `s3-rec-bg-${timestamp}`,
    type: "rect",
    name: "System Suggestions Container",
    x: 665,
    y: 935,
    width: 230,
    height: 110,
    fill: "#FFFFFF",
    borderRadius: 16,
    stroke: "#DCFCE7",
    strokeWidth: 1,
    opacity: 1,
    parentId: s3Id,
  });
  result.push({
    id: `s3-rec-title-${timestamp}`,
    type: "text",
    name: "Suggestions Title",
    x: 680,
    y: 949,
    width: 200,
    height: 14,
    fill: "transparent",
    opacity: 1,
    text: "GREEN SAVINGS RECOMENDATIONS",
    fontSize: 9,
    fontWeight: "bold",
    color: "#166534",
    parentId: s3Id,
  });
  result.push({
    id: `s3-rec-txt1-${timestamp}`,
    type: "text",
    name: "Suggestion Item 1",
    x: 680,
    y: 972,
    width: 200,
    height: 24,
    fill: "transparent",
    opacity: 1,
    text: "• Turn on Smart Pre-cooling from 2:00 PM to avoid expensive peak demand pricing",
    fontSize: 8,
    fontWeight: "medium",
    color: "#374151",
    parentId: s3Id,
  });
  result.push({
    id: `s3-rec-txt2-${timestamp}`,
    type: "text",
    name: "Suggestion Item 2",
    x: 680,
    y: 1004,
    width: 200,
    height: 24,
    fill: "transparent",
    opacity: 1,
    text: "• Restrict Pool Pump schedule during high load hours to save up to $15.50/mo",
    fontSize: 8,
    fontWeight: "medium",
    color: "#374151",
    parentId: s3Id,
  });

  // E. Smart Diagnostics / Device health stats (y: 1075 to 1195)
  result.push({
    id: `s3-diag-bg-${timestamp}`,
    type: "rect",
    name: "Device Diagnostics Container",
    x: 665,
    y: 1075,
    width: 230,
    height: 115,
    fill: "#FFFFFF",
    borderRadius: 16,
    stroke: "#DCFCE7",
    strokeWidth: 1,
    opacity: 1,
    parentId: s3Id,
  });
  result.push({
    id: `s3-diag-title-${timestamp}`,
    type: "text",
    name: "Diagnostics Header",
    x: 680,
    y: 1089,
    width: 200,
    height: 14,
    fill: "transparent",
    opacity: 1,
    text: "SMART DEVICE DIAGNOSTIC INTEGRATION",
    fontSize: 9,
    fontWeight: "bold",
    color: "#166534",
    parentId: s3Id,
  });
  // Progress indicators
  result.push({
    id: `s3-diag-p1-lbl-${timestamp}`,
    type: "text",
    name: "Diag Metric 1 Name",
    x: 680,
    y: 1111,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.8,
    text: "API Handshake ping",
    fontSize: 7,
    fontWeight: "bold",
    color: "#111827",
    parentId: s3Id,
  });
  result.push({
    id: `s3-diag-p1-val-${timestamp}`,
    type: "text",
    name: "Diag Metric 1 Value",
    x: 780,
    y: 1111,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: "Excellent (14ms)",
    fontSize: 7,
    fontWeight: "bold",
    color: "#10B981",
    textAlign: "right",
    parentId: s3Id,
  });
  
  result.push({
    id: `s3-diag-p2-lbl-${timestamp}`,
    type: "text",
    name: "Diag Metric 2 Name",
    x: 680,
    y: 1129,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.8,
    text: "Grid Sync Status",
    fontSize: 7,
    fontWeight: "bold",
    color: "#111827",
    parentId: s3Id,
  });
  result.push({
    id: `s3-diag-p2-val-${timestamp}`,
    type: "text",
    name: "Diag Metric 2 Value",
    x: 780,
    y: 1129,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: "Synchronized",
    fontSize: 7,
    fontWeight: "bold",
    color: "#10B981",
    textAlign: "right",
    parentId: s3Id,
  });

  result.push({
    id: `s3-diag-p3-lbl-${timestamp}`,
    type: "text",
    name: "Diag Metric 3 Name",
    x: 680,
    y: 1147,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.8,
    text: "Firmware version",
    fontSize: 7,
    fontWeight: "bold",
    color: "#111827",
    parentId: s3Id,
  });
  result.push({
    id: `s3-diag-p3-val-${timestamp}`,
    type: "text",
    name: "Diag Metric 3 Value",
    x: 780,
    y: 1147,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 1,
    text: "v4.12.5-GreenOS",
    fontSize: 7,
    fontWeight: "bold",
    color: "#6B7280",
    textAlign: "right",
    parentId: s3Id,
  });

  // F. Solid dark footer on Screen 3
  result.push({
    id: `s3-footer-bg-${timestamp}`,
    type: "rect",
    name: "Solid Deep Footer Canvas",
    x: 650,
    y: 1210,
    width: 260,
    height: 220,
    fill: "#111420",
    borderRadius: 0,
    opacity: 1,
    parentId: s3Id,
  });
  result.push({
    id: `s3-footer-logo-${timestamp}`,
    type: "text",
    name: "Footer Logo Specimen",
    x: 665,
    y: 1235,
    width: 230,
    height: 16,
    fill: "transparent",
    opacity: 1,
    text: "VERIDIAN CONTROL",
    fontSize: 10,
    fontWeight: "bold",
    color: "#10B981",
    parentId: s3Id,
  });
  result.push({
    id: `s3-footer-tagline-${timestamp}`,
    type: "text",
    name: "Footer Tagline",
    x: 665,
    y: 1254,
    width: 230,
    height: 14,
    fill: "transparent",
    opacity: 0.5,
    text: "Autonomous rule dispatches and edge network controls",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    parentId: s3Id,
  });
  // s3 footer links
  result.push({
    id: `s3-footer-l1-${timestamp}`,
    type: "text",
    name: "Footer Link Product 1",
    x: 665,
    y: 1286,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "• Smart Dispatchers",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    parentId: s3Id,
  });
  result.push({
    id: `s3-footer-l2-${timestamp}`,
    type: "text",
    name: "Footer Link Product 2",
    x: 665,
    y: 1302,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "• Automation Engine",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    parentId: s3Id,
  });
  result.push({
    id: `s3-footer-l3-${timestamp}`,
    type: "text",
    name: "Footer Link Product 3",
    x: 665,
    y: 1318,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "• Device Diagnostics",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    parentId: s3Id,
  });
  result.push({
    id: `s3-footer-l4-${timestamp}`,
    type: "text",
    name: "Footer Link Product 4",
    x: 665,
    y: 1334,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "• Smart Hubs Setup",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    parentId: s3Id,
  });
  // s3 footer right legal
  result.push({
    id: `s3-footer-r1-${timestamp}`,
    type: "text",
    name: "Footer Link Legal 1",
    x: 785,
    y: 1286,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "• Security Auditing",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    textAlign: "right",
    parentId: s3Id,
  });
  result.push({
    id: `s3-footer-r2-${timestamp}`,
    type: "text",
    name: "Footer Link Legal 2",
    x: 785,
    y: 1302,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "• Terms of Service",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    textAlign: "right",
    parentId: s3Id,
  });
  result.push({
    id: `s3-footer-r3-${timestamp}`,
    type: "text",
    name: "Footer Link Legal 3",
    x: 785,
    y: 1318,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "• SLA Support",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    textAlign: "right",
    parentId: s3Id,
  });
  result.push({
    id: `s3-footer-r4-${timestamp}`,
    type: "text",
    name: "Footer Link Legal 4",
    x: 785,
    y: 1334,
    width: 100,
    height: 12,
    fill: "transparent",
    opacity: 0.7,
    text: "• Contact Support",
    fontSize: 7,
    fontWeight: "medium",
    color: "#FFFFFF",
    textAlign: "right",
    parentId: s3Id,
  });
  result.push({
    id: `s3-footer-divider-${timestamp}`,
    type: "rect",
    name: "Footer Inner Divider",
    x: 665,
    y: 1354,
    width: 230,
    height: 1,
    fill: "#1F2937",
    opacity: 1,
    parentId: s3Id,
  });
  result.push({
    id: `s3-footer-copy-${timestamp}`,
    type: "text",
    name: "Footer Fine Print Label",
    x: 665,
    y: 1370,
    width: 230,
    height: 12,
    fill: "transparent",
    opacity: 0.45,
    text: "© 2026 Veridian Ltd. Edge rules active. ISO 27001 Certified.",
    fontSize: 6,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    parentId: s3Id,
  });


  // ===================================================
  // REPOSITION NAV Tab Active and items inside the new long screens at the very bottom (y: 1440)
  // ===================================================
  const rawNavElements = layers.filter(l => {
    return l.id.includes("-nav") || l.name.includes("Bottom Navbar") || l.name.includes("Nav Tab");
  });

  rawNavElements.forEach(navLayer => {
    let newY = navLayer.y;
    // Shift the bottom navbar or its nav buttons from y: 510-540 range down to y: 1440-1470 range!
    if (navLayer.y > 480) {
      newY = navLayer.y + 930; // 510 + 930 = 1440
    }
    result.push({
      ...navLayer,
      y: newY,
    });
  });

  // Dynamically cut frame heights based on where their actual design content ends!
  const finalResult = result.map(layer => {
    if (layer.type === "frame" && !layer.id.startsWith("style-guide-") && !layer.id.startsWith("sg-") && layer.id !== "design-system-spec-canvas") {
      const children = result.filter(child => child.parentId === layer.id);
      if (children.length > 0) {
        let maxBottom = layer.y + 100; // minimum fallback
        children.forEach(child => {
          const bottom = child.y + child.height;
          if (bottom > maxBottom) {
            maxBottom = bottom;
          }
        });
        const calculatedHeight = Math.round(maxBottom - layer.y + 32); // 32px of elegant padding
        return {
          ...layer,
          height: calculatedHeight
        };
      }
    }
    return layer;
  });

  return finalResult;
}
