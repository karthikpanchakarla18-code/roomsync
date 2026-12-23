/* ==========================================================================
   RoomSync – Roommate Management System (Vanilla JS + localStorage)
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "roomsync_state_v1";
  const THEME_KEY = "roomsync_theme_v1";

  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const FULL_DAYS = {
    Mon: "Monday",
    Tue: "Tuesday",
    Wed: "Wednesday",
    Thu: "Thursday",
    Fri: "Friday",
    Sat: "Saturday",
    Sun: "Sunday",
  };
  const JS_DAY_MAP = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const AVATAR_COLORS = [
    "#2563eb", "#0284c7", "#0d9488", "#059669",
    "#4f46e5", "#7c3aed", "#d97706", "#e11d48",
  ];

  const EXPENSE_CATEGORIES = ["Rent", "Electricity", "Water", "Wi-Fi", "Groceries", "Cleaning", "Gas", "Other"];
  const EXPENSE_COLORS = {
    Rent: "#2563eb",
    Electricity: "#f59e0b",
    Water: "#06b6d4",
    "Wi-Fi": "#6366f1",
    Groceries: "#10b981",
    Cleaning: "#8b5cf6",
    Gas: "#f97316",
    Other: "#64748b",
  };

  const SHOPPING_CATEGORIES = ["Groceries", "Dairy & Fresh", "Vegetables", "Cleaning", "Kitchen", "Household", "Other"];
  const MAINT_CATEGORIES = ["Electrical", "Water / Plumbing", "Furniture", "Internet / Wi-Fi", "Appliances", "Other"];
  const RULE_CATEGORIES = ["Cleanliness", "Quiet Hours", "Guests", "Kitchen", "Payments", "Safety", "General"];

  /* ------------------------------------------------------------------------
     Crisp Inline SVG Icon Library (No external CDN required)
     ------------------------------------------------------------------------ */
  const ICONS = {
    dashboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>`,
    room: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9 21v-6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6"/></svg>`,
    roommates: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    work: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/></svg>`,
    expenses: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M6 15h4"/></svg>`,
    shopping: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>`,
    announcements: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>`,
    maintenance: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
    rules: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8M16 17H8M10 9H8"/></svg>`,
    permissions: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>`,
    edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
    rotate: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2v6h-6"/><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M3 22v-6h6"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
    pin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
    phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
    mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
    calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>`,
    alert: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>`,
    refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>`,
    locate: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>`,
  };

  /* ------------------------------------------------------------------------
     Utility Helpers
     ------------------------------------------------------------------------ */
  const todayISO = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const currentMonthISO = () => todayISO().slice(0, 7);

  const todayDayKey = () => JS_DAY_MAP[new Date().getDay()];

  const offsetDateISO = (daysAgo) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const uid = (prefix = "id") => `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

  const esc = (val) =>
    String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const initials = (name) => {
    const parts = String(name || "?").trim().split(/\s+/);
    return ((parts[0]?.[0] || "") + (parts[1]?.[0] || parts[0]?.[1] || "")).toUpperCase() || "?";
  };

  const formatDate = (iso) => {
    if (!iso) return "—";
    const d = new Date(iso.length === 10 ? iso + "T00:00:00" : iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  };

  const formatDateTime = (iso) => {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  };

  const formatMonthLabel = (ym) => {
    if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return ym || "";
    const [y, m] = ym.split("-").map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" });
  };

  const money = (amount) => {
    const sym = state?.room?.currency || "₹";
    const num = Number(amount) || 0;
    const abs = Math.abs(num).toLocaleString(undefined, { minimumFractionDigits: num % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });
    return num < 0 ? `-${sym}${abs}` : `${sym}${abs}`;
  };

  /* ------------------------------------------------------------------------
     Initial Rich Sample Data
     ------------------------------------------------------------------------ */
  function createSampleState() {
    const thisMonth = currentMonthISO();
    const today = todayISO();
    const todayDay = todayDayKey();
    const rm1 = "rm_aarav";
    const rm2 = "rm_priya";
    const rm3 = "rm_rohan";
    const rm4 = "rm_meera";

    return {
      activeUserId: rm1,
      room: {
        name: "Sunrise Residency – Flat 4B",
        roomNumber: "4B, 4th Floor",
        address: "42 MG Road, Indiranagar, Bengaluru, Karnataka 560038",
        rent: 28000,
        deposit: 84000,
        electricity: 2400,
        water: 600,
        wifi: 1199,
        capacity: 4,
        currency: "₹",
        facilities: [
          "High-Speed Wi-Fi (200 Mbps)",
          "Attached Balcony",
          "Washing Machine",
          "Modular Kitchen",
          "RO Water Purifier",
          "Geyser",
          "Covered Bike Parking",
          "24/7 Power Backup",
        ],
        landlordName: "Mr. Suresh Kulkarni",
        landlordPhone: "+91 98450 22114",
        notes: "Rent is due by the 5th of every month. Electricity meter reading is taken on the 1st.",
        latitude: null,
        longitude: null,
        locationUpdatedAt: null,
        autoLocationEnabled: false,
      },
      roommates: [
        {
          id: rm1,
          name: "Aarav Sharma",
          email: "aarav.sharma@roomsync.local",
          phone: "+91 98765 41001",
          joinDate: "2025-07-01",
          role: "admin",
          color: "#2563eb",
          photo: "",
          bio: "Software engineer & room coordinator. Handles landlord bills and monthly summaries.",
        },
        {
          id: rm2,
          name: "Priya Nair",
          email: "priya.nair@roomsync.local",
          phone: "+91 98765 41002",
          joinDate: "2025-07-01",
          role: "member",
          color: "#0284c7",
          photo: "",
          bio: "UX designer who loves cooking weekend dinners and keeping the balcony plants alive.",
        },
        {
          id: rm3,
          name: "Rohan Verma",
          email: "rohan.verma@roomsync.local",
          phone: "+91 98765 41003",
          joinDate: "2025-09-15",
          role: "member",
          color: "#0d9488",
          photo: "",
          bio: "Data analyst, morning runner, usually up early for breakfast duty and grocery runs.",
        },
        {
          id: rm4,
          name: "Meera Patel",
          email: "meera.patel@roomsync.local",
          phone: "+91 98765 41004",
          joinDate: "2026-01-10",
          role: "member",
          color: "#4f46e5",
          photo: "",
          bio: "Product specialist. Always brings great filter coffee and organizes deep cleans.",
        },
      ],
      tasks: [
        {
          id: "tk_1",
          title: "Sweep & mop living room",
          frequency: "daily",
          days: [todayDay, "Mon", "Wed", "Fri"].filter((v, i, a) => a.indexOf(v) === i),
          assigneeId: rm1,
          status: "pending",
          priority: "Medium",
          notes: "Focus under the sofa and near the entrance mat.",
          dueDate: today,
          lastCompletedAt: offsetDateISO(1),
        },
        {
          id: "tk_2",
          title: "Wash utensils (evening)",
          frequency: "daily",
          days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
          assigneeId: rm2,
          status: "completed",
          priority: "High",
          notes: "Wipe down the sink and gas stove afterward.",
          dueDate: today,
          lastCompletedAt: today,
        },
        {
          id: "tk_3",
          title: "Cook dinner",
          frequency: "daily",
          days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
          assigneeId: rm3,
          status: "pending",
          priority: "High",
          notes: "Check if rice and dal need restocking before starting.",
          dueDate: today,
          lastCompletedAt: offsetDateISO(1),
        },
        {
          id: "tk_4",
          title: "Take out garbage & recycling",
          frequency: "daily",
          days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
          assigneeId: rm4,
          status: "pending",
          priority: "Medium",
          notes: "Segregate wet and dry waste before 8:30 AM pickup.",
          dueDate: today,
          lastCompletedAt: offsetDateISO(1),
        },
        {
          id: "tk_5",
          title: "Weekly grocery run",
          frequency: "weekly",
          days: ["Sat"],
          assigneeId: rm3,
          status: "pending",
          priority: "Medium",
          notes: "Use the shared Shopping List before heading out.",
          dueDate: today,
          lastCompletedAt: offsetDateISO(6),
        },
        {
          id: "tk_6",
          title: "Deep clean bathrooms",
          frequency: "weekly",
          days: ["Sun"],
          assigneeId: rm1,
          status: "completed",
          priority: "Medium",
          notes: "Disinfect floors, mirrors, and restock handwash.",
          dueDate: offsetDateISO(1),
          lastCompletedAt: offsetDateISO(1),
        },
        {
          id: "tk_7",
          title: "Clean kitchen fridge & pantry",
          frequency: "weekly",
          days: ["Sun"],
          assigneeId: rm4,
          status: "pending",
          priority: "Low",
          notes: "Discard expired items and wipe shelves.",
          dueDate: today,
          lastCompletedAt: offsetDateISO(7),
        },
      ],
      workHistory: [
        {
          id: "wh_1",
          taskTitle: "Wash utensils (evening)",
          action: "completed",
          roommateId: rm2,
          actorName: "Priya Nair",
          timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
          note: "Marked completed for today.",
        },
        {
          id: "wh_2",
          taskTitle: "Deep clean bathrooms",
          action: "completed",
          roommateId: rm1,
          actorName: "Aarav Sharma",
          timestamp: new Date(Date.now() - 26 * 3600 * 1000).toISOString(),
          note: "Weekend cleaning completed on time.",
        },
        {
          id: "wh_3",
          taskTitle: "All active tasks",
          action: "rotated",
          roommateId: null,
          actorName: "Aarav Sharma",
          timestamp: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
          note: "Automatic weekly rotation shifted all chores to the next roommate.",
        },
      ],
      expenses: [
        {
          id: "ex_1",
          title: "Monthly Flat Rent",
          category: "Rent",
          amount: 28000,
          date: `${thisMonth}-02`,
          paidById: rm1,
          splitType: "equal",
          notes: "Transferred to landlord via UPI.",
          shares: [
            { roommateId: rm1, amount: 7000, paid: true },
            { roommateId: rm2, amount: 7000, paid: true },
            { roommateId: rm3, amount: 7000, paid: true },
            { roommateId: rm4, amount: 7000, paid: false },
          ],
        },
        {
          id: "ex_2",
          title: "Electricity Bill",
          category: "Electricity",
          amount: 2400,
          date: `${thisMonth}-05`,
          paidById: rm2,
          splitType: "equal",
          notes: "BESCOM bill paid online.",
          shares: [
            { roommateId: rm1, amount: 600, paid: true },
            { roommateId: rm2, amount: 600, paid: true },
            { roommateId: rm3, amount: 600, paid: false },
            { roommateId: rm4, amount: 600, paid: false },
          ],
        },
        {
          id: "ex_3",
          title: "Fiber Wi-Fi (200 Mbps)",
          category: "Wi-Fi",
          amount: 1200,
          date: `${thisMonth}-07`,
          paidById: rm3,
          splitType: "equal",
          notes: "Auto-renew monthly plan.",
          shares: [
            { roommateId: rm1, amount: 300, paid: true },
            { roommateId: rm2, amount: 300, paid: true },
            { roommateId: rm3, amount: 300, paid: true },
            { roommateId: rm4, amount: 300, paid: true },
          ],
        },
        {
          id: "ex_4",
          title: "Weekly Groceries & Veggies",
          category: "Groceries",
          amount: 3250,
          date: `${thisMonth}-12`,
          paidById: rm4,
          splitType: "custom",
          notes: "Rohan skipped dairy items this week, custom split applied.",
          shares: [
            { roommateId: rm1, amount: 850, paid: true },
            { roommateId: rm2, amount: 850, paid: false },
            { roommateId: rm3, amount: 700, paid: false },
            { roommateId: rm4, amount: 850, paid: true },
          ],
        },
      ],
      shopping: [
        { id: "sh_1", name: "Basmati Rice", quantity: "5 kg", category: "Groceries", estPrice: 460, assigneeId: rm3, purchased: false, notes: "Prefer aged grain" },
        { id: "sh_2", name: "Toned Milk", quantity: "2 L", category: "Dairy & Fresh", estPrice: 112, assigneeId: rm2, purchased: false, notes: "" },
        { id: "sh_3", name: "Dishwash Liquid", quantity: "750 ml", category: "Cleaning", estPrice: 195, assigneeId: rm4, purchased: true, notes: "Lemon refill pack" },
        { id: "sh_4", name: "Onions & Tomatoes", quantity: "2 kg each", category: "Vegetables", estPrice: 160, assigneeId: rm3, purchased: false, notes: "" },
        { id: "sh_5", name: "Garbage Bags (Large)", quantity: "1 roll", category: "Household", estPrice: 140, assigneeId: rm1, purchased: true, notes: "Biodegradable" },
      ],
      announcements: [
        {
          id: "an_1",
          title: "Water tank cleaning this Saturday",
          message: "Building maintenance will shut off water supply from 10:00 AM to 1:00 PM this Saturday. Please fill buckets and bottles on Friday night.",
          priority: "Urgent",
          pinned: true,
          authorId: rm1,
          createdAt: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
        },
        {
          id: "an_2",
          title: "Monthly expense settlement reminder",
          message: "Hey everyone, please settle pending rent and grocery shares before the 25th so we can close this month's sheet smoothly.",
          priority: "Important",
          pinned: true,
          authorId: rm1,
          createdAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
        },
        {
          id: "an_3",
          title: "Friend visiting on Sunday evening",
          message: "My cousin is dropping by around 6 PM for tea. Will keep things tidy and quiet by 9 PM.",
          priority: "Normal",
          pinned: false,
          authorId: rm2,
          createdAt: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
        },
      ],
      maintenance: [
        {
          id: "mt_1",
          title: "Kitchen tap minor leak",
          category: "Water / Plumbing",
          location: "Kitchen sink",
          priority: "High",
          status: "In Progress",
          reportedById: rm2,
          reportedDate: offsetDateISO(3),
          description: "Slow steady drip even when closed tightly. Plumber scheduled for tomorrow afternoon.",
        },
        {
          id: "mt_2",
          title: "Balcony tube light flickering",
          category: "Electrical",
          location: "Living room balcony",
          priority: "Medium",
          status: "Open",
          reportedById: rm3,
          reportedDate: offsetDateISO(1),
          description: "Starts flickering after 15 minutes of being turned on. Needs replacement LED batten.",
        },
        {
          id: "mt_3",
          title: "Study chair loose screw",
          category: "Furniture",
          location: "Bedroom 2",
          priority: "Low",
          status: "Resolved",
          reportedById: rm4,
          reportedDate: offsetDateISO(9),
          description: "Tightened armrest bolts using the toolkit.",
        },
      ],
      rules: [
        {
          id: "rl_1",
          title: "Quiet Hours",
          category: "Quiet Hours",
          description: "Keep TV, music, and calls low between 10:30 PM and 7:00 AM on weekdays.",
          effectiveDate: "2025-07-01",
        },
        {
          id: "rl_2",
          title: "Clean As You Cook",
          category: "Kitchen",
          description: "Wash used pans or soak them neatly and wipe the counter after cooking so the kitchen stays ready.",
          effectiveDate: "2025-07-01",
        },
        {
          id: "rl_3",
          title: "Pay Shared Bills on Time",
          category: "Payments",
          description: "Rent is pooled by the 3rd and all utility/grocery settlements close by the 25th of each month.",
          effectiveDate: "2025-07-01",
        },
        {
          id: "rl_4",
          title: "Inform Before Overnight Guests",
          category: "Guests",
          description: "Post a quick announcement at least 24 hours in advance before hosting overnight visitors.",
          effectiveDate: "2025-08-15",
        },
        {
          id: "rl_5",
          title: "Lock Door & Switch Off Appliances",
          category: "Safety",
          description: "Double-lock the main door and turn off the geyser, stove, and lights when leaving last.",
          effectiveDate: "2025-07-01",
        },
      ],
      permissions: {
        roommatesCanEditRoom: false,
        roommatesCanManageMembers: false,
        roommatesCanManageAllTasks: false,
        roommatesCanRotateTasks: false,
        roommatesCanEditExpenses: false,
        roommatesCanManageShopping: true,
        roommatesCanManageAnnouncements: true,
        roommatesCanManageMaintenance: true,
        roommatesCanEditRules: false,
      },
    };
  }

  /* ------------------------------------------------------------------------
     State & Persistence
     ------------------------------------------------------------------------ */
  let state = loadState();
  let currentView = "dashboard";
  let workSubTab = "tasks"; // tasks | schedule | history
  let isLocating = false;
  let filters = {
    workSearch: "",
    workFreq: "all",
    workStatus: "all",
    workAssignee: "all",
    historySearch: "",
    expenseMonth: currentMonthISO(),
    expenseCategory: "all",
    expenseStatus: "all",
    shoppingSearch: "",
    shoppingStatus: "all",
    shoppingCategory: "all",
    announceFilter: "all",
    maintStatus: "all",
    maintCategory: "all",
    ruleCategory: "all",
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.room && Array.isArray(parsed.roommates) && parsed.roommates.length > 0) {
          if (!parsed.permissions) parsed.permissions = createSampleState().permissions;
          if (!parsed.workHistory) parsed.workHistory = [];
          if (parsed.room.latitude === undefined) parsed.room.latitude = null;
          if (parsed.room.longitude === undefined) parsed.room.longitude = null;
          if (parsed.room.locationUpdatedAt === undefined) parsed.room.locationUpdatedAt = null;
          if (parsed.room.autoLocationEnabled === undefined) parsed.room.autoLocationEnabled = false;
          return parsed;
        }
      }
    } catch (e) {
      console.warn("RoomSync: Failed to load saved state, using sample data.", e);
    }
    const fresh = createSampleState();
    saveStateRaw(fresh);
    return fresh;
  }

  function saveStateRaw(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      showToast("Storage is full — try removing large profile photos.", "error");
    }
  }

  function saveState() {
    saveStateRaw(state);
    updateShellMeta();
  }

  /* ------------------------------------------------------------------------
     Automatic Location Detection (Geolocation API + Nominatim Reverse Geocode)
     ------------------------------------------------------------------------ */
  function formatGeoAddress(addr, fallbackDisplay) {
    if (!addr) return fallbackDisplay || "";
    const parts = [
      [addr.house_number, addr.road || addr.pedestrian || addr.residential].filter(Boolean).join(" "),
      addr.neighbourhood || addr.suburb || addr.quarter || "",
      addr.city || addr.town || addr.village || addr.county || "",
      addr.state || "",
      addr.postcode || "",
      addr.country || "",
    ].map((s) => String(s || "").trim()).filter(Boolean);
    const unique = parts.filter((v, i, a) => a.indexOf(v) === i);
    return unique.length >= 2 ? unique.join(", ") : (fallbackDisplay || unique.join(", "));
  }

  function fetchCurrentLocation() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported by this browser."));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const latitude = pos.coords.latitude;
          const longitude = pos.coords.longitude;
          let address = `Lat ${latitude.toFixed(5)}, Lon ${longitude.toFixed(5)}`;
          let geocoded = false;

          try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 7000);
            const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(latitude)}&lon=${encodeURIComponent(longitude)}&zoom=18&addressdetails=1`;
            const res = await fetch(url, {
              headers: { Accept: "application/json" },
              signal: controller.signal,
            });
            clearTimeout(timer);
            if (res.ok) {
              const data = await res.json();
              const formatted = formatGeoAddress(data.address, data.display_name);
              if (formatted) {
                address = formatted;
                geocoded = true;
              }
            }
          } catch (_err) {
            // Offline, blocked, or rate-limited — fall back cleanly to coordinates.
          }

          resolve({ latitude, longitude, address, geocoded });
        },
        (err) => {
          let msg = "Unable to detect your location.";
          if (err.code === err.PERMISSION_DENIED) {
            msg = "Location permission denied. Allow location access in your browser settings.";
          } else if (err.code === err.POSITION_UNAVAILABLE) {
            msg = "Location information is unavailable right now.";
          } else if (err.code === err.TIMEOUT) {
            msg = "Location request timed out. Please try again.";
          }
          if (window.location.protocol === "file:" && err.code === err.PERMISSION_DENIED) {
            msg += " (Some browsers require HTTPS or localhost for geolocation.)";
          }
          reject(new Error(msg));
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    });
  }

  async function updateRoomLocationFromDevice(silent = false) {
    if (isLocating) return;
    if (!silent && !requirePerm("editRoom", "Only Admin (or permitted roommates) can update room location.")) return;
    if (silent && !can("editRoom")) return;

    isLocating = true;
    if (currentView === "dashboard" || currentView === "room") renderCurrentView();

    try {
      const loc = await fetchCurrentLocation();
      state.room.address = loc.address;
      state.room.latitude = loc.latitude;
      state.room.longitude = loc.longitude;
      state.room.locationUpdatedAt = new Date().toISOString();
      saveState();
      if (!silent) {
        showToast(
          loc.geocoded
            ? "Room location updated from your current location!"
            : "GPS coordinates saved (address lookup unavailable offline).",
          loc.geocoded ? "success" : "warning"
        );
      }
    } catch (err) {
      if (!silent) showToast(err.message, "error");
    } finally {
      isLocating = false;
      if (currentView === "dashboard" || currentView === "room") renderCurrentView();
    }
  }

  async function maybeAutoUpdateLocation() {
    if (!state.room.autoLocationEnabled || !can("editRoom") || !navigator.geolocation) return;
    if (!navigator.permissions?.query) return;
    try {
      const status = await navigator.permissions.query({ name: "geolocation" });
      if (status.state === "granted") {
        updateRoomLocationFromDevice(true);
      }
    } catch (_err) {
      // Permissions API unsupported or unavailable — skip silent auto-refresh.
    }
  }

  /* ------------------------------------------------------------------------
     Permission Engine
     ------------------------------------------------------------------------ */
  function getActiveUser() {
    return state.roommates.find((r) => r.id === state.activeUserId) || state.roommates[0];
  }

  function isAdmin() {
    return getActiveUser()?.role === "admin";
  }

  function can(permKey) {
    if (isAdmin()) return true;
    const p = state.permissions;
    switch (permKey) {
      case "editRoom": return !!p.roommatesCanEditRoom;
      case "manageMembers": return !!p.roommatesCanManageMembers;
      case "manageAllTasks": return !!p.roommatesCanManageAllTasks;
      case "rotateTasks": return !!p.roommatesCanRotateTasks;
      case "editExpenses": return !!p.roommatesCanEditExpenses;
      case "addExpense": return true; // Prompt: roommates can add expenses
      case "manageShopping": return !!p.roommatesCanManageShopping;
      case "manageAnnouncements": return !!p.roommatesCanManageAnnouncements;
      case "manageMaintenance": return !!p.roommatesCanManageMaintenance;
      case "editRules": return !!p.roommatesCanEditRules;
      case "managePermissions": return false;
      default: return false;
    }
  }

  function canToggleTask(task) {
    if (isAdmin() || state.permissions.roommatesCanManageAllTasks) return true;
    return task.assigneeId === getActiveUser()?.id;
  }

  function requirePerm(permKey, message) {
    if (can(permKey)) return true;
    showToast(message || "Restricted by Room Admin permissions.", "warning");
    return false;
  }

  function getRoommate(id) {
    return state.roommates.find((r) => r.id === id) || null;
  }

  function roommateName(id) {
    return getRoommate(id)?.name || "Unassigned";
  }

  /* ------------------------------------------------------------------------
     UI Helpers: Avatar, Toast, Modal, Confirm Dialog
     ------------------------------------------------------------------------ */
  function renderAvatar(person, sizeClass = "") {
    if (!person) {
      return `<span class="avatar ${sizeClass}" style="background:#94a3b8">?</span>`;
    }
    if (person.photo) {
      return `<span class="avatar ${sizeClass}"><img src="${esc(person.photo)}" alt="${esc(person.name)}" /></span>`;
    }
    return `<span class="avatar ${sizeClass}" style="background:${esc(person.color || "#2563eb")}">${esc(initials(person.name))}</span>`;
  }

  function showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.innerHTML = `<span class="toast-dot"></span><span>${esc(message)}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateX(16px)";
      el.style.transition = "all 0.2s ease";
      setTimeout(() => el.remove(), 220);
    }, 3200);
  }

  const modalOverlay = document.getElementById("modalOverlay");
  const modalDialog = document.getElementById("modalDialog");
  const modalTitle = document.getElementById("modalTitle");
  const modalSubtitle = document.getElementById("modalSubtitle");
  const modalBody = document.getElementById("modalBody");
  const modalFooter = document.getElementById("modalFooter");

  function openModal({ title, subtitle = "", body = "", footer = "", size = "", onMount = null }) {
    modalDialog.className = `modal-dialog ${size ? "modal-" + size : ""}`.trim();
    modalTitle.textContent = title;
    if (subtitle) {
      modalSubtitle.textContent = subtitle;
      modalSubtitle.hidden = false;
    } else {
      modalSubtitle.hidden = true;
    }
    modalBody.innerHTML = body;
    if (footer) {
      modalFooter.innerHTML = footer;
      modalFooter.hidden = false;
    } else {
      modalFooter.innerHTML = "";
      modalFooter.hidden = true;
    }
    modalOverlay.hidden = false;
    modalOverlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (typeof onMount === "function") onMount(modalBody, modalFooter);
  }

  function closeModal() {
    modalOverlay.hidden = true;
    modalOverlay.setAttribute("aria-hidden", "true");
    modalBody.innerHTML = "";
    modalFooter.innerHTML = "";
    if (confirmOverlay.hidden) document.body.style.overflow = "";
  }

  const confirmOverlay = document.getElementById("confirmOverlay");
  const confirmTitleEl = document.getElementById("confirmTitle");
  const confirmMsgEl = document.getElementById("confirmMessage");
  const confirmOkBtn = document.getElementById("confirmOkBtn");
  const confirmCancelBtn = document.getElementById("confirmCancelBtn");
  let confirmCallback = null;

  function confirmAction({ title = "Delete Record?", message = "This action cannot be undone.", okLabel = "Delete", onConfirm }) {
    confirmTitleEl.textContent = title;
    confirmMsgEl.textContent = message;
    confirmOkBtn.textContent = okLabel;
    confirmCallback = onConfirm;
    confirmOverlay.hidden = false;
    confirmOverlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeConfirm() {
    confirmOverlay.hidden = true;
    confirmOverlay.setAttribute("aria-hidden", "true");
    confirmCallback = null;
    if (modalOverlay.hidden) document.body.style.overflow = "";
  }

  confirmOkBtn.addEventListener("click", () => {
    const fn = confirmCallback;
    closeConfirm();
    if (typeof fn === "function") fn();
  });
  confirmCancelBtn.addEventListener("click", closeConfirm);
  confirmOverlay.addEventListener("click", (e) => {
    if (e.target === confirmOverlay) closeConfirm();
  });
  document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!confirmOverlay.hidden) closeConfirm();
      else if (!modalOverlay.hidden) closeModal();
      else closeMobileSidebar();
    }
  });

  /* ------------------------------------------------------------------------
     Theme & Mobile Sidebar
     ------------------------------------------------------------------------ */
  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || "light";
    document.documentElement.setAttribute("data-theme", saved);
  }

  function toggleTheme() {
    const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
  }

  const sidebar = document.getElementById("sidebar");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");

  function openMobileSidebar() {
    sidebar.classList.add("open");
    sidebarBackdrop.classList.add("open");
  }
  function closeMobileSidebar() {
    sidebar.classList.remove("open");
    sidebarBackdrop.classList.remove("open");
  }

  /* ------------------------------------------------------------------------
     View Metadata & Shell Update
     ------------------------------------------------------------------------ */
  const VIEW_META = {
    dashboard: { title: "Dashboard", subtitle: "Today's snapshot of your shared room" },
    room: { title: "Room Details", subtitle: "Address, rent, utilities, and facilities" },
    roommates: { title: "Roommates", subtitle: "Directory, contact info, and individual profiles" },
    work: { title: "Work Allotment", subtitle: "Chores, automatic rotation, weekly schedule & history" },
    expenses: { title: "Expense Management", subtitle: "Shared bills, equal/custom splits & monthly summary" },
    shopping: { title: "Shopping List", subtitle: "Groceries, assigned buyers & purchase status" },
    announcements: { title: "Announcements", subtitle: "Common notice board for all roommates" },
    maintenance: { title: "Maintenance", subtitle: "Report room issues and track repair status" },
    rules: { title: "Room Rules", subtitle: "Shared house guidelines for smooth living" },
    permissions: { title: "User Permissions", subtitle: "Manage Admin access and roommate editing rights" },
  };

  function updateShellMeta() {
    // Active room chip
    document.getElementById("sidebarRoomName").textContent = state.room.name;
    document.getElementById("sidebarRoomMeta").textContent = `${state.roommates.length} roommate${state.roommates.length === 1 ? "" : "s"} • Cap ${state.room.capacity}`;

    // Sidebar badges
    document.getElementById("navBadgeRoommates").textContent = state.roommates.length;
    const pendingTasks = state.tasks.filter((t) => t.status === "pending").length;
    const workBadge = document.getElementById("navBadgeWork");
    workBadge.textContent = pendingTasks;
    workBadge.style.display = pendingTasks > 0 ? "" : "none";

    const neededItems = state.shopping.filter((s) => !s.purchased).length;
    const shopBadge = document.getElementById("navBadgeShopping");
    shopBadge.textContent = neededItems;
    shopBadge.style.display = neededItems > 0 ? "" : "none";

    const openMaint = state.maintenance.filter((m) => m.status !== "Resolved").length;
    const maintBadge = document.getElementById("navBadgeMaintenance");
    maintBadge.textContent = openMaint;
    maintBadge.style.display = openMaint > 0 ? "" : "none";

    // Active user selector & badge
    const select = document.getElementById("actingUserSelect");
    const user = getActiveUser();
    if (user && state.activeUserId !== user.id) state.activeUserId = user.id;
    select.innerHTML = state.roommates
      .map((r) => `<option value="${esc(r.id)}" ${r.id === user?.id ? "selected" : ""}>${esc(r.name)}</option>`)
      .join("");

    const roleBadge = document.getElementById("actingRoleBadge");
    if (user?.role === "admin") {
      roleBadge.textContent = "Admin";
      roleBadge.className = "role-pill role-admin";
    } else {
      roleBadge.textContent = "Roommate";
      roleBadge.className = "role-pill role-member";
    }

    // Sidebar footer user card
    document.getElementById("sidebarUserCard").innerHTML = `
      ${renderAvatar(user, "avatar-sm")}
      <div class="user-meta">
        <strong>${esc(user?.name || "—")}</strong>
        <span>${user?.role === "admin" ? "Room Admin • Full access" : "Roommate • Custom access"}</span>
      </div>
    `;

    // Nav active state
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.nav === currentView);
    });

    // Topbar title
    const meta = VIEW_META[currentView] || VIEW_META.dashboard;
    document.getElementById("pageTitle").textContent = meta.title;
    document.getElementById("pageSubtitle").textContent = meta.subtitle;
  }

  function navigate(view) {
    if (!VIEW_META[view]) return;
    currentView = view;
    closeMobileSidebar();
    updateShellMeta();
    renderCurrentView();
    const area = document.getElementById("contentArea");
    area.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderCurrentView() {
    const container = document.getElementById("contentArea");
    let html = "";
    switch (currentView) {
      case "dashboard": html = renderDashboard(); break;
      case "room": html = renderRoomDetails(); break;
      case "roommates": html = renderRoommates(); break;
      case "work": html = renderWork(); break;
      case "expenses": html = renderExpenses(); break;
      case "shopping": html = renderShopping(); break;
      case "announcements": html = renderAnnouncements(); break;
      case "maintenance": html = renderMaintenance(); break;
      case "rules": html = renderRules(); break;
      case "permissions": html = renderPermissions(); break;
    }
    container.innerHTML = `<div class="view-enter">${html}</div>`;
    bindViewEvents();
  }

  /* ------------------------------------------------------------------------
     Calculations Helpers
     ------------------------------------------------------------------------ */
  function getTodayTasks() {
    const day = todayDayKey();
    return state.tasks.filter((t) => Array.isArray(t.days) && t.days.includes(day));
  }

  function getMonthExpenses(ym) {
    return state.expenses.filter((e) => String(e.date || "").startsWith(ym));
  }

  function computeExpenseSummary(list) {
    let total = 0;
    let totalCollected = 0;
    let totalPending = 0;
    const byCategory = {};
    const netByMember = {};
    state.roommates.forEach((r) => {
      netByMember[r.id] = { paidOut: 0, shareOwed: 0, paidShares: 0, pendingShares: 0 };
    });

    list.forEach((ex) => {
      const amt = Number(ex.amount) || 0;
      total += amt;
      byCategory[ex.category] = (byCategory[ex.category] || 0) + amt;
      if (netByMember[ex.paidById]) netByMember[ex.paidById].paidOut += amt;

      (ex.shares || []).forEach((sh) => {
        const sAmt = Number(sh.amount) || 0;
        if (sh.paid) totalCollected += sAmt;
        else totalPending += sAmt;
        if (netByMember[sh.roommateId]) {
          netByMember[sh.roommateId].shareOwed += sAmt;
          if (sh.paid) netByMember[sh.roommateId].paidShares += sAmt;
          else netByMember[sh.roommateId].pendingShares += sAmt;
        }
      });
    });

    return { total, totalCollected, totalPending, byCategory, netByMember };
  }

  function addWorkHistory(taskTitle, action, roommateId, note) {
    state.workHistory.unshift({
      id: uid("wh"),
      taskTitle,
      action,
      roommateId: roommateId || null,
      actorName: getActiveUser()?.name || "System",
      timestamp: new Date().toISOString(),
      note: note || "",
    });
    if (state.workHistory.length > 80) state.workHistory = state.workHistory.slice(0, 80);
  }

  /* ========================================================================
     1. DASHBOARD VIEW
     ======================================================================== */
  function renderDashboard() {
    const todayDay = todayDayKey();
    const todayTasks = getTodayTasks();
    const pendingCount = state.tasks.filter((t) => t.status === "pending").length;
    const completedCount = state.tasks.filter((t) => t.status === "completed").length;
    const totalTasks = state.tasks.length;
    const completionPct = totalTasks ? Math.round((completedCount / totalTasks) * 100) : 0;

    const thisMonth = currentMonthISO();
    const monthExpenses = getMonthExpenses(thisMonth);
    const expSummary = computeExpenseSummary(monthExpenses);

    const openMaint = state.maintenance.filter((m) => m.status !== "Resolved");
    const neededShopping = state.shopping.filter((s) => !s.purchased);
    const pinnedNotices = [...state.announcements]
      .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.createdAt.localeCompare(a.createdAt))
      .slice(0, 3);

    const categoryEntries = Object.entries(expSummary.byCategory).sort((a, b) => b[1] - a[1]);

    return `
      <section class="hero-banner">
        <div class="hero-info">
          <div class="hero-eyebrow">${esc(FULL_DAYS[todayDay])} • ${esc(formatDate(todayISO()))}</div>
          <h2>${esc(state.room.name)}</h2>
          <p class="hero-address" style="flex-wrap:wrap">
            ${ICONS.pin}<span>${esc(state.room.roomNumber)} — ${esc(state.room.address)}</span>
            ${can("editRoom") ? `<button type="button" class="locate-inline-btn ${isLocating ? "spin" : ""}" data-action="detect-location" ${isLocating ? "disabled" : ""} title="Update room address from your current device location">${ICONS.locate}<span>${isLocating ? "Locating…" : "Update Location"}</span></button>` : ""}
          </p>
        </div>
        <div class="hero-actions">
          <button type="button" class="btn hero-btn" data-action="quick-add-expense">${ICONS.plus} Add Expense</button>
          <button type="button" class="btn hero-btn-ghost" data-action="quick-add-task">${ICONS.plus} Assign Work</button>
        </div>
      </section>

      <section class="stats-grid">
        <div class="stat-card">
          <div>
            <div class="stat-label">Total Roommates</div>
            <div class="stat-value">${state.roommates.length}</div>
            <div class="stat-meta">Capacity: ${state.room.capacity} members</div>
          </div>
          <div class="stat-icon tone-blue">${ICONS.roommates}</div>
        </div>

        <div class="stat-card">
          <div>
            <div class="stat-label">Pending Tasks</div>
            <div class="stat-value">${pendingCount}</div>
            <div class="stat-meta">${todayTasks.filter((t) => t.status === "pending").length} due today</div>
          </div>
          <div class="stat-icon tone-amber">${ICONS.clock}</div>
        </div>

        <div class="stat-card">
          <div>
            <div class="stat-label">Completed Tasks</div>
            <div class="stat-value">${completedCount}</div>
            <div class="stat-meta">${completionPct}% of all tasks done</div>
          </div>
          <div class="stat-icon tone-green">${ICONS.work}</div>
        </div>

        <div class="stat-card">
          <div>
            <div class="stat-label">Monthly Expenses</div>
            <div class="stat-value">${money(expSummary.total)}</div>
            <div class="stat-meta">${money(expSummary.totalPending)} pending share</div>
          </div>
          <div class="stat-icon tone-purple">${ICONS.expenses}</div>
        </div>
      </section>

      <section class="grid-2-asym">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Today's Assigned Work (${esc(todayDay)})</h2>
              <p class="card-subtitle">${todayTasks.filter((t) => t.status === "completed").length} of ${todayTasks.length} completed today</p>
            </div>
            <button type="button" class="btn btn-soft btn-sm" data-goto="work">View All</button>
          </div>

          <div class="progress-track mb-4">
            <div class="progress-fill green" style="width:${todayTasks.length ? Math.round((todayTasks.filter((t) => t.status === "completed").length / todayTasks.length) * 100) : 0}%"></div>
          </div>

          ${todayTasks.length === 0
            ? `<div class="empty-state">
                <div class="empty-state-icon">${ICONS.work}</div>
                <h3>All clear for ${esc(FULL_DAYS[todayDay])}!</h3>
                <p>No chores scheduled for today.</p>
              </div>`
            : `<div class="stack">
                ${todayTasks.map((t) => {
                  const rm = getRoommate(t.assigneeId);
                  const done = t.status === "completed";
                  const allowed = canToggleTask(t);
                  return `
                    <div class="task-row ${done ? "is-done" : ""}">
                      <button type="button" class="check-circle ${done ? "checked" : ""}" data-toggle-task="${esc(t.id)}" ${allowed ? "" : "disabled"} title="${allowed ? (done ? "Mark pending" : "Mark completed") : "Only assignee or Admin can update"}">
                        ${done ? ICONS.check : ""}
                      </button>
                      <div class="task-main">
                        <div class="task-title">${esc(t.title)}</div>
                        <div class="task-meta">
                          <span class="badge ${t.frequency === "daily" ? "badge-blue" : "badge-purple"}">${t.frequency === "daily" ? "Daily" : "Weekly"}</span>
                          <span class="badge ${t.priority === "High" ? "badge-red" : t.priority === "Medium" ? "badge-amber" : "badge-neutral"}">${esc(t.priority)}</span>
                          <span class="person-inline">${renderAvatar(rm, "avatar-sm")}<span>${esc(rm?.name || "Unassigned")}</span></span>
                        </div>
                      </div>
                      <span class="badge ${done ? "badge-green" : "badge-amber"}">${done ? "Completed" : "Pending"}</span>
                    </div>
                  `;
                }).join("")}
              </div>`
          }
        </div>

        <div class="stack">
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">${esc(formatMonthLabel(thisMonth))} Expenses</h2>
                <p class="card-subtitle">Paid ${money(expSummary.totalCollected)} • Pending ${money(expSummary.totalPending)}</p>
              </div>
              <button type="button" class="btn btn-soft btn-sm" data-goto="expenses">Details</button>
            </div>
            ${categoryEntries.length === 0
              ? `<p class="card-subtitle">No expenses logged this month yet.</p>`
              : `<div class="stack">
                  ${categoryEntries.slice(0, 5).map(([cat, val]) => {
                    const pct = expSummary.total ? Math.round((val / expSummary.total) * 100) : 0;
                    return `
                      <div class="bar-row">
                        <div class="bar-row-top">
                          <span>${esc(cat)}</span>
                          <strong>${money(val)} <span style="color:var(--text-muted);font-weight:500;">(${pct}%)</span></strong>
                        </div>
                        <div class="bar-track">
                          <div class="bar-fill" style="width:${pct}%;background:${EXPENSE_COLORS[cat] || "#2563eb"}"></div>
                        </div>
                      </div>
                    `;
                  }).join("")}
                </div>`
            }
          </div>

          <div class="grid-2">
            <div class="stat-card" style="cursor:pointer" data-goto="shopping">
              <div>
                <div class="stat-label">Shopping Needed</div>
                <div class="stat-value">${neededShopping.length}</div>
                <div class="stat-meta">${money(neededShopping.reduce((s, i) => s + (Number(i.estPrice) || 0), 0))} est.</div>
              </div>
              <div class="stat-icon tone-blue">${ICONS.shopping}</div>
            </div>

            <div class="stat-card" style="cursor:pointer" data-goto="maintenance">
              <div>
                <div class="stat-label">Open Issues</div>
                <div class="stat-value">${openMaint.length}</div>
                <div class="stat-meta">${openMaint.filter((m) => m.priority === "High").length} high priority</div>
              </div>
              <div class="stat-icon tone-red">${ICONS.maintenance}</div>
            </div>
          </div>
        </div>
      </section>

      <section class="grid-2 mt-5">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Recent Announcements</h2>
              <p class="card-subtitle">Updates pinned for the household</p>
            </div>
            <button type="button" class="btn btn-soft btn-sm" data-goto="announcements">Notice Board</button>
          </div>
          ${pinnedNotices.length === 0
            ? `<p class="card-subtitle">No announcements posted yet.</p>`
            : `<div class="stack">
                ${pinnedNotices.map((a) => `
                  <div class="task-row" style="align-items:flex-start">
                    <div class="task-main">
                      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:3px">
                        <strong class="task-title">${esc(a.title)}</strong>
                        ${a.pinned ? `<span class="badge badge-blue">Pinned</span>` : ""}
                        <span class="badge ${a.priority === "Urgent" ? "badge-red" : a.priority === "Important" ? "badge-amber" : "badge-neutral"}">${esc(a.priority)}</span>
                      </div>
                      <p style="font-size:12.5px;color:var(--text-secondary)">${esc(a.message.length > 130 ? a.message.slice(0, 130) + "…" : a.message)}</p>
                      <div class="task-meta">By ${esc(roommateName(a.authorId))} • ${esc(formatDateTime(a.createdAt))}</div>
                    </div>
                  </div>
                `).join("")}
              </div>`
          }
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Roommates Snapshot</h2>
              <p class="card-subtitle">Click a member to open their full profile</p>
            </div>
            <button type="button" class="btn btn-soft btn-sm" data-goto="roommates">Manage</button>
          </div>
          <div class="stack">
            ${state.roommates.map((rm) => {
              const rmPending = state.tasks.filter((t) => t.assigneeId === rm.id && t.status === "pending").length;
              const bal = expSummary.netByMember[rm.id]?.pendingShares || 0;
              return `
                <div class="task-row" style="cursor:pointer" data-view-profile="${esc(rm.id)}">
                  ${renderAvatar(rm)}
                  <div class="task-main">
                    <div class="task-title">${esc(rm.name)} ${rm.role === "admin" ? `<span class="badge badge-blue" style="margin-left:4px">Admin</span>` : ""}</div>
                    <div class="task-meta">${rmPending} pending task${rmPending === 1 ? "" : "s"} • Joined ${esc(formatDate(rm.joinDate))}</div>
                  </div>
                  <div style="text-align:right">
                    <div style="font-size:12.5px;font-weight:700;color:${bal > 0 ? "var(--danger)" : "var(--success)"}">${bal > 0 ? money(bal) + " due" : "Settled"}</div>
                    <div style="font-size:11px;color:var(--text-muted)">This month</div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     2. ROOM DETAILS VIEW
     ======================================================================== */
  function renderRoomDetails() {
    const r = state.room;
    const totalFixed = (Number(r.rent) || 0) + (Number(r.electricity) || 0) + (Number(r.water) || 0) + (Number(r.wifi) || 0);
    const divisor = Math.max(state.roommates.length, 1);
    const perPerson = totalFixed / divisor;
    const editable = can("editRoom");

    return `
      ${!editable ? `<div class="perm-banner">${ICONS.lock}<span>Room details are view-only for your role. Contact the Room Admin to enable editing.</span></div>` : ""}

      <div class="card mb-4">
        <div class="card-header" style="flex-wrap:wrap">
          <div>
            <h2 class="card-title" style="font-size:21px">${esc(r.name)}</h2>
            <p class="card-subtitle" style="display:flex;align-items:center;gap:6px;margin-top:4px">${ICONS.pin}<span>${esc(r.roomNumber)} • ${esc(r.address)}</span></p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-soft ${isLocating ? "spin" : ""}" data-action="detect-location" ${editable && !isLocating ? "" : "disabled"}>${ICONS.locate} ${isLocating ? "Detecting…" : "Detect Location"}</button>
            <button type="button" class="btn btn-primary" data-action="edit-room" ${editable ? "" : "disabled"}>${ICONS.edit} Edit Room Details</button>
          </div>
        </div>

        <div class="location-meta-bar mb-4" style="margin-top:0">
          <div class="location-meta-info">
            <span class="badge ${r.latitude != null ? "badge-green" : "badge-neutral"}">
              ${r.latitude != null ? "GPS Linked" : "Manual Address"}
            </span>
            ${r.latitude != null && r.longitude != null
              ? `<span>Coords: <strong>${Number(r.latitude).toFixed(4)}, ${Number(r.longitude).toFixed(4)}</strong></span>
                 <a href="https://www.openstreetmap.org/?mlat=${encodeURIComponent(r.latitude)}&mlon=${encodeURIComponent(r.longitude)}#map=16/${encodeURIComponent(r.latitude)}/${encodeURIComponent(r.longitude)}" target="_blank" rel="noopener noreferrer" style="font-weight:600">View Map ↗</a>`
              : `<span>Click <strong>Detect Location</strong> to fill address from your device GPS.</span>`
            }
            ${r.locationUpdatedAt ? `<span style="color:var(--text-muted)">• Updated ${esc(formatDateTime(r.locationUpdatedAt))}</span>` : ""}
          </div>
          <label class="location-auto-toggle" title="Automatically refresh room address on load once browser location permission is granted">
            <span>Auto-update on open</span>
            <span class="switch">
              <input type="checkbox" id="autoLocationToggle" ${r.autoLocationEnabled ? "checked" : ""} ${editable ? "" : "disabled"} />
              <span class="switch-slider"></span>
            </span>
          </label>
        </div>

        <div class="stats-grid" style="margin-bottom:0">
          <div class="info-tile">
            <div class="info-tile-label">Monthly Rent</div>
            <div class="info-tile-value">${money(r.rent)}</div>
          </div>
          <div class="info-tile">
            <div class="info-tile-label">Security Deposit</div>
            <div class="info-tile-value">${money(r.deposit)}</div>
          </div>
          <div class="info-tile">
            <div class="info-tile-label">Total Fixed Monthly Cost</div>
            <div class="info-tile-value" style="color:var(--primary)">${money(totalFixed)}</div>
          </div>
          <div class="info-tile">
            <div class="info-tile-label">Estimated Share / Person</div>
            <div class="info-tile-value">${money(perPerson)}</div>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Monthly Utilities & Capacity</h2>
              <p class="card-subtitle">Standard recurring charges configured for this room</p>
            </div>
          </div>
          <div class="info-grid">
            <div class="info-tile">
              <div class="info-tile-label">Room Number</div>
              <div class="info-tile-value">${esc(r.roomNumber)}</div>
            </div>
            <div class="info-tile">
              <div class="info-tile-label">Room Capacity</div>
              <div class="info-tile-value">${state.roommates.length} / ${esc(r.capacity)} Occupied</div>
            </div>
            <div class="info-tile">
              <div class="info-tile-label">Electricity (Est.)</div>
              <div class="info-tile-value">${money(r.electricity)}</div>
            </div>
            <div class="info-tile">
              <div class="info-tile-label">Water Charges</div>
              <div class="info-tile-value">${money(r.water)}</div>
            </div>
            <div class="info-tile">
              <div class="info-tile-label">Wi-Fi Plan</div>
              <div class="info-tile-value">${money(r.wifi)}</div>
            </div>
            <div class="info-tile">
              <div class="info-tile-label">Currency</div>
              <div class="info-tile-value">${esc(r.currency || "₹")}</div>
            </div>
          </div>

          <div class="mt-4">
            <div class="info-tile-label" style="margin-bottom:8px">Landlord / Contact Info</div>
            <div class="info-tile" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;align-items:center">
              <strong>${esc(r.landlordName || "Not set")}</strong>
              <span style="color:var(--text-secondary);font-size:13.5px">${esc(r.landlordPhone || "—")}</span>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Facilities & Amenities</h2>
              <p class="card-subtitle">${(r.facilities || []).length} amenities available</p>
            </div>
          </div>
          ${(r.facilities || []).length === 0
            ? `<p class="card-subtitle">No facilities listed. Click Edit Room Details to add some.</p>`
            : `<div class="chip-list">${r.facilities.map((f) => `<span class="chip">${ICONS.check.replace('stroke-width="3"', 'width="13" height="13" stroke-width="2.5"')}${esc(f)}</span>`).join("")}</div>`
          }

          <div class="mt-5">
            <div class="info-tile-label" style="margin-bottom:8px">Room Notes</div>
            <div class="info-tile">
              <p style="font-size:13.5px;color:var(--text-secondary);white-space:pre-line">${esc(r.notes || "No additional notes saved.")}</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function openRoomEditModal() {
    if (!requirePerm("editRoom", "Only Admin (or permitted roommates) can edit room details.")) return;
    const r = state.room;
    let pendingCoords = {
      latitude: r.latitude ?? null,
      longitude: r.longitude ?? null,
      locationUpdatedAt: r.locationUpdatedAt ?? null,
    };
    openModal({
      title: "Edit Room Details",
      subtitle: "Update address, rent, utilities, and facilities",
      size: "lg",
      body: `
        <form id="roomForm" class="form-grid">
          <div class="form-group">
            <label class="form-label" for="rf_name">Room Name *</label>
            <input class="input" id="rf_name" required value="${esc(r.name)}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="rf_number">Room Number *</label>
            <input class="input" id="rf_number" required value="${esc(r.roomNumber)}" />
          </div>
          <div class="form-group full">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
              <label class="form-label" for="rf_address">Complete Address *</label>
              <button type="button" class="btn btn-soft btn-sm" id="rf_detect_btn">${ICONS.locate} Use Current Location</button>
            </div>
            <textarea class="textarea" id="rf_address" required style="min-height:66px">${esc(r.address)}</textarea>
            <div class="form-hint" id="rf_location_hint">${r.latitude != null ? `Saved GPS: ${Number(r.latitude).toFixed(4)}, ${Number(r.longitude).toFixed(4)}` : "Click \"Use Current Location\" to auto-fill via browser geolocation."}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="rf_rent">Monthly Rent</label>
            <input class="input" id="rf_rent" type="number" min="0" step="0.01" value="${esc(r.rent)}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="rf_deposit">Security Deposit</label>
            <input class="input" id="rf_deposit" type="number" min="0" step="0.01" value="${esc(r.deposit)}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="rf_elec">Electricity (Monthly Est.)</label>
            <input class="input" id="rf_elec" type="number" min="0" step="0.01" value="${esc(r.electricity)}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="rf_water">Water Charges</label>
            <input class="input" id="rf_water" type="number" min="0" step="0.01" value="${esc(r.water)}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="rf_wifi">Wi-Fi Charges</label>
            <input class="input" id="rf_wifi" type="number" min="0" step="0.01" value="${esc(r.wifi)}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="rf_cap">Room Capacity</label>
            <input class="input" id="rf_cap" type="number" min="1" max="20" value="${esc(r.capacity)}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="rf_currency">Currency Symbol</label>
            <select class="select" id="rf_currency">
              ${["₹", "$", "€", "£", "¥"].map((c) => `<option value="${c}" ${r.currency === c ? "selected" : ""}>${c}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="rf_landlord">Landlord Name</label>
            <input class="input" id="rf_landlord" value="${esc(r.landlordName || "")}" />
          </div>
          <div class="form-group full">
            <label class="form-label" for="rf_landlord_phone">Landlord Phone</label>
            <input class="input" id="rf_landlord_phone" value="${esc(r.landlordPhone || "")}" />
          </div>
          <div class="form-group full">
            <label class="form-label" for="rf_facilities">Facilities (comma-separated)</label>
            <input class="input" id="rf_facilities" value="${esc((r.facilities || []).join(", "))}" placeholder="Wi-Fi, Washing Machine, Balcony, AC" />
          </div>
          <div class="form-group full">
            <label class="form-label" for="rf_notes">Room Notes</label>
            <textarea class="textarea" id="rf_notes" style="min-height:68px">${esc(r.notes || "")}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
        <button type="submit" form="roomForm" class="btn btn-primary">Save Changes</button>
      `,
      onMount: (body, footer) => {
        footer.querySelector("[data-close-modal]").addEventListener("click", closeModal);
        const detectBtn = body.querySelector("#rf_detect_btn");
        const hintEl = body.querySelector("#rf_location_hint");
        const addrEl = body.querySelector("#rf_address");
        detectBtn.addEventListener("click", async () => {
          detectBtn.disabled = true;
          detectBtn.classList.add("spin");
          detectBtn.innerHTML = `${ICONS.locate} Detecting…`;
          hintEl.textContent = "Requesting your device location…";
          try {
            const loc = await fetchCurrentLocation();
            addrEl.value = loc.address;
            pendingCoords = {
              latitude: loc.latitude,
              longitude: loc.longitude,
              locationUpdatedAt: new Date().toISOString(),
            };
            hintEl.textContent = `Detected GPS: ${loc.latitude.toFixed(4)}, ${loc.longitude.toFixed(4)}${loc.geocoded ? "" : " (coordinates only — offline or geocoder unavailable)"}`;
            showToast(loc.geocoded ? "Address filled from your current location!" : "Coordinates captured (address lookup unavailable).", loc.geocoded ? "success" : "warning");
          } catch (err) {
            hintEl.textContent = err.message;
            showToast(err.message, "error");
          } finally {
            detectBtn.disabled = false;
            detectBtn.classList.remove("spin");
            detectBtn.innerHTML = `${ICONS.locate} Use Current Location`;
          }
        });
        body.querySelector("#roomForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const name = body.querySelector("#rf_name").value.trim();
          const number = body.querySelector("#rf_number").value.trim();
          const address = body.querySelector("#rf_address").value.trim();
          if (!name || !number || !address) return showToast("Please fill required fields.", "error");
          state.room = {
            ...state.room,
            name,
            roomNumber: number,
            address,
            rent: Number(body.querySelector("#rf_rent").value) || 0,
            deposit: Number(body.querySelector("#rf_deposit").value) || 0,
            electricity: Number(body.querySelector("#rf_elec").value) || 0,
            water: Number(body.querySelector("#rf_water").value) || 0,
            wifi: Number(body.querySelector("#rf_wifi").value) || 0,
            capacity: Math.max(1, Number(body.querySelector("#rf_cap").value) || 1),
            currency: body.querySelector("#rf_currency").value,
            landlordName: body.querySelector("#rf_landlord").value.trim(),
            landlordPhone: body.querySelector("#rf_landlord_phone").value.trim(),
            facilities: body.querySelector("#rf_facilities").value.split(",").map((s) => s.trim()).filter(Boolean),
            notes: body.querySelector("#rf_notes").value.trim(),
            latitude: pendingCoords.latitude,
            longitude: pendingCoords.longitude,
            locationUpdatedAt: pendingCoords.locationUpdatedAt,
          };
          saveState();
          closeModal();
          renderCurrentView();
          showToast("Room details updated.", "success");
        });
      },
    });
  }

  /* ========================================================================
     3. ROOMMATES VIEW
     ======================================================================== */
  function renderRoommates() {
    const canManage = can("manageMembers");
    const thisMonthSummary = computeExpenseSummary(getMonthExpenses(currentMonthISO()));

    return `
      ${!canManage ? `<div class="perm-banner">${ICONS.lock}<span>Only the Room Admin can add, edit, or remove roommates. Click any card to view their profile.</span></div>` : ""}

      <div class="section-toolbar">
        <div class="toolbar-filters">
          <span class="badge badge-blue">${state.roommates.length} of ${state.room.capacity} seats filled</span>
          <span class="badge badge-neutral">${state.roommates.filter((r) => r.role === "admin").length} Admin</span>
        </div>
        <div class="toolbar-actions">
          <button type="button" class="btn btn-primary" data-action="add-roommate" ${canManage ? "" : "disabled"}>${ICONS.plus} Add Roommate</button>
        </div>
      </div>

      <div class="roommate-grid">
        ${state.roommates.map((rm) => {
          const pendingTasks = state.tasks.filter((t) => t.assigneeId === rm.id && t.status === "pending").length;
          const doneTasks = state.tasks.filter((t) => t.assigneeId === rm.id && t.status === "completed").length;
          const pendingPay = thisMonthSummary.netByMember[rm.id]?.pendingShares || 0;
          return `
            <article class="roommate-card" data-view-profile="${esc(rm.id)}">
              <div class="roommate-card-top">
                ${renderAvatar(rm, "avatar-lg")}
                <div class="roommate-info">
                  <h3>${esc(rm.name)}</h3>
                  <p>Joined ${esc(formatDate(rm.joinDate))}</p>
                  <div style="margin-top:5px">
                    <span class="badge ${rm.role === "admin" ? "badge-blue" : "badge-purple"}">${rm.role === "admin" ? "Room Admin" : "Roommate"}</span>
                  </div>
                </div>
              </div>

              <div class="roommate-contact">
                <span>${ICONS.phone} ${esc(rm.phone)}</span>
                <span>${ICONS.mail} ${esc(rm.email)}</span>
              </div>

              <div class="roommate-stats-mini">
                <div><strong>${pendingTasks}</strong><small>Pending</small></div>
                <div><strong>${doneTasks}</strong><small>Done</small></div>
                <div><strong style="color:${pendingPay > 0 ? "var(--danger)" : "var(--success)"}">${money(pendingPay)}</strong><small>Due</small></div>
              </div>

              <div class="roommate-card-footer" data-stop-prop>
                <button type="button" class="btn btn-soft btn-sm" data-view-profile="${esc(rm.id)}">View Profile</button>
                <div style="display:flex;gap:6px">
                  <button type="button" class="icon-btn icon-btn-sm" data-edit-roommate="${esc(rm.id)}" ${canManage ? "" : "disabled"} title="Edit roommate">${ICONS.edit}</button>
                  <button type="button" class="icon-btn icon-btn-sm danger" data-delete-roommate="${esc(rm.id)}" ${canManage ? "" : "disabled"} title="Remove roommate">${ICONS.trash}</button>
                </div>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    `;
  }

  function openProfileModal(id) {
    const rm = getRoommate(id);
    if (!rm) return;
    const assignedTasks = state.tasks.filter((t) => t.assigneeId === rm.id);
    const shoppingItems = state.shopping.filter((s) => s.assigneeId === rm.id && !s.purchased);
    const monthExp = computeExpenseSummary(getMonthExpenses(currentMonthISO()));
    const memberExp = monthExp.netByMember[rm.id] || { paidOut: 0, shareOwed: 0, pendingShares: 0 };

    openModal({
      title: "Roommate Profile",
      size: "lg",
      body: `
        <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin-bottom:18px">
          ${renderAvatar(rm, "avatar-xl")}
          <div style="flex:1;min-width:200px">
            <h3 style="font-size:21px;font-weight:800">${esc(rm.name)}</h3>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">
              <span class="badge ${rm.role === "admin" ? "badge-blue" : "badge-purple"}">${rm.role === "admin" ? "Room Admin" : "Roommate"}</span>
              <span class="badge badge-neutral">Joined ${esc(formatDate(rm.joinDate))}</span>
            </div>
            ${rm.bio ? `<p style="font-size:13.5px;color:var(--text-secondary);margin-top:8px">${esc(rm.bio)}</p>` : ""}
          </div>
        </div>

        <div class="info-grid mb-4">
          <div class="info-tile">
            <div class="info-tile-label">Phone Number</div>
            <div class="info-tile-value" style="font-size:14.5px">${esc(rm.phone)}</div>
          </div>
          <div class="info-tile">
            <div class="info-tile-label">Email Address</div>
            <div class="info-tile-value" style="font-size:14.5px;word-break:break-all">${esc(rm.email)}</div>
          </div>
          <div class="info-tile">
            <div class="info-tile-label">Paid Out This Month</div>
            <div class="info-tile-value" style="color:var(--primary)">${money(memberExp.paidOut)}</div>
          </div>
          <div class="info-tile">
            <div class="info-tile-label">Pending Share Due</div>
            <div class="info-tile-value" style="color:${memberExp.pendingShares > 0 ? "var(--danger)" : "var(--success)"}">${money(memberExp.pendingShares)}</div>
          </div>
        </div>

        <h4 style="font-size:14px;font-weight:700;margin-bottom:8px">Assigned Work (${assignedTasks.length})</h4>
        ${assignedTasks.length === 0
          ? `<p class="card-subtitle mb-4">No tasks currently assigned.</p>`
          : `<div class="stack mb-4">
              ${assignedTasks.map((t) => `
                <div class="task-row" style="padding:9px 12px">
                  <span class="badge ${t.status === "completed" ? "badge-green" : "badge-amber"}">${t.status === "completed" ? "Done" : "Pending"}</span>
                  <div class="task-main"><strong style="font-size:13.5px">${esc(t.title)}</strong></div>
                  <span class="badge badge-neutral">${esc(t.frequency)}</span>
                </div>
              `).join("")}
            </div>`
        }

        <h4 style="font-size:14px;font-weight:700;margin-bottom:8px">Assigned Shopping (${shoppingItems.length} remaining)</h4>
        ${shoppingItems.length === 0
          ? `<p class="card-subtitle">No pending shopping items assigned.</p>`
          : `<div class="chip-list">${shoppingItems.map((s) => `<span class="chip">${esc(s.name)} (${esc(s.quantity)})</span>`).join("")}</div>`
        }
      `,
      footer: `
        <button type="button" class="btn btn-secondary" data-close-modal>Close</button>
        ${can("manageMembers") ? `<button type="button" class="btn btn-primary" data-prof-edit>${ICONS.edit} Edit Profile</button>` : ""}
      `,
      onMount: (_b, footer) => {
        footer.querySelector("[data-close-modal]").addEventListener("click", closeModal);
        footer.querySelector("[data-prof-edit]")?.addEventListener("click", () => {
          closeModal();
          openRoommateModal(rm.id);
        });
      },
    });
  }

  function openRoommateModal(editId = null) {
    if (!requirePerm("manageMembers", "Only Admin can add or edit roommates.")) return;
    const existing = editId ? getRoommate(editId) : null;
    let photoData = existing?.photo || "";
    let chosenColor = existing?.color || AVATAR_COLORS[state.roommates.length % AVATAR_COLORS.length];

    openModal({
      title: existing ? "Edit Roommate" : "Add Roommate",
      subtitle: existing ? `Update ${existing.name}'s details` : "Add someone sharing this room",
      body: `
        <form id="rmForm" class="form-grid">
          <div class="form-group full" style="flex-direction:row;align-items:center;gap:16px">
            <div id="rmAvatarPreview">${renderAvatar({ name: existing?.name || "New", color: chosenColor, photo: photoData }, "avatar-lg")}</div>
            <div style="flex:1">
              <label class="form-label" for="rm_photo">Profile Photo (Optional)</label>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;align-items:center">
                <input type="file" id="rm_photo" accept="image/*" style="font-size:12px;max-width:220px" />
                <button type="button" class="btn btn-secondary btn-sm" id="rm_clear_photo">Remove Photo</button>
              </div>
              <div class="form-hint">Or pick a badge color below:</div>
              <div class="swatch-row mt-4" style="margin-top:6px" id="rmSwatches">
                ${AVATAR_COLORS.map((c) => `<button type="button" class="swatch ${c === chosenColor ? "selected" : ""}" data-color="${c}" style="background:${c}" aria-label="Color ${c}"></button>`).join("")}
              </div>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="rm_name">Full Name *</label>
            <input class="input" id="rm_name" required value="${esc(existing?.name || "")}" placeholder="e.g. Karthik Reddy" />
          </div>
          <div class="form-group">
            <label class="form-label" for="rm_role">Role</label>
            <select class="select" id="rm_role">
              <option value="member" ${(!existing || existing.role === "member") ? "selected" : ""}>Roommate</option>
              <option value="admin" ${existing?.role === "admin" ? "selected" : ""}>Room Admin</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="rm_phone">Phone Number *</label>
            <input class="input" id="rm_phone" required value="${esc(existing?.phone || "")}" placeholder="+91 98765 00000" />
          </div>
          <div class="form-group">
            <label class="form-label" for="rm_email">Email Address *</label>
            <input class="input" id="rm_email" type="email" required value="${esc(existing?.email || "")}" placeholder="name@example.com" />
          </div>
          <div class="form-group">
            <label class="form-label" for="rm_join">Joining Date *</label>
            <input class="input" id="rm_join" type="date" required value="${esc(existing?.joinDate || todayISO())}" />
          </div>
          <div class="form-group full">
            <label class="form-label" for="rm_bio">Short Bio / Notes</label>
            <textarea class="textarea" id="rm_bio" style="min-height:64px" placeholder="Schedule preferences, role in house, etc.">${esc(existing?.bio || "")}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
        <button type="submit" form="rmForm" class="btn btn-primary">${existing ? "Save Changes" : "Add Roommate"}</button>
      `,
      onMount: (body, footer) => {
        footer.querySelector("[data-close-modal]").addEventListener("click", closeModal);
        const preview = body.querySelector("#rmAvatarPreview");
        const refreshPreview = () => {
          const n = body.querySelector("#rm_name").value.trim() || "New";
          preview.innerHTML = renderAvatar({ name: n, color: chosenColor, photo: photoData }, "avatar-lg");
        };
        body.querySelector("#rm_name").addEventListener("input", refreshPreview);
        body.querySelectorAll(".swatch").forEach((sw) => {
          sw.addEventListener("click", () => {
            chosenColor = sw.dataset.color;
            body.querySelectorAll(".swatch").forEach((s) => s.classList.remove("selected"));
            sw.classList.add("selected");
            refreshPreview();
          });
        });
        body.querySelector("#rm_clear_photo").addEventListener("click", () => {
          photoData = "";
          body.querySelector("#rm_photo").value = "";
          refreshPreview();
        });
        body.querySelector("#rm_photo").addEventListener("change", (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          if (file.size > 1.5 * 1024 * 1024) {
            showToast("Please choose an image smaller than 1.5 MB.", "warning");
            e.target.value = "";
            return;
          }
          const reader = new FileReader();
          reader.onload = () => {
            photoData = reader.result;
            refreshPreview();
          };
          reader.readAsDataURL(file);
        });

        body.querySelector("#rmForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const name = body.querySelector("#rm_name").value.trim();
          const role = body.querySelector("#rm_role").value;
          const phone = body.querySelector("#rm_phone").value.trim();
          const email = body.querySelector("#rm_email").value.trim();
          const joinDate = body.querySelector("#rm_join").value;
          const bio = body.querySelector("#rm_bio").value.trim();

          if (existing) {
            const adminCount = state.roommates.filter((r) => r.role === "admin").length;
            if (existing.role === "admin" && role !== "admin" && adminCount <= 1) {
              return showToast("At least one Room Admin is required.", "error");
            }
            Object.assign(existing, { name, role, phone, email, joinDate, bio, color: chosenColor, photo: photoData });
            showToast(`${name} updated.`, "success");
          } else {
            state.roommates.push({ id: uid("rm"), name, role, phone, email, joinDate, bio, color: chosenColor, photo: photoData });
            showToast(`${name} added to the room!`, "success");
          }
          saveState();
          closeModal();
          renderCurrentView();
        });
      },
    });
  }

  function deleteRoommate(id) {
    if (!requirePerm("manageMembers", "Only Admin can remove roommates.")) return;
    const rm = getRoommate(id);
    if (!rm) return;
    if (state.roommates.length <= 1) return showToast("You must keep at least one roommate.", "error");
    if (rm.role === "admin" && state.roommates.filter((r) => r.role === "admin").length <= 1) {
      return showToast("Promote another roommate to Admin before removing the only Admin.", "error");
    }
    confirmAction({
      title: `Remove ${rm.name}?`,
      message: "Their assigned tasks will become unassigned. Past records remain safe.",
      okLabel: "Remove",
      onConfirm: () => {
        state.roommates = state.roommates.filter((r) => r.id !== id);
        state.tasks.forEach((t) => { if (t.assigneeId === id) t.assigneeId = state.roommates[0]?.id || null; });
        state.shopping.forEach((s) => { if (s.assigneeId === id) s.assigneeId = null; });
        if (state.activeUserId === id) state.activeUserId = state.roommates[0].id;
        saveState();
        renderCurrentView();
        showToast(`${rm.name} removed.`, "success");
      },
    });
  }

  /* ========================================================================
     4. WORK ALLOTMENT VIEW (Tasks / Weekly Schedule / History / Rotation)
     ======================================================================== */
  function renderWork() {
    const canManage = can("manageAllTasks");
    const canRotate = can("rotateTasks");

    const filtered = state.tasks.filter((t) => {
      if (filters.workFreq !== "all" && t.frequency !== filters.workFreq) return false;
      if (filters.workStatus !== "all" && t.status !== filters.workStatus) return false;
      if (filters.workAssignee !== "all" && t.assigneeId !== filters.workAssignee) return false;
      if (filters.workSearch && !t.title.toLowerCase().includes(filters.workSearch.toLowerCase())) return false;
      return true;
    });

    const historyFiltered = state.workHistory.filter((h) => {
      if (!filters.historySearch) return true;
      const q = filters.historySearch.toLowerCase();
      return (
        h.taskTitle.toLowerCase().includes(q) ||
        (h.actorName || "").toLowerCase().includes(q) ||
        (h.note || "").toLowerCase().includes(q) ||
        roommateName(h.roommateId).toLowerCase().includes(q)
      );
    });

    return `
      <div class="section-toolbar">
        <div class="tabs" style="margin-bottom:0">
          <button type="button" class="tab-btn ${workSubTab === "tasks" ? "active" : ""}" data-work-tab="tasks">All Tasks (${state.tasks.length})</button>
          <button type="button" class="tab-btn ${workSubTab === "schedule" ? "active" : ""}" data-work-tab="schedule">Weekly Schedule</button>
          <button type="button" class="tab-btn ${workSubTab === "history" ? "active" : ""}" data-work-tab="history">Work History (${state.workHistory.length})</button>
        </div>

        <div class="toolbar-actions">
          <button type="button" class="btn btn-soft" data-action="rotate-tasks" ${canRotate ? "" : "disabled"}>${ICONS.rotate} Auto Rotate</button>
          <button type="button" class="btn btn-primary" data-action="add-task" ${canManage ? "" : "disabled"}>${ICONS.plus} Add Task</button>
        </div>
      </div>

      ${workSubTab === "tasks" ? `
        <div class="section-toolbar">
          <div class="toolbar-filters">
            <div class="search-wrap">
              ${ICONS.search}
              <input class="input" id="workSearchInput" placeholder="Search tasks…" value="${esc(filters.workSearch)}" />
            </div>
            <select class="select select-sm" id="workFreqFilter">
              <option value="all" ${filters.workFreq === "all" ? "selected" : ""}>All Frequencies</option>
              <option value="daily" ${filters.workFreq === "daily" ? "selected" : ""}>Daily</option>
              <option value="weekly" ${filters.workFreq === "weekly" ? "selected" : ""}>Weekly</option>
            </select>
            <select class="select select-sm" id="workStatusFilter">
              <option value="all" ${filters.workStatus === "all" ? "selected" : ""}>All Status</option>
              <option value="pending" ${filters.workStatus === "pending" ? "selected" : ""}>Pending</option>
              <option value="completed" ${filters.workStatus === "completed" ? "selected" : ""}>Completed</option>
            </select>
            <select class="select select-sm" id="workAssigneeFilter">
              <option value="all" ${filters.workAssignee === "all" ? "selected" : ""}>All Roommates</option>
              ${state.roommates.map((r) => `<option value="${esc(r.id)}" ${filters.workAssignee === r.id ? "selected" : ""}>${esc(r.name)}</option>`).join("")}
            </select>
          </div>
        </div>

        ${filtered.length === 0
          ? `<div class="empty-state">
              <div class="empty-state-icon">${ICONS.work}</div>
              <h3>No matching tasks</h3>
              <p>Try adjusting your filters or create a new chore responsibility.</p>
              ${canManage ? `<button type="button" class="btn btn-primary" data-action="add-task">${ICONS.plus} Add Task</button>` : ""}
            </div>`
          : `<div class="stack">
              ${filtered.map((t) => {
                const rm = getRoommate(t.assigneeId);
                const done = t.status === "completed";
                const toggleAllowed = canToggleTask(t);
                return `
                  <div class="task-row ${done ? "is-done" : ""}">
                    <button type="button" class="check-circle ${done ? "checked" : ""}" data-toggle-task="${esc(t.id)}" ${toggleAllowed ? "" : "disabled"} title="${toggleAllowed ? "Toggle status" : "Only assignee or Admin"}">
                      ${done ? ICONS.check : ""}
                    </button>
                    <div class="task-main">
                      <div class="task-title">${esc(t.title)}</div>
                      <div class="task-meta">
                        <span class="badge ${t.frequency === "daily" ? "badge-blue" : "badge-purple"}">${t.frequency === "daily" ? "Daily" : "Weekly"}</span>
                        <span class="badge ${t.priority === "High" ? "badge-red" : t.priority === "Medium" ? "badge-amber" : "badge-neutral"}">${esc(t.priority)}</span>
                        <span>${ICONS.calendar.replace("<svg ", '<svg width="12" height="12" style="vertical-align:-2px" ')} ${esc((t.days || []).join(", ") || "—")}</span>
                        ${t.notes ? `<span>• ${esc(t.notes)}</span>` : ""}
                      </div>
                    </div>
                    <div class="task-actions">
                      <select class="select select-sm" style="min-width:130px;padding:5px 8px" data-reassign-task="${esc(t.id)}" ${canManage ? "" : "disabled"} title="Reassign roommate">
                        ${state.roommates.map((r) => `<option value="${esc(r.id)}" ${r.id === t.assigneeId ? "selected" : ""}>${esc(r.name)}</option>`).join("")}
                      </select>
                      <button type="button" class="icon-btn icon-btn-sm" data-edit-task="${esc(t.id)}" ${canManage ? "" : "disabled"} title="Edit task">${ICONS.edit}</button>
                      <button type="button" class="icon-btn icon-btn-sm danger" data-delete-task="${esc(t.id)}" ${canManage ? "" : "disabled"} title="Delete task">${ICONS.trash}</button>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>`
        }
      ` : ""}

      ${workSubTab === "schedule" ? `
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Weekly Work Schedule</h2>
              <p class="card-subtitle">Click any task pill to toggle completed/pending status</p>
            </div>
            <span class="badge badge-blue">Today: ${esc(FULL_DAYS[todayDayKey()])}</span>
          </div>
          <div class="schedule-scroll">
            <div class="schedule-grid">
              ${DAYS.map((day) => {
                const isToday = day === todayDayKey();
                const dayTasks = state.tasks.filter((t) => (t.days || []).includes(day));
                return `
                  <div class="day-col ${isToday ? "today" : ""}">
                    <div class="day-col-header">
                      <span>${esc(FULL_DAYS[day])}</span>
                      <span style="opacity:0.85">${dayTasks.length}</span>
                    </div>
                    <div class="day-col-body">
                      ${dayTasks.length === 0
                        ? `<p style="font-size:12px;color:var(--text-muted);text-align:center;padding:18px 0">No chores</p>`
                        : dayTasks.map((t) => {
                            const rm = getRoommate(t.assigneeId);
                            const done = t.status === "completed";
                            return `
                              <button type="button" class="schedule-pill ${done ? "done" : ""}" data-toggle-task="${esc(t.id)}">
                                <strong>${esc(t.title)}</strong>
                                <span>${renderAvatar(rm, "avatar-xs")} ${esc(rm?.name?.split(" ")[0] || "—")}</span>
                              </button>
                            `;
                          }).join("")
                      }
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </div>
      ` : ""}

      ${workSubTab === "history" ? `
        <div class="section-toolbar">
          <div class="toolbar-filters">
            <div class="search-wrap">
              ${ICONS.search}
              <input class="input" id="historySearchInput" placeholder="Search work history…" value="${esc(filters.historySearch)}" />
            </div>
          </div>
          ${isAdmin() && state.workHistory.length > 0 ? `<button type="button" class="btn btn-danger-soft btn-sm" data-action="clear-history">${ICONS.trash} Clear History</button>` : ""}
        </div>

        ${historyFiltered.length === 0
          ? `<div class="empty-state">
              <div class="empty-state-icon">${ICONS.clock}</div>
              <h3>No work history yet</h3>
              <p>Completions, reassignments, and automatic rotations are logged here automatically.</p>
            </div>`
          : `<div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>When</th>
                    <th>Task</th>
                    <th>Action</th>
                    <th>Updated By</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  ${historyFiltered.map((h) => {
                    const badgeClass =
                      h.action === "completed" ? "badge-green" :
                      h.action === "rotated" ? "badge-blue" :
                      h.action === "reassigned" ? "badge-purple" :
                      h.action === "pending" ? "badge-amber" : "badge-neutral";
                    return `
                      <tr>
                        <td style="white-space:nowrap;color:var(--text-muted)">${esc(formatDateTime(h.timestamp))}</td>
                        <td><strong>${esc(h.taskTitle)}</strong></td>
                        <td><span class="badge ${badgeClass}">${esc(h.action)}</span></td>
                        <td>${esc(h.actorName || "—")}</td>
                        <td style="color:var(--text-secondary)">${esc(h.note || "—")}</td>
                      </tr>
                    `;
                  }).join("")}
                </tbody>
              </table>
            </div>`
        }
      ` : ""}
    `;
  }

  function toggleTaskStatus(id) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    if (!canToggleTask(task)) {
      return showToast("You can only update tasks assigned to you.", "warning");
    }
    const next = task.status === "completed" ? "pending" : "completed";
    task.status = next;
    if (next === "completed") task.lastCompletedAt = todayISO();
    addWorkHistory(task.title, next, task.assigneeId, `Marked ${next} by ${getActiveUser()?.name}.`);
    saveState();
    renderCurrentView();
    showToast(`"${task.title}" marked ${next}.`, next === "completed" ? "success" : "info");
  }

  function rotateTasksModal() {
    if (!requirePerm("rotateTasks", "Only Admin (or permitted roommates) can rotate work.")) return;
    if (state.roommates.length < 2) return showToast("Add at least 2 roommates to rotate work.", "warning");
    openModal({
      title: "Automatic Work Rotation",
      subtitle: "Cyclically shift assigned tasks to the next roommate in order",
      body: `
        <form id="rotateForm" class="stack">
          <div class="form-group">
            <label class="form-label" for="rot_scope">Which tasks should rotate?</label>
            <select class="select" id="rot_scope">
              <option value="all">All tasks (daily & weekly)</option>
              <option value="daily">Daily tasks only</option>
              <option value="weekly">Weekly tasks only</option>
            </select>
          </div>
          <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;cursor:pointer">
            <input type="checkbox" id="rot_reset" checked />
            Reset rotated tasks back to <strong>Pending</strong> for the new cycle
          </label>
          <div class="info-tile" style="font-size:13px;color:var(--text-secondary)">
            Rotation order: <strong>${state.roommates.map((r) => esc(r.name.split(" ")[0])).join(" → ")} → ${esc(state.roommates[0].name.split(" ")[0])}</strong>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
        <button type="submit" form="rotateForm" class="btn btn-primary">${ICONS.rotate} Rotate Now</button>
      `,
      onMount: (body, footer) => {
        footer.querySelector("[data-close-modal]").addEventListener("click", closeModal);
        body.querySelector("#rotateForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const scope = body.querySelector("#rot_scope").value;
          const resetPending = body.querySelector("#rot_reset").checked;
          const ids = state.roommates.map((r) => r.id);
          let count = 0;
          state.tasks.forEach((t) => {
            if (scope !== "all" && t.frequency !== scope) return;
            const idx = ids.indexOf(t.assigneeId);
            const nextId = ids[(idx + 1) % ids.length];
            t.assigneeId = nextId;
            if (resetPending) t.status = "pending";
            count++;
          });
          addWorkHistory(`${count} task${count === 1 ? "" : "s"} (${scope})`, "rotated", null, `Rotated cyclically across ${state.roommates.length} roommates${resetPending ? " and reset to pending" : ""}.`);
          saveState();
          closeModal();
          renderCurrentView();
          showToast(`Rotated ${count} tasks to the next roommate!`, "success");
        });
      },
    });
  }

  function openTaskModal(editId = null) {
    if (!requirePerm("manageAllTasks", "Only Admin (or permitted roommates) can add or edit tasks.")) return;
    const existing = editId ? state.tasks.find((t) => t.id === editId) : null;
    const selectedDays = existing?.days || [todayDayKey()];

    openModal({
      title: existing ? "Edit Task" : "Assign New Task",
      subtitle: "Schedule daily or weekly roommate responsibilities",
      body: `
        <form id="taskForm" class="form-grid">
          <div class="form-group full">
            <label class="form-label" for="tk_title">Task Title *</label>
            <input class="input" id="tk_title" required value="${esc(existing?.title || "")}" placeholder="e.g. Clean living room, Wash utensils" />
          </div>
          <div class="form-group">
            <label class="form-label" for="tk_assignee">Assign To *</label>
            <select class="select" id="tk_assignee" required>
              ${state.roommates.map((r) => `<option value="${esc(r.id)}" ${existing?.assigneeId === r.id ? "selected" : ""}>${esc(r.name)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="tk_freq">Frequency</label>
            <select class="select" id="tk_freq">
              <option value="daily" ${(!existing || existing.frequency === "daily") ? "selected" : ""}>Daily</option>
              <option value="weekly" ${existing?.frequency === "weekly" ? "selected" : ""}>Weekly</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="tk_priority">Priority</label>
            <select class="select" id="tk_priority">
              ${["Low", "Medium", "High"].map((p) => `<option value="${p}" ${(existing?.priority || "Medium") === p ? "selected" : ""}>${p}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="tk_status">Status</label>
            <select class="select" id="tk_status">
              <option value="pending" ${(!existing || existing.status === "pending") ? "selected" : ""}>Pending</option>
              <option value="completed" ${existing?.status === "completed" ? "selected" : ""}>Completed</option>
            </select>
          </div>
          <div class="form-group full">
            <label class="form-label">Scheduled Days *</label>
            <div style="display:flex;flex-wrap:wrap;gap:6px" id="tkDays">
              ${DAYS.map((d) => `
                <label class="chip" style="cursor:pointer;background:${selectedDays.includes(d) ? "var(--primary)" : "var(--surface-hover)"};color:${selectedDays.includes(d) ? "#fff" : "var(--text-secondary)"}">
                  <input type="checkbox" value="${d}" ${selectedDays.includes(d) ? "checked" : ""} style="display:none" />
                  ${d}
                </label>
              `).join("")}
            </div>
            <div style="display:flex;gap:8px;margin-top:6px">
              <button type="button" class="btn btn-secondary btn-sm" id="tkAllDays">Every day</button>
              <button type="button" class="btn btn-secondary btn-sm" id="tkWeekdays">Weekdays</button>
              <button type="button" class="btn btn-secondary btn-sm" id="tkWeekends">Weekends</button>
            </div>
          </div>
          <div class="form-group full">
            <label class="form-label" for="tk_notes">Notes / Checklist</label>
            <textarea class="textarea" id="tk_notes" style="min-height:66px">${esc(existing?.notes || "")}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
        <button type="submit" form="taskForm" class="btn btn-primary">${existing ? "Save Task" : "Assign Task"}</button>
      `,
      onMount: (body, footer) => {
        footer.querySelector("[data-close-modal]").addEventListener("click", closeModal);
        const syncDayStyles = () => {
          body.querySelectorAll("#tkDays label").forEach((lbl) => {
            const cb = lbl.querySelector("input");
            lbl.style.background = cb.checked ? "var(--primary)" : "var(--surface-hover)";
            lbl.style.color = cb.checked ? "#fff" : "var(--text-secondary)";
          });
        };
        body.querySelectorAll("#tkDays input").forEach((cb) => cb.addEventListener("change", syncDayStyles));
        const setDays = (arr) => {
          body.querySelectorAll("#tkDays input").forEach((cb) => { cb.checked = arr.includes(cb.value); });
          syncDayStyles();
        };
        body.querySelector("#tkAllDays").addEventListener("click", () => setDays(DAYS));
        body.querySelector("#tkWeekdays").addEventListener("click", () => setDays(["Mon", "Tue", "Wed", "Thu", "Fri"]));
        body.querySelector("#tkWeekends").addEventListener("click", () => setDays(["Sat", "Sun"]));

        body.querySelector("#taskForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const title = body.querySelector("#tk_title").value.trim();
          const assigneeId = body.querySelector("#tk_assignee").value;
          const frequency = body.querySelector("#tk_freq").value;
          const priority = body.querySelector("#tk_priority").value;
          const status = body.querySelector("#tk_status").value;
          const notes = body.querySelector("#tk_notes").value.trim();
          const days = Array.from(body.querySelectorAll("#tkDays input:checked")).map((cb) => cb.value);
          if (!days.length) return showToast("Select at least one day.", "warning");

          if (existing) {
            Object.assign(existing, { title, assigneeId, frequency, priority, status, notes, days });
            addWorkHistory(title, "updated", assigneeId, `Task updated & assigned to ${roommateName(assigneeId)}.`);
            showToast("Task updated.", "success");
          } else {
            state.tasks.unshift({ id: uid("tk"), title, assigneeId, frequency, priority, status, notes, days, dueDate: todayISO() });
            addWorkHistory(title, "created", assigneeId, `Assigned to ${roommateName(assigneeId)} (${frequency}).`);
            showToast("Task assigned!", "success");
          }
          saveState();
          closeModal();
          renderCurrentView();
        });
      },
    });
  }

  /* ========================================================================
     5. EXPENSE MANAGEMENT VIEW
     ======================================================================== */
  function renderExpenses() {
    const canEdit = can("editExpenses");
    const monthList = getMonthExpenses(filters.expenseMonth);
    const summary = computeExpenseSummary(monthList);

    const filtered = monthList
      .filter((ex) => {
        if (filters.expenseCategory !== "all" && ex.category !== filters.expenseCategory) return false;
        if (filters.expenseStatus === "paid") return ex.shares.every((s) => s.paid);
        if (filters.expenseStatus === "pending") return ex.shares.some((s) => !s.paid);
        return true;
      })
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));

    const categoryEntries = Object.entries(summary.byCategory).sort((a, b) => b[1] - a[1]);

    return `
      <div class="section-toolbar">
        <div class="toolbar-filters">
          <input type="month" class="input input-sm" id="expenseMonthFilter" value="${esc(filters.expenseMonth)}" />
          <select class="select select-sm" id="expenseCatFilter">
            <option value="all" ${filters.expenseCategory === "all" ? "selected" : ""}>All Categories</option>
            ${EXPENSE_CATEGORIES.map((c) => `<option value="${esc(c)}" ${filters.expenseCategory === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
          </select>
          <select class="select select-sm" id="expenseStatusFilter">
            <option value="all" ${filters.expenseStatus === "all" ? "selected" : ""}>All Status</option>
            <option value="pending" ${filters.expenseStatus === "pending" ? "selected" : ""}>Has Pending</option>
            <option value="paid" ${filters.expenseStatus === "paid" ? "selected" : ""}>Fully Settled</option>
          </select>
        </div>
        <div class="toolbar-actions">
          <button type="button" class="btn btn-primary" data-action="add-expense">${ICONS.plus} Add Expense</button>
        </div>
      </div>

      <section class="stats-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">
        <div class="stat-card">
          <div>
            <div class="stat-label">${esc(formatMonthLabel(filters.expenseMonth))} Total</div>
            <div class="stat-value">${money(summary.total)}</div>
            <div class="stat-meta">${monthList.length} bill${monthList.length === 1 ? "" : "s"} recorded</div>
          </div>
          <div class="stat-icon tone-blue">${ICONS.expenses}</div>
        </div>
        <div class="stat-card">
          <div>
            <div class="stat-label">Collected / Paid Shares</div>
            <div class="stat-value" style="color:var(--success)">${money(summary.totalCollected)}</div>
            <div class="stat-meta">${summary.total ? Math.round((summary.totalCollected / summary.total) * 100) : 0}% settled</div>
          </div>
          <div class="stat-icon tone-green">${ICONS.check}</div>
        </div>
        <div class="stat-card">
          <div>
            <div class="stat-label">Pending Payments</div>
            <div class="stat-value" style="color:var(--danger)">${money(summary.totalPending)}</div>
            <div class="stat-meta">${monthList.filter((e) => e.shares.some((s) => !s.paid)).length} bills awaiting shares</div>
          </div>
          <div class="stat-icon tone-amber">${ICONS.alert}</div>
        </div>
      </section>

      <div class="grid-2 mb-4">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Monthly Category Breakdown</h2>
          </div>
          ${categoryEntries.length === 0
            ? `<p class="card-subtitle">No expenses for ${esc(formatMonthLabel(filters.expenseMonth))}.</p>`
            : `<div class="stack">
                ${categoryEntries.map(([cat, amt]) => {
                  const pct = summary.total ? Math.round((amt / summary.total) * 100) : 0;
                  return `
                    <div class="bar-row">
                      <div class="bar-row-top">
                        <span>${esc(cat)}</span>
                        <strong>${money(amt)} <span style="color:var(--text-muted);font-weight:500">(${pct}%)</span></strong>
                      </div>
                      <div class="bar-track">
                        <div class="bar-fill" style="width:${pct}%;background:${EXPENSE_COLORS[cat] || "#2563eb"}"></div>
                      </div>
                    </div>
                  `;
                }).join("")}
              </div>`
          }
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Roommate Balances</h2>
              <p class="card-subtitle">Net = Paid out − Total share (${esc(formatMonthLabel(filters.expenseMonth))})</p>
            </div>
          </div>
          <div class="stack">
            ${state.roommates.map((rm) => {
              const b = summary.netByMember[rm.id] || { paidOut: 0, shareOwed: 0, pendingShares: 0 };
              const net = b.paidOut - b.shareOwed;
              return `
                <div class="settlement-chip">
                  <div class="person-inline">
                    ${renderAvatar(rm, "avatar-sm")}
                    <div>
                      <div style="font-weight:600;line-height:1.2">${esc(rm.name)}</div>
                      <div style="font-size:11.5px;color:var(--text-muted)">Paid ${money(b.paidOut)} • Share ${money(b.shareOwed)}</div>
                    </div>
                  </div>
                  <div style="text-align:right">
                    <div class="${net >= 0 ? "amount-pos" : "amount-neg"}">${net >= 0 ? "+" : ""}${money(net)}</div>
                    <div style="font-size:11px;color:var(--text-muted)">${b.pendingShares > 0 ? money(b.pendingShares) + " unpaid" : "All paid"}</div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>

      ${filtered.length === 0
        ? `<div class="empty-state">
            <div class="empty-state-icon">${ICONS.expenses}</div>
            <h3>No expenses found</h3>
            <p>Add rent, electricity, Wi-Fi, or grocery expenses to track shared splits.</p>
            <button type="button" class="btn btn-primary" data-action="add-expense">${ICONS.plus} Add Expense</button>
          </div>`
        : `<div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Expense</th>
                  <th>Category</th>
                  <th>Paid By</th>
                  <th>Split</th>
                  <th>Total</th>
                  <th>Share Status</th>
                  <th style="text-align:right">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map((ex) => {
                  const paidCount = ex.shares.filter((s) => s.paid).length;
                  const allPaid = paidCount === ex.shares.length;
                  return `
                    <tr>
                      <td style="white-space:nowrap;color:var(--text-muted)">${esc(formatDate(ex.date))}</td>
                      <td>
                        <strong>${esc(ex.title)}</strong>
                        ${ex.notes ? `<div style="font-size:12px;color:var(--text-muted)">${esc(ex.notes)}</div>` : ""}
                      </td>
                      <td><span class="badge badge-blue">${esc(ex.category)}</span></td>
                      <td><span class="person-inline">${renderAvatar(getRoommate(ex.paidById), "avatar-sm")}<span>${esc(roommateName(ex.paidById))}</span></span></td>
                      <td><span class="badge ${ex.splitType === "equal" ? "badge-neutral" : "badge-purple"}">${ex.splitType === "equal" ? "Equal" : "Custom"}</span></td>
                      <td><strong>${money(ex.amount)}</strong></td>
                      <td>
                        <button type="button" class="btn btn-sm ${allPaid ? "btn-success" : "btn-soft"}" data-manage-shares="${esc(ex.id)}">
                          ${paidCount}/${ex.shares.length} Paid
                        </button>
                      </td>
                      <td style="text-align:right;white-space:nowrap">
                        <button type="button" class="icon-btn icon-btn-sm" data-edit-expense="${esc(ex.id)}" ${canEdit ? "" : "disabled"} title="Edit expense">${ICONS.edit}</button>
                        <button type="button" class="icon-btn icon-btn-sm danger" data-delete-expense="${esc(ex.id)}" ${canEdit ? "" : "disabled"} title="Delete expense">${ICONS.trash}</button>
                      </td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>`
      }
    `;
  }

  function openExpenseSharesModal(expenseId) {
    const ex = state.expenses.find((e) => e.id === expenseId);
    if (!ex) return;
    const canEditAny = can("editExpenses");
    const me = getActiveUser()?.id;

    const renderBody = () => `
      <div class="info-tile mb-4" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
        <div>
          <strong>${esc(ex.title)}</strong>
          <div style="font-size:12px;color:var(--text-muted)">Paid by ${esc(roommateName(ex.paidById))} on ${esc(formatDate(ex.date))} • ${ex.splitType === "equal" ? "Equal split" : "Custom split"}</div>
        </div>
        <strong style="font-size:18px;color:var(--primary)">${money(ex.amount)}</strong>
      </div>
      <div class="stack">
        ${ex.shares.map((sh) => {
          const rm = getRoommate(sh.roommateId);
          const allowed = canEditAny || sh.roommateId === me || ex.paidById === me;
          return `
            <div class="task-row">
              ${renderAvatar(rm, "avatar-sm")}
              <div class="task-main">
                <div class="task-title">${esc(rm?.name || "Removed Member")}</div>
                <div class="task-meta">Share: <strong>${money(sh.amount)}</strong></div>
              </div>
              <button type="button" class="btn btn-sm ${sh.paid ? "btn-success" : "btn-secondary"}" data-toggle-share="${esc(sh.roommateId)}" ${allowed ? "" : "disabled"}>
                ${sh.paid ? `${ICONS.check} Paid` : "Mark Paid"}
              </button>
            </div>
          `;
        }).join("")}
      </div>
    `;

    openModal({
      title: "Track Share Payments",
      subtitle: "Mark individual roommate contributions as paid or pending",
      body: renderBody(),
      footer: `<button type="button" class="btn btn-primary" data-close-modal>Done</button>`,
      onMount: (body, footer) => {
        footer.querySelector("[data-close-modal]").addEventListener("click", closeModal);
        const bind = () => {
          body.querySelectorAll("[data-toggle-share]").forEach((btn) => {
            btn.addEventListener("click", () => {
              const sh = ex.shares.find((s) => s.roommateId === btn.dataset.toggleShare);
              if (!sh) return;
              sh.paid = !sh.paid;
              saveState();
              body.innerHTML = renderBody();
              bind();
              renderCurrentView();
            });
          });
        };
        bind();
      },
    });
  }

  function openExpenseModal(editId = null, prefill = null) {
    if (editId && !requirePerm("editExpenses", "Only Admin (or permitted roommates) can edit expenses.")) return;
    const existing = editId ? state.expenses.find((e) => e.id === editId) : null;
    const splitTypeInit = existing?.splitType || "equal";
    const defaultSharesMap = {};
    if (existing) {
      existing.shares.forEach((s) => { defaultSharesMap[s.roommateId] = s.amount; });
    }

    openModal({
      title: existing ? "Edit Expense" : "Add Expense",
      subtitle: "Split equally or enter custom amounts for each roommate",
      size: "lg",
      body: `
        <form id="expForm" class="form-grid">
          <div class="form-group full">
            <label class="form-label" for="ex_title">Expense Title *</label>
            <input class="input" id="ex_title" required value="${esc(existing?.title || prefill?.title || "")}" placeholder="e.g. Monthly Rent, Electricity Bill, Groceries" />
          </div>
          <div class="form-group">
            <label class="form-label" for="ex_cat">Category</label>
            <select class="select" id="ex_cat">
              ${EXPENSE_CATEGORIES.map((c) => `<option value="${esc(c)}" ${(existing?.category || prefill?.category || "Groceries") === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="ex_amount">Total Amount *</label>
            <input class="input" id="ex_amount" type="number" min="0.01" step="0.01" required value="${esc(existing?.amount ?? prefill?.amount ?? "")}" placeholder="0.00" />
          </div>
          <div class="form-group">
            <label class="form-label" for="ex_date">Date *</label>
            <input class="input" id="ex_date" type="date" required value="${esc(existing?.date || todayISO())}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="ex_paidby">Paid By *</label>
            <select class="select" id="ex_paidby">
              ${state.roommates.map((r) => `<option value="${esc(r.id)}" ${(existing?.paidById || getActiveUser()?.id) === r.id ? "selected" : ""}>${esc(r.name)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group full">
            <label class="form-label">Split Method</label>
            <div class="tabs" style="margin-bottom:8px">
              <button type="button" class="tab-btn ${splitTypeInit === "equal" ? "active" : ""}" data-split-mode="equal">Equal Split</button>
              <button type="button" class="tab-btn ${splitTypeInit === "custom" ? "active" : ""}" data-split-mode="custom">Custom Amounts</button>
            </div>
            <div class="split-list" id="splitRows">
              ${state.roommates.map((r) => {
                const included = existing ? existing.shares.some((s) => s.roommateId === r.id) : true;
                return `
                  <div class="split-row">
                    <label>
                      <input type="checkbox" class="split-include" data-rm="${esc(r.id)}" ${included ? "checked" : ""} />
                      ${renderAvatar(r, "avatar-sm")}
                      <span>${esc(r.name)}</span>
                    </label>
                    <input type="number" class="input split-amt" data-rm="${esc(r.id)}" min="0" step="0.01" value="${defaultSharesMap[r.id] !== undefined ? defaultSharesMap[r.id] : ""}" />
                  </div>
                `;
              }).join("")}
              <div style="display:flex;justify-content:space-between;font-size:12.5px;padding-top:6px;border-top:1px solid var(--border)">
                <span style="color:var(--text-muted)">Allocated total</span>
                <strong id="splitSummaryText">—</strong>
              </div>
            </div>
          </div>
          <div class="form-group full">
            <label class="form-label" for="ex_notes">Notes</label>
            <textarea class="textarea" id="ex_notes" style="min-height:60px">${esc(existing?.notes || prefill?.notes || "")}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
        <button type="submit" form="expForm" class="btn btn-primary">${existing ? "Save Changes" : "Add Expense"}</button>
      `,
      onMount: (body, footer) => {
        footer.querySelector("[data-close-modal]").addEventListener("click", closeModal);
        let splitMode = splitTypeInit;
        const amtInput = body.querySelector("#ex_amount");
        const summaryEl = body.querySelector("#splitSummaryText");

        const recalc = () => {
          const total = Number(amtInput.value) || 0;
          const rows = Array.from(body.querySelectorAll(".split-row"));
          const checked = rows.filter((row) => row.querySelector(".split-include").checked);
          let allocated = 0;

          if (splitMode === "equal") {
            const per = checked.length ? total / checked.length : 0;
            rows.forEach((row) => {
              const inc = row.querySelector(".split-include").checked;
              const inp = row.querySelector(".split-amt");
              inp.disabled = true;
              inp.value = inc ? per.toFixed(2).replace(/\.00$/, "") : "0";
              if (inc) allocated += Number(inp.value);
            });
          } else {
            rows.forEach((row) => {
              const inc = row.querySelector(".split-include").checked;
              const inp = row.querySelector(".split-amt");
              inp.disabled = !inc;
              if (!inc) inp.value = "0";
              else allocated += Number(inp.value) || 0;
            });
          }

          const diff = Math.round((total - allocated) * 100) / 100;
          if (Math.abs(diff) <= 0.05 && total > 0) {
            summaryEl.innerHTML = `<span style="color:var(--success)">${money(allocated)} (Matches total)</span>`;
          } else {
            summaryEl.innerHTML = `<span style="color:var(--danger)">${money(allocated)} / ${money(total)}</span>`;
          }
        };

        body.querySelectorAll("[data-split-mode]").forEach((btn) => {
          btn.addEventListener("click", () => {
            splitMode = btn.dataset.splitMode;
            body.querySelectorAll("[data-split-mode]").forEach((b) => b.classList.toggle("active", b === btn));
            recalc();
          });
        });
        amtInput.addEventListener("input", recalc);
        body.querySelectorAll(".split-include, .split-amt").forEach((el) => el.addEventListener("input", recalc));
        recalc();

        body.querySelector("#expForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const title = body.querySelector("#ex_title").value.trim();
          const category = body.querySelector("#ex_cat").value;
          const amount = Number(amtInput.value) || 0;
          const date = body.querySelector("#ex_date").value;
          const paidById = body.querySelector("#ex_paidby").value;
          const notes = body.querySelector("#ex_notes").value.trim();

          const shares = [];
          body.querySelectorAll(".split-row").forEach((row) => {
            const inc = row.querySelector(".split-include").checked;
            if (!inc) return;
            const rmId = row.querySelector(".split-include").dataset.rm;
            const shAmt = Math.round((Number(row.querySelector(".split-amt").value) || 0) * 100) / 100;
            const prevShare = existing?.shares.find((s) => s.roommateId === rmId);
            shares.push({
              roommateId: rmId,
              amount: shAmt,
              paid: prevShare ? prevShare.paid : rmId === paidById,
            });
          });

          if (shares.length === 0) return showToast("Include at least one roommate in the split.", "warning");
          const sumShares = shares.reduce((s, x) => s + x.amount, 0);
          if (Math.abs(sumShares - amount) > 0.1) {
            return showToast(`Split amounts (${money(sumShares)}) must equal total (${money(amount)}).`, "error");
          }

          if (existing) {
            Object.assign(existing, { title, category, amount, date, paidById, splitType: splitMode, notes, shares });
            showToast("Expense updated.", "success");
          } else {
            state.expenses.unshift({ id: uid("ex"), title, category, amount, date, paidById, splitType: splitMode, notes, shares });
            filters.expenseMonth = date.slice(0, 7);
            showToast("Expense added!", "success");
          }
          saveState();
          closeModal();
          renderCurrentView();
        });
      },
    });
  }

  /* ========================================================================
     6. SHOPPING LIST VIEW
     ======================================================================== */
  function renderShopping() {
    const canManage = can("manageShopping");
    const needed = state.shopping.filter((s) => !s.purchased);
    const bought = state.shopping.filter((s) => s.purchased);
    const estRemaining = needed.reduce((sum, s) => sum + (Number(s.estPrice) || 0), 0);
    const estBought = bought.reduce((sum, s) => sum + (Number(s.estPrice) || 0), 0);

    const filtered = state.shopping.filter((s) => {
      if (filters.shoppingStatus === "needed" && s.purchased) return false;
      if (filters.shoppingStatus === "purchased" && !s.purchased) return false;
      if (filters.shoppingCategory !== "all" && s.category !== filters.shoppingCategory) return false;
      if (filters.shoppingSearch && !s.name.toLowerCase().includes(filters.shoppingSearch.toLowerCase())) return false;
      return true;
    });

    return `
      <section class="stats-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">
        <div class="stat-card">
          <div>
            <div class="stat-label">Items Remaining</div>
            <div class="stat-value">${needed.length}</div>
            <div class="stat-meta">Est. ${money(estRemaining)}</div>
          </div>
          <div class="stat-icon tone-blue">${ICONS.shopping}</div>
        </div>
        <div class="stat-card">
          <div>
            <div class="stat-label">Purchased</div>
            <div class="stat-value">${bought.length}</div>
            <div class="stat-meta">${money(estBought)} bought</div>
          </div>
          <div class="stat-icon tone-green">${ICONS.check}</div>
        </div>
        <div class="stat-card">
          <div>
            <div class="stat-label">Total List Items</div>
            <div class="stat-value">${state.shopping.length}</div>
            <div class="stat-meta">${state.shopping.length ? Math.round((bought.length / state.shopping.length) * 100) : 0}% completed</div>
          </div>
          <div class="stat-icon tone-purple">${ICONS.rules}</div>
        </div>
      </section>

      <div class="section-toolbar">
        <div class="toolbar-filters">
          <div class="search-wrap">
            ${ICONS.search}
            <input class="input" id="shopSearchInput" placeholder="Search grocery items…" value="${esc(filters.shoppingSearch)}" />
          </div>
          <select class="select select-sm" id="shopStatusFilter">
            <option value="all" ${filters.shoppingStatus === "all" ? "selected" : ""}>All Items</option>
            <option value="needed" ${filters.shoppingStatus === "needed" ? "selected" : ""}>Needed</option>
            <option value="purchased" ${filters.shoppingStatus === "purchased" ? "selected" : ""}>Purchased</option>
          </select>
          <select class="select select-sm" id="shopCatFilter">
            <option value="all" ${filters.shoppingCategory === "all" ? "selected" : ""}>All Categories</option>
            ${SHOPPING_CATEGORIES.map((c) => `<option value="${esc(c)}" ${filters.shoppingCategory === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
          </select>
        </div>
        <div class="toolbar-actions">
          ${bought.length > 0 ? `<button type="button" class="btn btn-soft" data-action="convert-shopping">${ICONS.expenses} Log Purchased as Expense</button>` : ""}
          <button type="button" class="btn btn-primary" data-action="add-shopping" ${canManage ? "" : "disabled"}>${ICONS.plus} Add Item</button>
        </div>
      </div>

      ${filtered.length === 0
        ? `<div class="empty-state">
            <div class="empty-state-icon">${ICONS.shopping}</div>
            <h3>Shopping list is empty</h3>
            <p>Add groceries or household items and assign who will buy them.</p>
            ${canManage ? `<button type="button" class="btn btn-primary" data-action="add-shopping">${ICONS.plus} Add Item</button>` : ""}
          </div>`
        : `<div class="stack">
            ${filtered.map((item) => {
              const rm = getRoommate(item.assigneeId);
              return `
                <div class="task-row ${item.purchased ? "is-done" : ""}">
                  <button type="button" class="check-circle ${item.purchased ? "checked" : ""}" data-toggle-shopping="${esc(item.id)}" title="${item.purchased ? "Mark needed" : "Mark purchased"}">
                    ${item.purchased ? ICONS.check : ""}
                  </button>
                  <div class="task-main">
                    <div class="task-title">${esc(item.name)} <span style="font-weight:500;color:var(--text-muted)">(${esc(item.quantity)})</span></div>
                    <div class="task-meta">
                      <span class="badge badge-blue">${esc(item.category)}</span>
                      ${Number(item.estPrice) > 0 ? `<span>Est. <strong>${money(item.estPrice)}</strong></span>` : ""}
                      <span class="person-inline">${renderAvatar(rm, "avatar-xs")} ${esc(rm?.name || "Anyone")}</span>
                      ${item.notes ? `<span>• ${esc(item.notes)}</span>` : ""}
                    </div>
                  </div>
                  <div class="task-actions">
                    <span class="badge ${item.purchased ? "badge-green" : "badge-amber"}">${item.purchased ? "Purchased" : "Needed"}</span>
                    <button type="button" class="icon-btn icon-btn-sm" data-edit-shopping="${esc(item.id)}" ${canManage ? "" : "disabled"} title="Edit item">${ICONS.edit}</button>
                    <button type="button" class="icon-btn icon-btn-sm danger" data-delete-shopping="${esc(item.id)}" ${canManage ? "" : "disabled"} title="Delete item">${ICONS.trash}</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>`
      }
    `;
  }

  function openShoppingModal(editId = null) {
    if (!requirePerm("manageShopping", "Shopping list editing is restricted by Admin.")) return;
    const existing = editId ? state.shopping.find((s) => s.id === editId) : null;
    openModal({
      title: existing ? "Edit Shopping Item" : "Add Shopping Item",
      body: `
        <form id="shopForm" class="form-grid">
          <div class="form-group">
            <label class="form-label" for="sh_name">Item Name *</label>
            <input class="input" id="sh_name" required value="${esc(existing?.name || "")}" placeholder="e.g. Milk, Rice, Soap" />
          </div>
          <div class="form-group">
            <label class="form-label" for="sh_qty">Quantity *</label>
            <input class="input" id="sh_qty" required value="${esc(existing?.quantity || "")}" placeholder="e.g. 2 L, 5 kg, 1 pack" />
          </div>
          <div class="form-group">
            <label class="form-label" for="sh_cat">Category</label>
            <select class="select" id="sh_cat">
              ${SHOPPING_CATEGORIES.map((c) => `<option value="${esc(c)}" ${(existing?.category || "Groceries") === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="sh_price">Estimated Price</label>
            <input class="input" id="sh_price" type="number" min="0" step="0.01" value="${esc(existing?.estPrice ?? "")}" placeholder="0" />
          </div>
          <div class="form-group full">
            <label class="form-label" for="sh_assignee">Assign Responsibility To</label>
            <select class="select" id="sh_assignee">
              <option value="">Anyone available</option>
              ${state.roommates.map((r) => `<option value="${esc(r.id)}" ${existing?.assigneeId === r.id ? "selected" : ""}>${esc(r.name)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group full">
            <label class="form-label" for="sh_notes">Notes</label>
            <input class="input" id="sh_notes" value="${esc(existing?.notes || "")}" placeholder="Preferred brand, store, etc." />
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
        <button type="submit" form="shopForm" class="btn btn-primary">${existing ? "Save Item" : "Add Item"}</button>
      `,
      onMount: (body, footer) => {
        footer.querySelector("[data-close-modal]").addEventListener("click", closeModal);
        body.querySelector("#shopForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const data = {
            name: body.querySelector("#sh_name").value.trim(),
            quantity: body.querySelector("#sh_qty").value.trim(),
            category: body.querySelector("#sh_cat").value,
            estPrice: Number(body.querySelector("#sh_price").value) || 0,
            assigneeId: body.querySelector("#sh_assignee").value || null,
            notes: body.querySelector("#sh_notes").value.trim(),
          };
          if (existing) {
            Object.assign(existing, data);
            showToast("Item updated.", "success");
          } else {
            state.shopping.unshift({ id: uid("sh"), purchased: false, ...data });
            showToast("Item added to shopping list!", "success");
          }
          saveState();
          closeModal();
          renderCurrentView();
        });
      },
    });
  }

  /* ========================================================================
     7. ANNOUNCEMENTS VIEW
     ======================================================================== */
  function renderAnnouncements() {
    const canManage = can("manageAnnouncements");
    const list = [...state.announcements]
      .filter((a) => {
        if (filters.announceFilter === "pinned") return a.pinned;
        if (filters.announceFilter === "urgent") return a.priority === "Urgent";
        return true;
      })
      .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.createdAt.localeCompare(a.createdAt));

    return `
      <div class="section-toolbar">
        <div class="tabs" style="margin-bottom:0">
          <button type="button" class="tab-btn ${filters.announceFilter === "all" ? "active" : ""}" data-ann-filter="all">All (${state.announcements.length})</button>
          <button type="button" class="tab-btn ${filters.announceFilter === "pinned" ? "active" : ""}" data-ann-filter="pinned">Pinned</button>
          <button type="button" class="tab-btn ${filters.announceFilter === "urgent" ? "active" : ""}" data-ann-filter="urgent">Urgent</button>
        </div>
        <button type="button" class="btn btn-primary" data-action="add-announcement" ${canManage ? "" : "disabled"}>${ICONS.plus} Post Announcement</button>
      </div>

      ${list.length === 0
        ? `<div class="empty-state">
            <div class="empty-state-icon">${ICONS.announcements}</div>
            <h3>No announcements here</h3>
            <p>Share important room updates, visits, or reminders with everyone.</p>
          </div>`
        : `<div class="stack">
            ${list.map((a) => `
              <article class="notice-card ${a.priority === "Urgent" ? "urgent" : a.pinned ? "pinned" : ""}">
                <div class="notice-card-head">
                  <div>
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:5px">
                      ${a.pinned ? `<span class="badge badge-blue">Pinned</span>` : ""}
                      <span class="badge ${a.priority === "Urgent" ? "badge-red" : a.priority === "Important" ? "badge-amber" : "badge-neutral"}">${esc(a.priority)}</span>
                    </div>
                    <h3 class="notice-title">${esc(a.title)}</h3>
                  </div>
                  <div style="display:flex;gap:6px">
                    <button type="button" class="icon-btn icon-btn-sm" data-edit-announcement="${esc(a.id)}" ${canManage ? "" : "disabled"} title="Edit announcement">${ICONS.edit}</button>
                    <button type="button" class="icon-btn icon-btn-sm danger" data-delete-announcement="${esc(a.id)}" ${canManage ? "" : "disabled"} title="Delete announcement">${ICONS.trash}</button>
                  </div>
                </div>
                <p class="notice-body">${esc(a.message)}</p>
                <div class="notice-footer">
                  <span class="person-inline">${renderAvatar(getRoommate(a.authorId), "avatar-xs")} Posted by <strong>${esc(roommateName(a.authorId))}</strong></span>
                  <span>${esc(formatDateTime(a.createdAt))}</span>
                </div>
              </article>
            `).join("")}
          </div>`
      }
    `;
  }

  function openAnnouncementModal(editId = null) {
    if (!requirePerm("manageAnnouncements", "Announcements editing is restricted by Admin.")) return;
    const existing = editId ? state.announcements.find((a) => a.id === editId) : null;
    openModal({
      title: existing ? "Edit Announcement" : "Post Announcement",
      body: `
        <form id="annForm" class="form-grid">
          <div class="form-group full">
            <label class="form-label" for="an_title">Title *</label>
            <input class="input" id="an_title" required value="${esc(existing?.title || "")}" placeholder="e.g. Wi-Fi technician arriving tomorrow" />
          </div>
          <div class="form-group">
            <label class="form-label" for="an_priority">Priority</label>
            <select class="select" id="an_priority">
              ${["Normal", "Important", "Urgent"].map((p) => `<option value="${p}" ${(existing?.priority || "Normal") === p ? "selected" : ""}>${p}</option>`).join("")}
            </select>
          </div>
          <div class="form-group" style="justify-content:flex-end">
            <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:600;padding:8px 0;cursor:pointer">
              <input type="checkbox" id="an_pin" ${existing?.pinned ? "checked" : ""} />
              Pin to top of notice board
            </label>
          </div>
          <div class="form-group full">
            <label class="form-label" for="an_msg">Message *</label>
            <textarea class="textarea" id="an_msg" required style="min-height:110px" placeholder="Write the full update for roommates…">${esc(existing?.message || "")}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
        <button type="submit" form="annForm" class="btn btn-primary">${existing ? "Save Changes" : "Post Notice"}</button>
      `,
      onMount: (body, footer) => {
        footer.querySelector("[data-close-modal]").addEventListener("click", closeModal);
        body.querySelector("#annForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const title = body.querySelector("#an_title").value.trim();
          const priority = body.querySelector("#an_priority").value;
          const pinned = body.querySelector("#an_pin").checked;
          const message = body.querySelector("#an_msg").value.trim();
          if (existing) {
            Object.assign(existing, { title, priority, pinned, message });
            showToast("Announcement updated.", "success");
          } else {
            state.announcements.unshift({
              id: uid("an"),
              title,
              priority,
              pinned,
              message,
              authorId: getActiveUser()?.id,
              createdAt: new Date().toISOString(),
            });
            showToast("Announcement posted!", "success");
          }
          saveState();
          closeModal();
          renderCurrentView();
        });
      },
    });
  }

  /* ========================================================================
     8. MAINTENANCE VIEW
     ======================================================================== */
  function renderMaintenance() {
    const canManage = can("manageMaintenance");
    const openCnt = state.maintenance.filter((m) => m.status === "Open").length;
    const progCnt = state.maintenance.filter((m) => m.status === "In Progress").length;
    const doneCnt = state.maintenance.filter((m) => m.status === "Resolved").length;

    const filtered = state.maintenance.filter((m) => {
      if (filters.maintStatus !== "all" && m.status !== filters.maintStatus) return false;
      if (filters.maintCategory !== "all" && m.category !== filters.maintCategory) return false;
      return true;
    });

    return `
      <section class="stats-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">
        <div class="stat-card">
          <div><div class="stat-label">Open Issues</div><div class="stat-value">${openCnt}</div></div>
          <div class="stat-icon tone-red">${ICONS.alert}</div>
        </div>
        <div class="stat-card">
          <div><div class="stat-label">In Progress</div><div class="stat-value">${progCnt}</div></div>
          <div class="stat-icon tone-amber">${ICONS.maintenance}</div>
        </div>
        <div class="stat-card">
          <div><div class="stat-label">Resolved</div><div class="stat-value">${doneCnt}</div></div>
          <div class="stat-icon tone-green">${ICONS.check}</div>
        </div>
      </section>

      <div class="section-toolbar">
        <div class="toolbar-filters">
          <select class="select select-sm" id="maintStatusFilter">
            <option value="all" ${filters.maintStatus === "all" ? "selected" : ""}>All Status</option>
            <option value="Open" ${filters.maintStatus === "Open" ? "selected" : ""}>Open</option>
            <option value="In Progress" ${filters.maintStatus === "In Progress" ? "selected" : ""}>In Progress</option>
            <option value="Resolved" ${filters.maintStatus === "Resolved" ? "selected" : ""}>Resolved</option>
          </select>
          <select class="select select-sm" id="maintCatFilter">
            <option value="all" ${filters.maintCategory === "all" ? "selected" : ""}>All Categories</option>
            ${MAINT_CATEGORIES.map((c) => `<option value="${esc(c)}" ${filters.maintCategory === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
          </select>
        </div>
        <button type="button" class="btn btn-primary" data-action="add-maint" ${canManage ? "" : "disabled"}>${ICONS.plus} Report Issue</button>
      </div>

      ${filtered.length === 0
        ? `<div class="empty-state">
            <div class="empty-state-icon">${ICONS.maintenance}</div>
            <h3>No maintenance issues found</h3>
            <p>Everything looks good! Report electrical, plumbing, or furniture problems anytime.</p>
          </div>`
        : `<div class="stack">
            ${filtered.map((m) => `
              <article class="notice-card">
                <div class="notice-card-head" style="flex-wrap:wrap">
                  <div>
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:5px">
                      <span class="badge badge-blue">${esc(m.category)}</span>
                      <span class="badge ${m.priority === "High" ? "badge-red" : m.priority === "Medium" ? "badge-amber" : "badge-neutral"}">${esc(m.priority)} Priority</span>
                      <span class="badge badge-neutral">${esc(m.location || "Common area")}</span>
                    </div>
                    <h3 class="notice-title">${esc(m.title)}</h3>
                  </div>
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                    <select class="select select-sm" data-maint-status="${esc(m.id)}" ${canManage ? "" : "disabled"}>
                      ${["Open", "In Progress", "Resolved"].map((s) => `<option value="${s}" ${m.status === s ? "selected" : ""}>${s}</option>`).join("")}
                    </select>
                    <button type="button" class="icon-btn icon-btn-sm" data-edit-maint="${esc(m.id)}" ${canManage ? "" : "disabled"} title="Edit issue">${ICONS.edit}</button>
                    <button type="button" class="icon-btn icon-btn-sm danger" data-delete-maint="${esc(m.id)}" ${canManage ? "" : "disabled"} title="Delete issue">${ICONS.trash}</button>
                  </div>
                </div>
                <p class="notice-body">${esc(m.description)}</p>
                <div class="notice-footer">
                  <span>Reported by <strong>${esc(roommateName(m.reportedById))}</strong></span>
                  <span>${esc(formatDate(m.reportedDate))}</span>
                </div>
              </article>
            `).join("")}
          </div>`
      }
    `;
  }

  function openMaintModal(editId = null) {
    if (!requirePerm("manageMaintenance", "Maintenance reporting is restricted by Admin.")) return;
    const existing = editId ? state.maintenance.find((m) => m.id === editId) : null;
    openModal({
      title: existing ? "Edit Maintenance Issue" : "Report Maintenance Issue",
      body: `
        <form id="maintForm" class="form-grid">
          <div class="form-group full">
            <label class="form-label" for="mt_title">Problem Title *</label>
            <input class="input" id="mt_title" required value="${esc(existing?.title || "")}" placeholder="e.g. Bathroom tap leaking, Fan making noise" />
          </div>
          <div class="form-group">
            <label class="form-label" for="mt_cat">Category</label>
            <select class="select" id="mt_cat">
              ${MAINT_CATEGORIES.map((c) => `<option value="${esc(c)}" ${(existing?.category || "Electrical") === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="mt_priority">Priority</label>
            <select class="select" id="mt_priority">
              ${["Low", "Medium", "High"].map((p) => `<option value="${p}" ${(existing?.priority || "Medium") === p ? "selected" : ""}>${p}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="mt_loc">Location in Room</label>
            <input class="input" id="mt_loc" value="${esc(existing?.location || "")}" placeholder="e.g. Kitchen, Balcony, Bedroom 1" />
          </div>
          <div class="form-group">
            <label class="form-label" for="mt_status">Status</label>
            <select class="select" id="mt_status">
              ${["Open", "In Progress", "Resolved"].map((s) => `<option value="${s}" ${(existing?.status || "Open") === s ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </div>
          <div class="form-group full">
            <label class="form-label" for="mt_desc">Description *</label>
            <textarea class="textarea" id="mt_desc" required placeholder="Describe the issue clearly…">${esc(existing?.description || "")}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
        <button type="submit" form="maintForm" class="btn btn-primary">${existing ? "Save Changes" : "Submit Report"}</button>
      `,
      onMount: (body, footer) => {
        footer.querySelector("[data-close-modal]").addEventListener("click", closeModal);
        body.querySelector("#maintForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const data = {
            title: body.querySelector("#mt_title").value.trim(),
            category: body.querySelector("#mt_cat").value,
            priority: body.querySelector("#mt_priority").value,
            location: body.querySelector("#mt_loc").value.trim(),
            status: body.querySelector("#mt_status").value,
            description: body.querySelector("#mt_desc").value.trim(),
          };
          if (existing) {
            Object.assign(existing, data);
            showToast("Maintenance report updated.", "success");
          } else {
            state.maintenance.unshift({
              id: uid("mt"),
              reportedById: getActiveUser()?.id,
              reportedDate: todayISO(),
              ...data,
            });
            showToast("Issue reported!", "success");
          }
          saveState();
          closeModal();
          renderCurrentView();
        });
      },
    });
  }

  /* ========================================================================
     9. ROOM RULES VIEW
     ======================================================================== */
  function renderRules() {
    const canEdit = can("editRules");
    const filtered = state.rules.filter((r) => filters.ruleCategory === "all" || r.category === filters.ruleCategory);

    return `
      ${!canEdit ? `<div class="perm-banner">${ICONS.lock}<span>Room rules are view-only for your role. Admin can update or allow editing in User Permissions.</span></div>` : ""}

      <div class="section-toolbar">
        <div class="toolbar-filters">
          <select class="select select-sm" id="ruleCatFilter">
            <option value="all" ${filters.ruleCategory === "all" ? "selected" : ""}>All Categories</option>
            ${RULE_CATEGORIES.map((c) => `<option value="${esc(c)}" ${filters.ruleCategory === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
          </select>
          <span class="badge badge-blue">${filtered.length} rule${filtered.length === 1 ? "" : "s"}</span>
        </div>
        <button type="button" class="btn btn-primary" data-action="add-rule" ${canEdit ? "" : "disabled"}>${ICONS.plus} Add Rule</button>
      </div>

      ${filtered.length === 0
        ? `<div class="empty-state">
            <div class="empty-state-icon">${ICONS.rules}</div>
            <h3>No rules in this category</h3>
            <p>Add common room agreements so everyone stays on the same page.</p>
          </div>`
        : `<div class="stack">
            ${filtered.map((rule, idx) => `
              <article class="rule-card">
                <div class="rule-number">${idx + 1}</div>
                <div class="rule-content">
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px">
                    <h3>${esc(rule.title)}</h3>
                    <span class="badge badge-blue">${esc(rule.category)}</span>
                  </div>
                  <p>${esc(rule.description)}</p>
                  <div style="font-size:11.5px;color:var(--text-muted);margin-top:6px">Effective since ${esc(formatDate(rule.effectiveDate))}</div>
                </div>
                <div style="display:flex;gap:6px;flex-shrink:0">
                  <button type="button" class="icon-btn icon-btn-sm" data-edit-rule="${esc(rule.id)}" ${canEdit ? "" : "disabled"} title="Edit rule">${ICONS.edit}</button>
                  <button type="button" class="icon-btn icon-btn-sm danger" data-delete-rule="${esc(rule.id)}" ${canEdit ? "" : "disabled"} title="Delete rule">${ICONS.trash}</button>
                </div>
              </article>
            `).join("")}
          </div>`
      }
    `;
  }

  function openRuleModal(editId = null) {
    if (!requirePerm("editRules", "Only Admin (or permitted roommates) can edit room rules.")) return;
    const existing = editId ? state.rules.find((r) => r.id === editId) : null;
    openModal({
      title: existing ? "Edit Room Rule" : "Add Room Rule",
      body: `
        <form id="ruleForm" class="form-grid">
          <div class="form-group full">
            <label class="form-label" for="rl_title">Rule Title *</label>
            <input class="input" id="rl_title" required value="${esc(existing?.title || "")}" placeholder="e.g. Quiet Hours" />
          </div>
          <div class="form-group">
            <label class="form-label" for="rl_cat">Category</label>
            <select class="select" id="rl_cat">
              ${RULE_CATEGORIES.map((c) => `<option value="${esc(c)}" ${(existing?.category || "General") === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="rl_date">Effective Date</label>
            <input class="input" id="rl_date" type="date" value="${esc(existing?.effectiveDate || todayISO())}" />
          </div>
          <div class="form-group full">
            <label class="form-label" for="rl_desc">Rule Description *</label>
            <textarea class="textarea" id="rl_desc" required placeholder="Explain the expectation clearly and kindly…">${esc(existing?.description || "")}</textarea>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
        <button type="submit" form="ruleForm" class="btn btn-primary">${existing ? "Save Rule" : "Add Rule"}</button>
      `,
      onMount: (body, footer) => {
        footer.querySelector("[data-close-modal]").addEventListener("click", closeModal);
        body.querySelector("#ruleForm").addEventListener("submit", (e) => {
          e.preventDefault();
          const data = {
            title: body.querySelector("#rl_title").value.trim(),
            category: body.querySelector("#rl_cat").value,
            effectiveDate: body.querySelector("#rl_date").value || todayISO(),
            description: body.querySelector("#rl_desc").value.trim(),
          };
          if (existing) {
            Object.assign(existing, data);
            showToast("Room rule updated.", "success");
          } else {
            state.rules.push({ id: uid("rl"), ...data });
            showToast("Room rule added!", "success");
          }
          saveState();
          closeModal();
          renderCurrentView();
        });
      },
    });
  }

  /* ========================================================================
     10. USER PERMISSIONS VIEW
     ======================================================================== */
  function renderPermissions() {
    const admin = isAdmin();
    const p = state.permissions;
    const permItems = [
      { key: "roommatesCanEditRoom", title: "Edit Room Details", desc: "Allow roommates to update rent, address, utilities, and facilities." },
      { key: "roommatesCanManageMembers", title: "Manage Roommates", desc: "Allow roommates to add, edit, or remove other roommates." },
      { key: "roommatesCanManageAllTasks", title: "Add / Edit / Delete All Work Tasks", desc: "When off, roommates can only mark their own assigned tasks complete/pending." },
      { key: "roommatesCanRotateTasks", title: "Trigger Automatic Work Rotation", desc: "Allow roommates to rotate chores cyclically across the room." },
      { key: "roommatesCanEditExpenses", title: "Edit & Delete Expenses", desc: "Roommates can always add expenses; enable to allow editing/deleting any bill." },
      { key: "roommatesCanManageShopping", title: "Manage Shopping List", desc: "Allow roommates to add, edit, and delete grocery items." },
      { key: "roommatesCanManageAnnouncements", title: "Post & Edit Announcements", desc: "Allow roommates to publish updates on the common notice board." },
      { key: "roommatesCanManageMaintenance", title: "Report & Update Maintenance", desc: "Allow roommates to report problems and change repair status." },
      { key: "roommatesCanEditRules", title: "Edit Room Rules", desc: "Allow roommates to add, modify, or remove shared house rules." },
    ];

    return `
      ${!admin ? `<div class="perm-banner">${ICONS.lock}<span>You are currently viewing as a <strong>Roommate</strong>. Switch to an Admin in the topbar selector to change permissions.</span></div>` : ""}

      <div class="grid-2-asym">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Roommate Editing Permissions</h2>
              <p class="card-subtitle">Room Admins always have full access to every feature</p>
            </div>
            <span class="badge ${admin ? "badge-green" : "badge-neutral"}">${admin ? "Editable by you" : "Read-only"}</span>
          </div>
          <div>
            ${permItems.map((item) => `
              <div class="perm-row">
                <div class="perm-text">
                  <strong>${esc(item.title)}</strong>
                  <span>${esc(item.desc)}</span>
                </div>
                <label class="switch">
                  <input type="checkbox" data-perm-key="${esc(item.key)}" ${p[item.key] ? "checked" : ""} ${admin ? "" : "disabled"} />
                  <span class="switch-slider"></span>
                </label>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="stack">
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Member Roles</h2>
                <p class="card-subtitle">Promote or demote between Admin & Roommate</p>
              </div>
            </div>
            <div class="stack">
              ${state.roommates.map((rm) => `
                <div class="settlement-chip">
                  <div class="person-inline">
                    ${renderAvatar(rm, "avatar-sm")}
                    <div>
                      <strong style="font-size:13.5px;display:block;line-height:1.2">${esc(rm.name)}</strong>
                      <span style="font-size:11.5px;color:var(--text-muted)">${esc(rm.email)}</span>
                    </div>
                  </div>
                  <select class="select select-sm" style="min-width:118px" data-role-select="${esc(rm.id)}" ${admin ? "" : "disabled"}>
                    <option value="admin" ${rm.role === "admin" ? "selected" : ""}>Admin</option>
                    <option value="member" ${rm.role === "member" ? "selected" : ""}>Roommate</option>
                  </select>
                </div>
              `).join("")}
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">Data Storage</h2>
                <p class="card-subtitle">All data is automatically saved in your browser's localStorage</p>
              </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:10px">
              <button type="button" class="btn btn-secondary" data-action="export-data">Export JSON Backup</button>
              <button type="button" class="btn btn-danger-soft" data-action="reset-data" ${admin ? "" : "disabled"}>${ICONS.refresh} Reset Demo Data</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     Event Binding Per View
     ------------------------------------------------------------------------ */
  function bindViewEvents() {
    const area = document.getElementById("contentArea");

    // Cross-view navigation shortcuts
    area.querySelectorAll("[data-goto]").forEach((el) => {
      el.addEventListener("click", () => navigate(el.dataset.goto));
    });

    // Quick actions
    area.querySelectorAll("[data-action='quick-add-expense'], [data-action='add-expense']").forEach((btn) => {
      btn.addEventListener("click", () => openExpenseModal());
    });
    area.querySelectorAll("[data-action='quick-add-task'], [data-action='add-task']").forEach((btn) => {
      btn.addEventListener("click", () => openTaskModal());
    });
    area.querySelector("[data-action='edit-room']")?.addEventListener("click", openRoomEditModal);
    area.querySelectorAll("[data-action='detect-location']").forEach((btn) => {
      btn.addEventListener("click", () => updateRoomLocationFromDevice(false));
    });
    area.querySelector("#autoLocationToggle")?.addEventListener("change", (e) => {
      if (!requirePerm("editRoom", "Only Admin (or permitted roommates) can change auto-location.")) {
        e.target.checked = !e.target.checked;
        return;
      }
      state.room.autoLocationEnabled = e.target.checked;
      saveState();
      if (e.target.checked) {
        updateRoomLocationFromDevice(false);
      } else {
        showToast("Auto-update location turned off.", "info");
      }
    });
    area.querySelectorAll("[data-action='add-roommate']").forEach((btn) => {
      btn.addEventListener("click", () => openRoommateModal());
    });
    area.querySelector("[data-action='rotate-tasks']")?.addEventListener("click", rotateTasksModal);
    area.querySelector("[data-action='clear-history']")?.addEventListener("click", () => {
      confirmAction({
        title: "Clear Work History?",
        message: "This removes all logged task completions and rotation records.",
        okLabel: "Clear All",
        onConfirm: () => {
          state.workHistory = [];
          saveState();
          renderCurrentView();
          showToast("Work history cleared.", "success");
        },
      });
    });

    // Profile modal
    area.querySelectorAll("[data-stop-prop]").forEach((el) => {
      el.addEventListener("click", (e) => e.stopPropagation());
    });
    area.querySelectorAll("[data-view-profile]").forEach((el) => {
      el.addEventListener("click", () => openProfileModal(el.dataset.viewProfile));
    });
    area.querySelectorAll("[data-edit-roommate]").forEach((btn) => {
      btn.addEventListener("click", () => openRoommateModal(btn.dataset.editRoommate));
    });
    area.querySelectorAll("[data-delete-roommate]").forEach((btn) => {
      btn.addEventListener("click", () => deleteRoommate(btn.dataset.deleteRoommate));
    });

    // Work sub-tabs & filters
    area.querySelectorAll("[data-work-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        workSubTab = btn.dataset.workTab;
        renderCurrentView();
      });
    });
    area.querySelector("#workSearchInput")?.addEventListener("input", (e) => {
      filters.workSearch = e.target.value;
      const pos = e.target.selectionStart;
      renderCurrentView();
      const inp = area.querySelector("#workSearchInput");
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    });
    area.querySelector("#historySearchInput")?.addEventListener("input", (e) => {
      filters.historySearch = e.target.value;
      const pos = e.target.selectionStart;
      renderCurrentView();
      const inp = area.querySelector("#historySearchInput");
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    });
    area.querySelector("#workFreqFilter")?.addEventListener("change", (e) => { filters.workFreq = e.target.value; renderCurrentView(); });
    area.querySelector("#workStatusFilter")?.addEventListener("change", (e) => { filters.workStatus = e.target.value; renderCurrentView(); });
    area.querySelector("#workAssigneeFilter")?.addEventListener("change", (e) => { filters.workAssignee = e.target.value; renderCurrentView(); });

    area.querySelectorAll("[data-toggle-task]").forEach((btn) => {
      btn.addEventListener("click", () => toggleTaskStatus(btn.dataset.toggleTask));
    });
    area.querySelectorAll("[data-reassign-task]").forEach((sel) => {
      sel.addEventListener("change", (e) => {
        if (!requirePerm("manageAllTasks")) return renderCurrentView();
        const t = state.tasks.find((x) => x.id === sel.dataset.reassignTask);
        if (!t) return;
        t.assigneeId = e.target.value;
        addWorkHistory(t.title, "reassigned", t.assigneeId, `Reassigned to ${roommateName(t.assigneeId)}.`);
        saveState();
        renderCurrentView();
        showToast(`Reassigned to ${roommateName(t.assigneeId)}.`, "success");
      });
    });
    area.querySelectorAll("[data-edit-task]").forEach((btn) => {
      btn.addEventListener("click", () => openTaskModal(btn.dataset.editTask));
    });
    area.querySelectorAll("[data-delete-task]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!requirePerm("manageAllTasks")) return;
        const t = state.tasks.find((x) => x.id === btn.dataset.deleteTask);
        if (!t) return;
        confirmAction({
          title: `Delete "${t.title}"?`,
          message: "This task will be removed from the schedule.",
          onConfirm: () => {
            state.tasks = state.tasks.filter((x) => x.id !== t.id);
            saveState();
            renderCurrentView();
            showToast("Task deleted.", "success");
          },
        });
      });
    });

    // Expenses
    area.querySelector("#expenseMonthFilter")?.addEventListener("change", (e) => { filters.expenseMonth = e.target.value || currentMonthISO(); renderCurrentView(); });
    area.querySelector("#expenseCatFilter")?.addEventListener("change", (e) => { filters.expenseCategory = e.target.value; renderCurrentView(); });
    area.querySelector("#expenseStatusFilter")?.addEventListener("change", (e) => { filters.expenseStatus = e.target.value; renderCurrentView(); });
    area.querySelectorAll("[data-manage-shares]").forEach((btn) => {
      btn.addEventListener("click", () => openExpenseSharesModal(btn.dataset.manageShares));
    });
    area.querySelectorAll("[data-edit-expense]").forEach((btn) => {
      btn.addEventListener("click", () => openExpenseModal(btn.dataset.editExpense));
    });
    area.querySelectorAll("[data-delete-expense]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!requirePerm("editExpenses")) return;
        const ex = state.expenses.find((x) => x.id === btn.dataset.deleteExpense);
        if (!ex) return;
        confirmAction({
          title: `Delete "${ex.title}"?`,
          message: `Remove this ${money(ex.amount)} expense record permanently?`,
          onConfirm: () => {
            state.expenses = state.expenses.filter((x) => x.id !== ex.id);
            saveState();
            renderCurrentView();
            showToast("Expense deleted.", "success");
          },
        });
      });
    });

    // Shopping
    area.querySelector("#shopSearchInput")?.addEventListener("input", (e) => {
      filters.shoppingSearch = e.target.value;
      const pos = e.target.selectionStart;
      renderCurrentView();
      const inp = area.querySelector("#shopSearchInput");
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    });
    area.querySelector("#shopStatusFilter")?.addEventListener("change", (e) => { filters.shoppingStatus = e.target.value; renderCurrentView(); });
    area.querySelector("#shopCatFilter")?.addEventListener("change", (e) => { filters.shoppingCategory = e.target.value; renderCurrentView(); });
    area.querySelectorAll("[data-action='add-shopping']").forEach((btn) => btn.addEventListener("click", () => openShoppingModal()));
    area.querySelector("[data-action='convert-shopping']")?.addEventListener("click", () => {
      const bought = state.shopping.filter((s) => s.purchased);
      const total = bought.reduce((sum, s) => sum + (Number(s.estPrice) || 0), 0);
      openExpenseModal(null, {
        title: `Grocery Shopping (${bought.length} items)`,
        category: "Groceries",
        amount: total > 0 ? total : "",
        notes: bought.map((b) => `${b.name} (${b.quantity})`).join(", "),
      });
    });
    area.querySelectorAll("[data-toggle-shopping]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const s = state.shopping.find((x) => x.id === btn.dataset.toggleShopping);
        if (!s) return;
        s.purchased = !s.purchased;
        saveState();
        renderCurrentView();
        showToast(s.purchased ? `"${s.name}" marked purchased.` : `"${s.name}" moved back to needed.`, s.purchased ? "success" : "info");
      });
    });
    area.querySelectorAll("[data-edit-shopping]").forEach((btn) => {
      btn.addEventListener("click", () => openShoppingModal(btn.dataset.editShopping));
    });
    area.querySelectorAll("[data-delete-shopping]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!requirePerm("manageShopping")) return;
        const s = state.shopping.find((x) => x.id === btn.dataset.deleteShopping);
        if (!s) return;
        confirmAction({
          title: `Delete "${s.name}"?`,
          message: "Remove this item from the shopping list?",
          onConfirm: () => {
            state.shopping = state.shopping.filter((x) => x.id !== s.id);
            saveState();
            renderCurrentView();
            showToast("Item removed.", "success");
          },
        });
      });
    });

    // Announcements
    area.querySelectorAll("[data-ann-filter]").forEach((btn) => {
      btn.addEventListener("click", () => { filters.announceFilter = btn.dataset.annFilter; renderCurrentView(); });
    });
    area.querySelector("[data-action='add-announcement']")?.addEventListener("click", () => openAnnouncementModal());
    area.querySelectorAll("[data-edit-announcement]").forEach((btn) => {
      btn.addEventListener("click", () => openAnnouncementModal(btn.dataset.editAnnouncement));
    });
    area.querySelectorAll("[data-delete-announcement]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!requirePerm("manageAnnouncements")) return;
        const a = state.announcements.find((x) => x.id === btn.dataset.deleteAnnouncement);
        if (!a) return;
        confirmAction({
          title: "Delete Announcement?",
          message: `Remove "${a.title}" from the notice board?`,
          onConfirm: () => {
            state.announcements = state.announcements.filter((x) => x.id !== a.id);
            saveState();
            renderCurrentView();
            showToast("Announcement deleted.", "success");
          },
        });
      });
    });

    // Maintenance
    area.querySelector("#maintStatusFilter")?.addEventListener("change", (e) => { filters.maintStatus = e.target.value; renderCurrentView(); });
    area.querySelector("#maintCatFilter")?.addEventListener("change", (e) => { filters.maintCategory = e.target.value; renderCurrentView(); });
    area.querySelector("[data-action='add-maint']")?.addEventListener("click", () => openMaintModal());
    area.querySelectorAll("[data-maint-status]").forEach((sel) => {
      sel.addEventListener("change", (e) => {
        if (!requirePerm("manageMaintenance")) return renderCurrentView();
        const m = state.maintenance.find((x) => x.id === sel.dataset.maintStatus);
        if (!m) return;
        m.status = e.target.value;
        saveState();
        renderCurrentView();
        showToast(`Status updated to "${m.status}".`, "success");
      });
    });
    area.querySelectorAll("[data-edit-maint]").forEach((btn) => {
      btn.addEventListener("click", () => openMaintModal(btn.dataset.editMaint));
    });
    area.querySelectorAll("[data-delete-maint]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!requirePerm("manageMaintenance")) return;
        const m = state.maintenance.find((x) => x.id === btn.dataset.deleteMaint);
        if (!m) return;
        confirmAction({
          title: "Delete Maintenance Report?",
          message: `Remove "${m.title}" from maintenance tracking?`,
          onConfirm: () => {
            state.maintenance = state.maintenance.filter((x) => x.id !== m.id);
            saveState();
            renderCurrentView();
            showToast("Maintenance report deleted.", "success");
          },
        });
      });
    });

    // Room Rules
    area.querySelector("#ruleCatFilter")?.addEventListener("change", (e) => { filters.ruleCategory = e.target.value; renderCurrentView(); });
    area.querySelector("[data-action='add-rule']")?.addEventListener("click", () => openRuleModal());
    area.querySelectorAll("[data-edit-rule]").forEach((btn) => {
      btn.addEventListener("click", () => openRuleModal(btn.dataset.editRule));
    });
    area.querySelectorAll("[data-delete-rule]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!requirePerm("editRules")) return;
        const r = state.rules.find((x) => x.id === btn.dataset.deleteRule);
        if (!r) return;
        confirmAction({
          title: `Delete Rule "${r.title}"?`,
          message: "This rule will be removed from the shared guidelines.",
          onConfirm: () => {
            state.rules = state.rules.filter((x) => x.id !== r.id);
            saveState();
            renderCurrentView();
            showToast("Rule deleted.", "success");
          },
        });
      });
    });

    // Permissions
    area.querySelectorAll("[data-perm-key]").forEach((cb) => {
      cb.addEventListener("change", (e) => {
        if (!requirePerm("managePermissions", "Only Room Admin can change permissions.")) {
          e.target.checked = !e.target.checked;
          return;
        }
        state.permissions[cb.dataset.permKey] = e.target.checked;
        saveState();
        showToast("Permission setting updated.", "success");
      });
    });
    area.querySelectorAll("[data-role-select]").forEach((sel) => {
      sel.addEventListener("change", (e) => {
        if (!requirePerm("managePermissions", "Only Room Admin can change roles.")) return renderCurrentView();
        const rm = getRoommate(sel.dataset.roleSelect);
        if (!rm) return;
        const nextRole = e.target.value;
        if (rm.role === "admin" && nextRole !== "admin" && state.roommates.filter((r) => r.role === "admin").length <= 1) {
          showToast("At least one Room Admin must remain.", "error");
          return renderCurrentView();
        }
        rm.role = nextRole;
        saveState();
        renderCurrentView();
        showToast(`${rm.name} is now ${nextRole === "admin" ? "a Room Admin" : "a Roommate"}.`, "success");
      });
    });
    area.querySelector("[data-action='export-data']")?.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `roomsync-backup-${todayISO()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Backup downloaded!", "success");
    });
    area.querySelector("[data-action='reset-data']")?.addEventListener("click", () => {
      if (!requirePerm("managePermissions")) return;
      confirmAction({
        title: "Reset All Demo Data?",
        message: "This will erase your current changes and restore the original sample data.",
        okLabel: "Reset Data",
        onConfirm: () => {
          state = createSampleState();
          filters.expenseMonth = currentMonthISO();
          saveState();
          renderCurrentView();
          showToast("Sample data restored.", "success");
        },
      });
    });
  }

  /* ------------------------------------------------------------------------
     Bootstrap Application
     ------------------------------------------------------------------------ */
  function init() {
    initTheme();

    // Inject sidebar icons
    document.querySelectorAll("[data-icon]").forEach((el) => {
      el.innerHTML = ICONS[el.dataset.icon] || "";
    });

    // Navigation click handlers
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => navigate(btn.dataset.nav));
    });

    // Topbar controls
    document.getElementById("themeToggleBtn").addEventListener("click", toggleTheme);
    document.getElementById("mobileMenuBtn").addEventListener("click", openMobileSidebar);
    document.getElementById("sidebarCloseBtn").addEventListener("click", closeMobileSidebar);
    sidebarBackdrop.addEventListener("click", closeMobileSidebar);

    document.getElementById("actingUserSelect").addEventListener("change", (e) => {
      state.activeUserId = e.target.value;
      saveState();
      renderCurrentView();
      const u = getActiveUser();
      showToast(`Viewing as ${u.name} (${u.role === "admin" ? "Admin" : "Roommate"})`, "info");
    });

    updateShellMeta();
    renderCurrentView();
    maybeAutoUpdateLocation();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
