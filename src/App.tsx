import React, { useState, useEffect, FormEvent } from 'react';
import { collection, doc, getDocs, getDoc, setDoc, deleteDoc, onSnapshot, updateDoc } from 'firebase/firestore';
import { signInAnonymously } from 'firebase/auth';
import { db, auth } from './firebase';
import { 
  ShoppingCart, 
  Search, 
  Sparkles, 
  Clock, 
  ShieldCheck, 
  Instagram, 
  Trash2, 
  Plus, 
  Minus, 
  X, 
  ChevronRight, 
  Flame, 
  Gamepad2, 
  Bus, 
  Car, 
  Sliders, 
  CreditCard, 
  HelpCircle, 
  Check,
  TrendingUp,
  Award,
  Users,
  Copy,
  Info,
  BadgeAlert,
  Send,
  MessageSquare,
  Zap,
  Lock,
  Unlock,
  Edit2,
  PlusCircle,
  RotateCcw,
  LogOut,
  Megaphone,
  Bell,
  Volume2,
  CheckCircle2,
  Star
} from 'lucide-react';

// Interfaces for our state and items
interface Category {
  id: string;
  name: string;
  desc: string;
  badge: string;
  category: string;
  comingSoon?: boolean;
  icon?: string;
}

interface PricelistItem {
  id: string;
  name: string;
  price: number;
  category: string;
  subcategory: string;
  popular?: boolean;
  notAvailable?: boolean;
}

interface ServiceType {
  id: string;
  name: string;
}

const DEFAULT_SERVICE_TYPES: ServiceType[] = [
  { id: 'joki', name: 'Joki' },
  { id: 'gift', name: 'Gift' }
];

const ICON_MAP: Record<string, any> = {
  flame: Flame,
  car: Car,
  sparkles: Sparkles,
  zap: Zap,
  star: Star,
  sliders: Sliders,
  bus: Bus,
  gamepad: Gamepad2,
  award: Award,
  trending: TrendingUp,
  users: Users,
  payment: CreditCard,
  shield: ShieldCheck,
  megaphone: Megaphone,
  bell: Bell,
  volume: Volume2,
  check: CheckCircle2
};

const ICON_TEMPLATES = [
  { id: 'flame', label: 'Flame (Hype/Hot)' },
  { id: 'car', label: 'Car (Racing)' },
  { id: 'sparkles', label: 'Sparkles (Magic)' },
  { id: 'zap', label: 'Zap (Fast)' },
  { id: 'star', label: 'Star (Promo)' },
  { id: 'sliders', label: 'Sliders (Tuning)' },
  { id: 'bus', label: 'Bus (Explore)' },
  { id: 'gamepad', label: 'Gamepad (Play)' },
  { id: 'award', label: 'Award (Pro)' },
  { id: 'trending', label: 'Trending (Booster)' },
  { id: 'users', label: 'Users (Co-op)' },
  { id: 'payment', label: 'Card (Top Up)' },
  { id: 'shield', label: 'Shield (Aman)' }
];

interface CartItem {
  item: PricelistItem;
  quantity: number;
}

const DEFAULT_SUBCATEGORIES: Category[] = [
  { id: 'dds', name: 'Drag Drive Simulator', desc: 'Joki Roblox', badge: 'Aman & Murah', category: 'joki', icon: 'flame' },
  { id: 'cdid', name: 'Car Driving Indonesia', desc: 'Joki Roblox', badge: 'Terlaris', category: 'joki', icon: 'car' },
  { id: 'gamepass-reguler', name: 'GamePass DDS Reguler', desc: 'Gift In-Game', badge: 'Proses 12-19', category: 'gift', icon: 'sparkles' },
  { id: 'gamepass-kilat', name: 'GamePass DDS Kilat', desc: 'Gift In-Game', badge: 'Buka 09.00 - 23.00', category: 'gift', icon: 'zap' },
  { id: 'gamepass-cdid', name: 'GamePass CDID', desc: 'Gift In-Game', badge: 'Koin Instan', category: 'gift', icon: 'star' },
  { id: 'driving-empire', name: 'Driving Empire', desc: 'Joki Roblox', badge: 'Soon', category: 'joki', comingSoon: true, icon: 'sliders' },
  { id: 'bus-explore', name: 'Bus Explore Indonesia', desc: 'Joki Roblox', badge: 'Soon', category: 'joki', comingSoon: true, icon: 'bus' }
];

const INITIAL_ITEMS: PricelistItem[] = [
  // JOKI ROBLOX - Drag Drive Simulator (DDS)
  { id: 'dds-300m', name: '300 Juta Cash', price: 20000, category: 'joki', subcategory: 'dds' },
  { id: 'dds-500m', name: '500 Juta Cash', price: 30000, category: 'joki', subcategory: 'dds' },
  { id: 'dds-700m', name: '700 Juta Cash', price: 38000, category: 'joki', subcategory: 'dds' },
  { id: 'dds-1b', name: '1 Miliar Cash', price: 60000, category: 'joki', subcategory: 'dds', popular: true },
  { id: 'dds-2b', name: '2 Miliar Cash', price: 110000, category: 'joki', subcategory: 'dds' },
  { id: 'dds-5b', name: '5 Miliar Cash', price: 270000, category: 'joki', subcategory: 'dds' },

  // JOKI ROBLOX - Car Driving Indonesia (CDID)
  { id: 'cdid-10b', name: '10 Miliar Cash', price: 15000, category: 'joki', subcategory: 'cdid' },
  { id: 'cdid-20b', name: '20 Miliar Cash', price: 20000, category: 'joki', subcategory: 'cdid' },
  { id: 'cdid-50b', name: '50 Miliar Cash', price: 30000, category: 'joki', subcategory: 'cdid' },
  { id: 'cdid-100b', name: '100 Miliar Cash', price: 50000, category: 'joki', subcategory: 'cdid', popular: true },
  { id: 'cdid-200b', name: '200 Miliar Cash', price: 100000, category: 'joki', subcategory: 'cdid' },
  { id: 'cdid-400b', name: '400 Miliar Cash', price: 200000, category: 'joki', subcategory: 'cdid' },

  // GAMEPASS DDS REGULER (subcategory: 'gamepass-reguler')
  { id: 'reg-suspension', name: 'Suspension Pro [Reguler]', price: 6000, category: 'gift', subcategory: 'gamepass-reguler' },
  { id: 'reg-boombox', name: 'Boombox Radio [Reguler]', price: 6000, category: 'gift', subcategory: 'gamepass-reguler' },
  { id: 'reg-advance-paint', name: 'Advance Paint [Reguler]', price: 10000, category: 'gift', subcategory: 'gamepass-reguler' },
  { id: 'reg-accessories', name: 'Premium Accessories [Reguler]', price: 10000, category: 'gift', subcategory: 'gamepass-reguler' },
  { id: 'reg-rims', name: 'Exclusive Rims [Reguler]', price: 13000, category: 'gift', subcategory: 'gamepass-reguler' },
  { id: 'reg-custom-plate', name: 'Custom Plate [Reguler]', price: 13000, category: 'gift', subcategory: 'gamepass-reguler' },
  { id: 'reg-slot-limit', name: 'Slot Limit Unlock [Reguler]', price: 14000, category: 'gift', subcategory: 'gamepass-reguler' },
  { id: 'reg-dragspec', name: 'DragSpec [Reguler]', price: 16000, category: 'gift', subcategory: 'gamepass-reguler' },
  { id: 'reg-luxury', name: 'Luxury [Reguler]', price: 17000, category: 'gift', subcategory: 'gamepass-reguler' },
  { id: 'reg-police', name: 'Police [Reguler]', price: 20000, category: 'gift', subcategory: 'gamepass-reguler' },
  { id: 'reg-2x-paycheck', name: '2x Paycheck [Reguler]', price: 51000, category: 'gift', subcategory: 'gamepass-reguler', popular: true },
  { id: 'reg-50m-cash', name: '50 Juta Cash [Reguler]', price: 10000, category: 'gift', subcategory: 'gamepass-reguler' },
  { id: 'reg-100m-cash', name: '100 Juta Cash [Reguler]', price: 14000, category: 'gift', subcategory: 'gamepass-reguler' },
  { id: 'reg-500m-cash', name: '500 Juta Cash [Reguler]', price: 42000, category: 'gift', subcategory: 'gamepass-reguler' },

  // GAMEPASS DDS KILAT (subcategory: 'gamepass-kilat')
  { id: 'kilat-custom-plate', name: 'Custom Plate [Kilat]', price: 14000, category: 'gift', subcategory: 'gamepass-kilat' },
  { id: 'kilat-advance-paint', name: 'Advance Paint [Kilat]', price: 10000, category: 'gift', subcategory: 'gamepass-kilat' },
  { id: 'kilat-2x-paycheck', name: '2x Paycheck [Kilat]', price: 75000, category: 'gift', subcategory: 'gamepass-kilat', popular: true },
  { id: 'kilat-luxury', name: 'Luxury [Kilat]', price: 20000, category: 'gift', subcategory: 'gamepass-kilat' },
  { id: 'kilat-dragspec', name: 'Dragspec [Kilat]', price: 18000, category: 'gift', subcategory: 'gamepass-kilat' },
  { id: 'kilat-boombox', name: 'Boombox Radio [Kilat]', price: 6000, category: 'gift', subcategory: 'gamepass-kilat' },
  { id: 'kilat-police', name: 'Police Pass [Kilat]', price: 23000, category: 'gift', subcategory: 'gamepass-kilat' },
  { id: 'kilat-suspension', name: 'Suspension Pro [Kilat]', price: 6000, category: 'gift', subcategory: 'gamepass-kilat' },
  { id: 'kilat-rims', name: 'Exclusive Rims [Kilat]', price: 14000, category: 'gift', subcategory: 'gamepass-kilat' },
  { id: 'kilat-slot-limit', name: 'Slot Limit Unlocker [Kilat]', price: 14000, category: 'gift', subcategory: 'gamepass-kilat' },
  { id: 'kilat-accessories', name: 'Premium Accessories [Kilat]', price: 11000, category: 'gift', subcategory: 'gamepass-kilat' },
  { id: 'kilat-10m-cash', name: '10 Juta Cash [Kilat]', price: 11000, category: 'gift', subcategory: 'gamepass-kilat' },
  { id: 'kilat-50m-cash', name: '50 Juta Cash [Kilat]', price: 13000, category: 'gift', subcategory: 'gamepass-kilat' },
  { id: 'kilat-100m-cash', name: '100 Juta Cash [Kilat]', price: 16000, category: 'gift', subcategory: 'gamepass-kilat' },
  { id: 'kilat-300m-cash', name: '300 Juta Cash [Kilat]', price: 30000, category: 'gift', subcategory: 'gamepass-kilat' },
  { id: 'kilat-500m-cash', name: '500 Juta Cash [Kilat]', price: 55000, category: 'gift', subcategory: 'gamepass-kilat' },
  { id: 'kilat-1b-cash', name: '1 Miliar Cash [Kilat]', price: 110000, category: 'gift', subcategory: 'gamepass-kilat' },

  // GAMEPASS CDID (subcategory: 'gamepass-cdid')
  { id: 'gp-cdid-10b', name: '10 Miliar Cash [GamePass CDID]', price: 15000, category: 'gift', subcategory: 'gamepass-cdid' },
  { id: 'gp-cdid-20b', name: '20 Miliar Cash [GamePass CDID]', price: 20000, category: 'gift', subcategory: 'gamepass-cdid' },
  { id: 'gp-cdid-50b', name: '50 Miliar Cash [GamePass CDID]', price: 30000, category: 'gift', subcategory: 'gamepass-cdid' },
  { id: 'gp-cdid-100b', name: '100 Miliar Cash [GamePass CDID]', price: 50000, category: 'gift', subcategory: 'gamepass-cdid', popular: true },
  { id: 'gp-cdid-200b', name: '200 Miliar Cash [GamePass CDID]', price: 100000, category: 'gift', subcategory: 'gamepass-cdid' },
  { id: 'gp-cdid-400b', name: '400 Miliar Cash [GamePass CDID]', price: 200000, category: 'gift', subcategory: 'gamepass-cdid' },
];

export default function App() {
  // Live WIB Time Clock State
  const [wibTime, setWibTime] = useState<Date>(() => {
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    return new Date(utc + (3600000 * 7));
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
      setWibTime(new Date(utc + (3600000 * 7)));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatWIBClock = (date: Date) => {
    return date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }) + ' WIB';
  };

  const wibHour = wibTime.getHours();
  
  // Status check variables based on WIB Time
  const isStoreOpen = wibHour >= 9 && wibHour < 23;
  const isRegulerOpen = wibHour >= 12 && wibHour < 19;
  const isKilatOpen = wibHour >= 9 && wibHour < 23;

  // Pricelist Items state loaded from localStorage or default
  const [items, setItems] = useState<PricelistItem[]>(INITIAL_ITEMS);
  const [itemsLoading, setItemsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const saveItems = (newItems: PricelistItem[]) => {
    setItems(newItems);
    localStorage.setItem('sientong_store_items', JSON.stringify(newItems));
  };

  // Admin states
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    return sessionStorage.getItem('sientong_admin') === 'true';
  });
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminPasswordError, setAdminPasswordError] = useState<string | null>(null);

  // Item management states
  const [isEditItemModalOpen, setIsEditItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PricelistItem | null>(null);
  const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);
  const [newItem, setNewItem] = useState<Partial<PricelistItem>>({
    id: '',
    name: '',
    price: 0,
    category: 'gift',
    subcategory: 'gamepass-kilat',
    popular: false,
    notAvailable: false
  });

  // Announcement and Popup states
  const [announcement, setAnnouncement] = useState<string>(() => {
    return localStorage.getItem('sientong_announcement') || '🔥 PROMO SPESIAL: Jasa Joki Roblox Tercepat & Termurah se-Indonesia! Silakan pilih layanan terbaik kami.';
  });
  const [popupTitle, setPopupTitle] = useState<string>(() => {
    return localStorage.getItem('sientong_popup_title') || '📢 PENGUMUMAN SIENTONG STORE';
  });
  const [popupMessage, setPopupMessage] = useState<string>(() => {
    return localStorage.getItem('sientong_popup_message') || 'Selamat datang di Sientong Store! Kami aktif memproses pesanan setiap hari. Pengerjaan joki dilakukan secepatnya setelah pembayaran berhasil dikonfirmasi ke admin Instagram kami.';
  });
  const [isPopupEnabled, setIsPopupEnabled] = useState<boolean>(() => {
    return localStorage.getItem('sientong_popup_enabled') !== 'false';
  });
  const [showPopup, setShowPopup] = useState<boolean>(() => {
    return sessionStorage.getItem('sientong_popup_closed') !== 'true';
  });
  const [isAnnounceSettingsOpen, setIsAnnounceSettingsOpen] = useState(false);
  
  // Temp form states for managing announcement/popup in admin panel
  const [tempAnn, setTempAnn] = useState('');
  const [tempPopupTitle, setTempPopupTitle] = useState('');
  const [tempPopupMsg, setTempPopupMsg] = useState('');
  const [tempPopupEnabled, setTempPopupEnabled] = useState(true);

  const [subcategories, setSubcategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('sientong_store_subcategories');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse subcategories, using defaults:', e);
      }
    }
    return DEFAULT_SUBCATEGORIES;
  });

  const saveSubcategories = (newCats: Category[]) => {
    setSubcategories(newCats);
    localStorage.setItem('sientong_store_subcategories', JSON.stringify(newCats));
  };

  const [isManageCategoriesOpen, setIsManageCategoriesOpen] = useState(false);
  const [adminCatTab, setAdminCatTab] = useState<'categories' | 'servicetypes'>('categories');
  
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>(() => {
    const saved = localStorage.getItem('sientong_store_service_types');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse service types, using defaults:', e);
      }
    }
    return DEFAULT_SERVICE_TYPES;
  });

  const saveServiceTypes = (newTypes: ServiceType[]) => {
    setServiceTypes(newTypes);
    localStorage.setItem('sientong_store_service_types', JSON.stringify(newTypes));
  };

  const [newServiceType, setNewServiceType] = useState<Partial<ServiceType>>({
    id: '',
    name: ''
  });

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [newCategory, setNewCategory] = useState<Partial<Category>>({
    id: '',
    name: '',
    desc: 'Joki Roblox',
    badge: 'Aman & Murah',
    category: 'joki',
    comingSoon: false,
    icon: 'flame'
  });

  const [loadingDb, setLoadingDb] = useState(true);
  
  // Admin Panel state variables
  const [adminTab, setAdminTab] = useState<'overview' | 'items' | 'categories' | 'settings'>('overview');
  const [adminItemSearch, setAdminItemSearch] = useState('');
  const [adminItemCategoryFilter, setAdminItemCategoryFilter] = useState('all');
  const [adminItemSubcategoryFilter, setAdminItemSubcategoryFilter] = useState('all');
  const [isAdminPreview, setIsAdminPreview] = useState(false);

  // Sync settings when admin status is active
  useEffect(() => {
    if (isAdmin) {
      setTempAnn(announcement);
      setTempPopupTitle(popupTitle);
      setTempPopupMsg(popupMessage);
      setTempPopupEnabled(isPopupEnabled);
    }
  }, [isAdmin, announcement, popupTitle, popupMessage, isPopupEnabled]);

  useEffect(() => {
    // 1. Start fetching data immediately using real-time listeners (parallel)
    const unsubTypes = onSnapshot(collection(db, 'service_types'), (snap) => {
      const data = snap.docs.map(d => d.data() as ServiceType);
      console.log("Service types loaded:", data);
      setServiceTypes(data);
      localStorage.setItem('sientong_store_service_types', JSON.stringify(data));
    });
    
    const unsubCats = onSnapshot(collection(db, 'subcategories'), (snap) => {
      const data = snap.docs.map(d => d.data() as Category);
      console.log("Categories loaded:", data);
      setSubcategories(data);
      localStorage.setItem('sientong_store_subcategories', JSON.stringify(data));
    });

    const unsubItems = onSnapshot(collection(db, 'items'), (snap) => {
      const data = snap.docs.map(d => d.data() as PricelistItem);
      console.log("Items loaded from Firestore, count:", snap.docs.length);
      if (snap.docs.length > 0) {
        setItems(data);
        localStorage.setItem('sientong_store_items', JSON.stringify(data));
      } else {
        console.warn("Firestore items collection is empty, ignoring update.");
      }
      setItemsLoading(false);
    });

    const unsubSettings = onSnapshot(doc(db, 'settings', 'general'), (snap) => {
      if (snap.exists()) {
        const sData = snap.data();
        if (sData.announcement !== undefined) setAnnouncement(sData.announcement);
        if (sData.popupTitle !== undefined) setPopupTitle(sData.popupTitle);
        if (sData.popupMessage !== undefined) setPopupMessage(sData.popupMessage);
        if (sData.isPopupEnabled !== undefined) setIsPopupEnabled(!!sData.isPopupEnabled);
        
        localStorage.setItem('sientong_announcement', sData.announcement || '');
        localStorage.setItem('sientong_popup_title', sData.popupTitle || '');
        localStorage.setItem('sientong_popup_message', sData.popupMessage || '');
        localStorage.setItem('sientong_popup_enabled', String(!!sData.isPopupEnabled));
      }
    });

    // We can stop the loading screen immediately.
    setLoadingDb(false);

    // 2. Auth happens independently (for admin features)
    signInAnonymously(auth).then(async (authUser) => {
        console.log("Authenticated anonymously with Firebase:", authUser.user.uid);
        if (sessionStorage.getItem('sientong_admin') === 'true') {
          try {
            await setDoc(doc(db, 'admins', authUser.user.uid), {
              passcode: 'kenari88'
            });
            console.log("Admin session validated and registered in Firestore:", authUser.user.uid);
          } catch (adminErr) {
            console.error("Failed to register admin session in Firestore:", adminErr);
          }
        }
    }).catch(authError => {
        console.warn("Firebase Anonymous Sign-In failed/restricted during load. Using public/local read:", authError);
    });

    return () => {
      unsubTypes();
      unsubCats();
      unsubItems();
      unsubSettings();
    };
  }, []);

  // States
  const [selectedSub, setSelectedSub] = useState<string>('dds');

  useEffect(() => {
    if (subcategories.length > 0 && !subcategories.find(c => c.id === selectedSub)) {
      setSelectedSub(subcategories[0].id);
    }
  }, [subcategories, selectedSub]);
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  
  // Checkout Form
  const [robloxUsername, setRobloxUsername] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('QRIS'); // Removed OVO/Gopay, only QRIS or DANA
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [copiedNotification, setCopiedNotification] = useState(false);
  const [warningNotification, setWarningNotification] = useState<string | null>(null);

  const triggerWarning = (msg: string) => {
    setWarningNotification(msg);
    setTimeout(() => setWarningNotification(null), 4000);
  };

  // Admin and item actions
  const handleAdminLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (adminPasswordInput === 'kenari88') {
      setIsAdmin(true);
      sessionStorage.setItem('sientong_admin', 'true');
      setIsAdminModalOpen(false);
      setAdminPasswordInput('');
      setAdminPasswordError(null);

      try {
        let user = auth.currentUser;
        if (!user) {
          console.log("Attempting to sign in anonymously on admin login...");
          try {
            const authUser = await signInAnonymously(auth);
            user = authUser.user;
          } catch (signInErr) {
            console.warn("Anonymous sign-in failed, continuing with local admin state:", signInErr);
          }
        }

        if (user) {
          await setDoc(doc(db, 'admins', user.uid), {
            passcode: 'kenari88'
          });
          console.log("Admin UID registered in Firestore:", user.uid);
        } else {
          console.warn("No user for admin registration, skipping Firestore sync.");
        }
        
        // Seed only if we have a user and can access Firestore
        if (user) {
          const [itemSnap, typeSnap, subSnap] = await Promise.all([
            getDocs(collection(db, 'items')),
            getDocs(collection(db, 'service_types')),
            getDocs(collection(db, 'subcategories'))
          ]);

          if (itemSnap.empty || typeSnap.empty || subSnap.empty) {
            triggerWarning('Menyiapkan database Firestore untuk pertama kali...');
            if (typeSnap.empty) {
              for (const t of DEFAULT_SERVICE_TYPES) {
                await setDoc(doc(db, 'service_types', t.id), t);
              }
            }
            if (subSnap.empty) {
              for (const c of DEFAULT_SUBCATEGORIES) {
                await setDoc(doc(db, 'subcategories', c.id), c);
              }
            }
            if (itemSnap.empty) {
              for (const item of INITIAL_ITEMS) {
                await setDoc(doc(db, 'items', item.id), item);
              }
            }
            await setDoc(doc(db, 'settings', 'general'), {
              announcement: announcement || '🔥 PROMO SPESIAL: Jasa Joki Roblox Tercepat & Termurah se-Indonesia! Silakan pilih layanan terbaik kami.',
              popupTitle: popupTitle || '📢 PENGUMUMAN SIENTONG STORE',
              popupMessage: popupMessage || 'Selamat datang di Sientong Store! Kami aktif memproses pesanan setiap hari. Pengerjaan joki dilakukan secepatnya setelah pembayaran berhasil dikonfirmasi ke admin Instagram kami.',
              isPopupEnabled: isPopupEnabled
            });
            triggerWarning('Database Firestore berhasil di-seed dengan data default!');
          }
        }
      } catch (err: any) {
        console.error("Error setting up Firestore admin/seed:", err);
      }
    } else {
      setAdminPasswordError('Password salah! Silakan coba lagi.');
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    sessionStorage.removeItem('sientong_admin');
  };

  const handleDeleteItem = async (itemId: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus item ini dari pricelist?')) {
      try {
        await deleteDoc(doc(db, 'items', itemId));
        const updated = items.filter(item => item.id !== itemId);
        saveItems(updated);
        triggerWarning('Item berhasil dihapus.');
      } catch (err: any) {
        console.error("Firestore error:", err);
        triggerWarning(`Gagal menghapus item dari cloud: ${err.message || err}`);
      }
    }
  };

  const handleSaveEditedItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingItem || isSaving) return;
    setIsSaving(true);
    try {
      await setDoc(doc(db, 'items', editingItem.id), editingItem);
      setIsEditItemModalOpen(false);
      setEditingItem(null);
      triggerWarning('Perubahan item berhasil disimpan.');
    } catch (err: any) {
      console.error("Firestore error:", err);
      // Revert optimistic update on failure - by re-triggering snapshot or just refreshing items
      triggerWarning(`Gagal menyimpan perubahan item ke cloud: ${err.message || err}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveAnnounceSettings = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'settings', 'general'), {
        announcement: tempAnn,
        popupTitle: tempPopupTitle,
        popupMessage: tempPopupMsg,
        isPopupEnabled: tempPopupEnabled
      });

      setAnnouncement(tempAnn);
      setPopupTitle(tempPopupTitle);
      setPopupMessage(tempPopupMsg);
      setIsPopupEnabled(tempPopupEnabled);

      localStorage.setItem('sientong_announcement', tempAnn);
      localStorage.setItem('sientong_popup_title', tempPopupTitle);
      localStorage.setItem('sientong_popup_message', tempPopupMsg);
      localStorage.setItem('sientong_popup_enabled', String(tempPopupEnabled));
      
      setIsAnnounceSettingsOpen(false);
      triggerWarning('Pengaturan berhasil disimpan.');
    } catch (err: any) {
      console.error("Firestore error:", err);
      triggerWarning(`Gagal menyimpan pengaturan ke cloud: ${err.message || err}`);
    }
  };

  const handleAddNewItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!newItem.id || !newItem.name || newItem.price === undefined || newItem.price <= 0 || isSaving) {
      alert('Mohon isi ID, Nama, dan Harga item dengan benar.');
      return;
    }
    const itemToAdd: PricelistItem = {
      id: newItem.id,
      name: newItem.name,
      price: Number(newItem.price),
      category: newItem.category as 'joki' | 'gift',
      subcategory: newItem.subcategory as any,
      popular: !!newItem.popular,
      notAvailable: !!newItem.notAvailable
    };
    
    // Check if ID already exists
    if (items.some(item => item.id === itemToAdd.id)) {
      alert('ID item sudah terdaftar. Silakan gunakan ID unik.');
      return;
    }

    try {
      setIsSaving(true);

      console.log("Adding item to Firestore:", itemToAdd);
      await setDoc(doc(db, 'items', itemToAdd.id), itemToAdd);
      console.log("Successfully added to Firestore");

      setIsAddItemModalOpen(false);
      setNewItem({
        id: '',
        name: '',
        price: 0,
        category: 'gift',
        subcategory: 'gamepass-kilat',
        popular: false,
        notAvailable: false
      });
      triggerWarning(`Item ${itemToAdd.name} berhasil ditambahkan.`);
    } catch (err: any) {
      console.error("Firestore error:", err);
      triggerWarning(`Gagal menambahkan item ke cloud: ${err.message || err}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddNewServiceType = async (e: FormEvent) => {
    e.preventDefault();
    if (!newServiceType.id || !newServiceType.name) {
      triggerWarning('ID dan Nama tipe layanan harus diisi.');
      return;
    }
    const cleanId = newServiceType.id.toLowerCase().replace(/\s+/g, '-').trim();
    if (serviceTypes.some(t => t.id === cleanId)) {
      triggerWarning('ID tipe layanan sudah digunakan!');
      return;
    }

    const typeToAdd: ServiceType = {
      id: cleanId,
      name: newServiceType.name.trim()
    };

    try {
      await setDoc(doc(db, 'service_types', typeToAdd.id), typeToAdd);
      const updated = [...serviceTypes, typeToAdd];
      saveServiceTypes(updated);
      setNewServiceType({
        id: '',
        name: ''
      });
      triggerWarning(`Tipe layanan ${typeToAdd.name} berhasil ditambahkan.`);
    } catch (err: any) {
      console.error("Firestore error:", err);
      triggerWarning(`Gagal menambahkan tipe layanan ke cloud: ${err.message || err}`);
    }
  };

  const handleDeleteServiceType = async (typeId: string) => {
    if (typeId === 'joki' || typeId === 'gift') {
      triggerWarning('Tipe layanan bawaan (Joki & Gift) tidak boleh dihapus.');
      return;
    }
    if (confirm('Apakah Anda yakin ingin menghapus tipe layanan ini? Kategori yang menggunakan tipe layanan ini akan tetap ada, tapi disarankan untuk mengubahnya.')) {
      try {
        await deleteDoc(doc(db, 'service_types', typeId));
        const updated = serviceTypes.filter(t => t.id !== typeId);
        saveServiceTypes(updated);
        triggerWarning('Tipe layanan berhasil dihapus.');
      } catch (err: any) {
        console.error("Firestore error:", err);
        triggerWarning(`Gagal menghapus tipe layanan dari cloud: ${err.message || err}`);
      }
    }
  };

  const handleAddNewCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCategory.id || !newCategory.name || !newCategory.desc) {
      triggerWarning('ID, nama, dan deskripsi kategori harus diisi.');
      return;
    }
    const cleanId = newCategory.id.toLowerCase().replace(/\s+/g, '-').trim();
    if (subcategories.some(c => c.id === cleanId)) {
      triggerWarning('ID Kategori sudah digunakan!');
      return;
    }

    const catToAdd: Category = {
      id: cleanId,
      name: newCategory.name.trim(),
      desc: newCategory.desc.trim(),
      badge: (newCategory.badge || 'Aman & Murah').trim(),
      category: newCategory.category || 'joki',
      comingSoon: !!newCategory.comingSoon,
      icon: newCategory.icon || 'flame'
    };

    try {
      await setDoc(doc(db, 'subcategories', catToAdd.id), catToAdd);
      setNewCategory({
        id: '',
        name: '',
        desc: 'Joki Roblox',
        badge: 'Aman & Murah',
        category: 'joki',
        comingSoon: false,
        icon: 'flame'
      });
      triggerWarning(`Kategori ${catToAdd.name} berhasil ditambahkan.`);
    } catch (err: any) {
      console.error("Firestore error:", err);
      triggerWarning(`Gagal menambahkan kategori ke cloud: ${err.message || err}`);
    }
  };

  const handleSaveEditedCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    if (!editingCategory.name || !editingCategory.desc) {
      triggerWarning('Nama dan deskripsi kategori harus diisi.');
      return;
    }

    try {
      await setDoc(doc(db, 'subcategories', editingCategory.id), editingCategory);
      setEditingCategory(null);
      triggerWarning('Kategori berhasil diperbarui.');
    } catch (err: any) {
      console.error("Firestore error:", err);
      triggerWarning(`Gagal menyimpan perubahan kategori ke cloud: ${err.message || err}`);
    }
  };

  const handleDeleteCategory = async (catId: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus kategori ini? Semua item di dalam kategori ini juga akan terhapus.')) {
      try {
        await deleteDoc(doc(db, 'subcategories', catId));
        const itemsToDelete = items.filter(item => item.subcategory === catId);
        for (const item of itemsToDelete) {
          await deleteDoc(doc(db, 'items', item.id));
        }
        
        triggerWarning('Kategori & semua item di dalamnya berhasil dihapus.');
      } catch (err: any) {
        console.error("Firestore error:", err);
        triggerWarning(`Gagal menghapus kategori dari cloud: ${err.message || err}`);
      }
    }
  };

  const handleResetToDefault = async () => {
    if (confirm('Apakah Anda yakin ingin mengembalikan semua pricelist dan harga ke pengaturan default? Semua perubahan custom Anda akan hilang.')) {
      try {
        for (const t of DEFAULT_SERVICE_TYPES) {
          await setDoc(doc(db, 'service_types', t.id), t);
        }
        for (const c of DEFAULT_SUBCATEGORIES) {
          await setDoc(doc(db, 'subcategories', c.id), c);
        }
        for (const item of INITIAL_ITEMS) {
          await setDoc(doc(db, 'items', item.id), item);
        }
        await setDoc(doc(db, 'settings', 'general'), {
          announcement: '🔥 PROMO SPESIAL: Jasa Joki Roblox Tercepat & Termurah se-Indonesia! Silakan pilih layanan terbaik kami.',
          popupTitle: '📢 PENGUMUMAN SIENTONG STORE',
          popupMessage: 'Selamat datang di Sientong Store! Kami aktif memproses pesanan setiap hari. Pengerjaan joki dilakukan secepatnya setelah pembayaran berhasil dikonfirmasi ke admin Instagram kami.',
          isPopupEnabled: true
        });

        saveItems(INITIAL_ITEMS);
        saveSubcategories(DEFAULT_SUBCATEGORIES);
        saveServiceTypes(DEFAULT_SERVICE_TYPES);
        setSelectedSub('dds');
        triggerWarning('Reset Firestore ke default berhasil.');
      } catch (err: any) {
        console.error("Firestore error:", err);
        triggerWarning(`Gagal mereset Firestore ke default: ${err.message || err}`);
      }
    }
  };

  const isItemAvailable = (item: PricelistItem) => {
    if (item.notAvailable) {
      return false;
    }
    if (item.subcategory === 'gamepass-reguler') {
      return isRegulerOpen;
    }
    return true;
  };

  // Load cart from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('sientong_cart_v2');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error('Failed to parse cart:', e);
      }
    }
  }, []);

  const saveCart = (newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem('sientong_cart_v2', JSON.stringify(newCart));
  };

  const formatPrice = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(num);
  };

  const addToCart = (item: PricelistItem) => {
    if (!isItemAvailable(item)) {
      if (item.notAvailable) {
        triggerWarning(`Layanan ${item.name} saat ini sedang tidak tersedia.`);
      } else if (item.subcategory === 'gamepass-reguler') {
        triggerWarning('GamePass DDS Reguler saat ini sedang TUTUP (Jam proses: 12:00 - 19:00 WIB). Silakan pilih GamePass DDS Kilat atau GamePass CDID yang buka (09:00 - 23:00 WIB)!');
      } else {
        triggerWarning(`Layanan ${item.name} sedang tutup/tidak tersedia.`);
      }
      return;
    }
    const existing = cart.find(c => c.item.id === item.id);
    if (existing) {
      const updated = cart.map(c => 
        c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
      );
      saveCart(updated);
    } else {
      saveCart([...cart, { item, quantity: 1 }]);
    }
    setIsCartOpen(true);
  };

  const removeFromCart = (itemId: string, forceAll = false) => {
    const existing = cart.find(c => c.item.id === itemId);
    if (!existing) return;

    if (existing.quantity === 1 || forceAll) {
      const updated = cart.filter(c => c.item.id !== itemId);
      saveCart(updated);
    } else {
      const updated = cart.map(c => 
        c.item.id === itemId ? { ...c, quantity: c.quantity - 1 } : c
      );
      saveCart(updated);
    }
  };

  const clearCart = () => {
    saveCart([]);
  };

  const totalItemsCount = cart.reduce((total, item) => total + item.quantity, 0);
  const totalPrice = cart.reduce((total, item) => total + (item.item.price * item.quantity), 0);

  // Filter items based on subcategory & search text
  const getFilteredItems = (subcategory: string) => {
    return items.filter(item => 
      item.subcategory === subcategory && 
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  // Generate Instagram order format text
  const generateOrderMessage = () => {
    let msg = `Halo Sientong Store (@sientong.id)! 🌟\nSaya ingin memesan layanan Roblox berikut:\n\n`;
    msg += `📝 DAFTAR DETAIL PESANAN:\n`;
    
    cart.forEach((cartItem, idx) => {
      const foundCat = subcategories.find(c => c.id === cartItem.item.subcategory);
      const subName = foundCat ? foundCat.name : cartItem.item.subcategory;

      msg += `${idx + 1}. [${subName}] ${cartItem.item.name} x${cartItem.quantity} - ${formatPrice(cartItem.item.price * cartItem.quantity)}\n`;
    });

    msg += `\n💵 TOTAL HARGA: ${formatPrice(totalPrice)}\n`;
    msg += `👤 USERNAME ROBLOX: ${robloxUsername || '-'}\n`;
    msg += `💳 METODE PEMBAYARAN: ${paymentMethod}\n`;
    if (additionalNotes) {
      msg += `📌 CATATAN TAMBAHAN: ${additionalNotes}\n`;
    }
    msg += `\nMohon segera diproses ya kak Sientong. Terima kasih! 🙏✨`;
    return msg;
  };

  // Click on "Pesan" button (direct order for single item)
  const handleDirectOrder = (item: PricelistItem) => {
    if (!isItemAvailable(item)) {
      if (item.notAvailable) {
        triggerWarning(`Layanan ${item.name} saat ini sedang tidak tersedia.`);
      } else if (item.subcategory === 'gamepass-reguler') {
        triggerWarning('GamePass DDS Reguler saat ini sedang TUTUP (Jam proses: 12:00 - 19:00 WIB). Silakan pilih GamePass DDS Kilat yang buka (09:00 - 23:00 WIB)!');
      } else {
        triggerWarning(`Layanan ${item.name} sedang tutup/tidak tersedia.`);
      }
      return;
    }
    setCart([{ item, quantity: 1 }]);
    setIsCheckoutOpen(true);
  };

  // Process order, automatically copy format and redirect to instagram DM
  const handleCheckoutAndRedirect = () => {
    const orderMsg = generateOrderMessage();
    
    // Copy to clipboard
    navigator.clipboard.writeText(orderMsg).then(() => {
      setCopiedNotification(true);
      setTimeout(() => setCopiedNotification(false), 3000);
    }).catch(err => {
      console.error('Failed to copy format message: ', err);
    });

    // Directly open Instagram DM URL to @sientong.id
    setTimeout(() => {
      window.open('https://www.instagram.com/sientong.id/', '_blank');
    }, 700);
  };

  if (loadingDb) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col items-center justify-center relative p-6">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-600/5 rounded-full blur-[140px] pointer-events-none" />
        
        <div className="relative z-10 flex flex-col items-center max-w-sm w-full text-center animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-400/20 animate-bounce mb-6">
            <span className="font-black text-3xl text-white tracking-wider">S</span>
          </div>
          
          <h2 className="text-xl font-black tracking-tight text-slate-100 mb-2">
            SIENTONG STORE
          </h2>
          <p className="text-xs text-slate-400 mb-6 font-semibold uppercase tracking-wider">
            Menghubungkan ke database aman...
          </p>
          
          <div className="w-8 h-8 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  if (isAdmin && !isAdminPreview) {
    const filteredAdminItems = items.filter(item => {
      const nameMatch = (item.name || '').toLowerCase().includes(adminItemSearch.toLowerCase());
      const idMatch = (item.id || '').toLowerCase().includes(adminItemSearch.toLowerCase());
      const matchSearch = nameMatch || idMatch;
      const matchCat = adminItemCategoryFilter === 'all' || item.category === adminItemCategoryFilter;
      const matchSub = adminItemSubcategoryFilter === 'all' || item.subcategory === adminItemSubcategoryFilter;
      return matchSearch && matchCat && matchSub;
    });

    return (
      <div className="min-h-screen bg-[#030712] text-slate-100 font-sans relative pb-10 selection:bg-cyan-500 selection:text-slate-950 overflow-x-hidden">
        {/* Decorative background glows */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-[140px] pointer-events-none z-0" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-600/5 rounded-full blur-[140px] pointer-events-none z-0" />

        {/* Top Navbar */}
        <nav className="relative z-10 border-b border-slate-900 bg-slate-950/80 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-md shadow-cyan-400/10">
                <span className="font-black text-xl text-white tracking-wider">S</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-base sm:text-lg bg-gradient-to-r from-cyan-400 to-blue-300 bg-clip-text text-transparent tracking-tight">SIENTONG PANEL</span>
                  <span className="text-[9px] bg-cyan-400/10 text-cyan-400 border border-cyan-400/20 px-2 py-0.5 rounded font-black uppercase tracking-wider">DATABASE ACTIVE</span>
                </div>
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Unified Shop Manager Workspace</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsAdminPreview(true)}
                className="px-3.5 py-1.5 bg-cyan-950/50 hover:bg-cyan-900/60 border border-cyan-800/40 text-cyan-300 font-black text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Lihat tampilan pembeli"
              >
                <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                <span className="hidden sm:inline">Pratinjau Toko</span>
                <span className="sm:hidden">Pratinjau</span>
              </button>
              <button
                onClick={handleAdminLogout}
                className="px-3.5 py-1.5 bg-red-950/40 hover:bg-red-900/40 border border-red-900/30 text-red-200 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout Admin</span>
                <span className="sm:hidden">Keluar</span>
              </button>
            </div>
          </div>
        </nav>

        {/* Dashboard Frame */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 relative z-10">
          
          {/* Welcome and Tabs section */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-slate-900 mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Control Panel Dashboard</h1>
              <p className="text-xs text-slate-400 mt-1 font-semibold">Kelola barang dagangan, kategori produk, harga joki, dan info pengumuman real-time.</p>
            </div>
            
            {/* Nav tabs */}
            <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-900 self-start md:self-auto overflow-x-auto max-w-full">
              <button
                onClick={() => setAdminTab('overview')}
                className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition ${
                  adminTab === 'overview' 
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-md' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Ringkasan
              </button>
              <button
                onClick={() => setAdminTab('items')}
                className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition ${
                  adminTab === 'items' 
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-md' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                📦 Item Pricelist
              </button>
              <button
                onClick={() => setAdminTab('categories')}
                className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition ${
                  adminTab === 'categories' 
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-md' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                📁 Kategori & Layanan
              </button>
              <button
                onClick={() => setAdminTab('settings')}
                className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition ${
                  adminTab === 'settings' 
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-md' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ⚙️ Banner & Popup
              </button>
            </div>
          </div>

          {/* TAB 1: OVERVIEW */}
          {adminTab === 'overview' && (
            <div className="space-y-6 animate-fade-in">
              {/* Bento Grid Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#0b101f] border border-blue-950/60 rounded-2xl p-5 shadow-lg flex items-center space-x-4">
                  <div className="p-3.5 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-800/20">
                    <Sparkles className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Total Pricelist</p>
                    <h3 className="text-2xl font-black text-white mt-1">{items.length} <span className="text-xs text-slate-500 font-bold">Item</span></h3>
                  </div>
                </div>

                <div className="bg-[#0b101f] border border-blue-950/60 rounded-2xl p-5 shadow-lg flex items-center space-x-4">
                  <div className="p-3.5 rounded-xl bg-blue-950 text-blue-400 border border-blue-800/20">
                    <Gamepad2 className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Subkategori Game</p>
                    <h3 className="text-2xl font-black text-white mt-1">{subcategories.length} <span className="text-xs text-slate-500 font-bold">Game</span></h3>
                  </div>
                </div>

                <div className="bg-[#0b101f] border border-blue-950/60 rounded-2xl p-5 shadow-lg flex items-center space-x-4">
                  <div className="p-3.5 rounded-xl bg-purple-950 text-purple-400 border border-purple-800/20">
                    <Sliders className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Tipe Layanan</p>
                    <h3 className="text-2xl font-black text-white mt-1">{serviceTypes.length} <span className="text-xs text-slate-500 font-bold">Tipe</span></h3>
                  </div>
                </div>

                <div className="bg-[#0b101f] border border-blue-950/60 rounded-2xl p-5 shadow-lg flex items-center space-x-4">
                  <div className="p-3.5 rounded-xl bg-emerald-950 text-emerald-400 border border-emerald-800/20">
                    <Clock className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Operasional Toko</p>
                    <h3 className="text-lg font-black text-emerald-400 mt-1 uppercase tracking-wide">
                      {isStoreOpen ? 'Toko Buka' : 'Toko Tutup'}
                    </h3>
                  </div>
                </div>
              </div>

              {/* Guide card and Reset */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-gradient-to-br from-[#070b16] to-[#040710] border border-slate-900 rounded-2xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-cyan-400" />
                    <h2 className="text-base font-black text-white uppercase tracking-wider">Panduan Workspace Admin</h2>
                  </div>
                  <p className="text-slate-300 text-xs leading-relaxed font-medium">
                    Selamat datang di Panel Kontrol resmi Sientong Store. Segala perubahan yang Anda lakukan di halaman ini akan secara otomatis tersinkronisasi ke database cloud Firebase Firestore secara aman. 
                  </p>
                  <ul className="text-xs text-slate-400 space-y-2.5 list-disc list-inside font-semibold">
                    <li><strong className="text-slate-300">Pricelist Item:</strong> Tambah item baru, ubah harga, ganti status ke "Best Seller" (Popular), atau set sebagai "Sold Out" (Tidak Tersedia).</li>
                    <li><strong className="text-slate-300">Kategori & Layanan:</strong> Tambah game baru, tentukan tipe layanan utama (misal: joki, gift), pilih ikon kategori dengan nuansa branding Anda.</li>
                    <li><strong className="text-slate-300">Banner & Popup:</strong> Ubah teks pengumuman yang berjalan di atas atau aktifkan popup sambutan promo ketika pembeli mengunjungi toko.</li>
                  </ul>
                  <div className="pt-2">
                    <button
                      onClick={() => setIsAdminPreview(true)}
                      className="py-2.5 px-5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl cursor-pointer shadow-lg shadow-cyan-500/10 inline-flex items-center gap-1.5"
                    >
                      <Sparkles className="w-4 h-4 text-slate-950" />
                      <span>Masuk ke Mode Pratinjau Toko</span>
                    </button>
                  </div>
                </div>

                <div className="bg-[#070b16] border border-slate-900 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <RotateCcw className="w-5 h-5 text-red-400 animate-pulse" />
                      <h2 className="text-base font-black text-white uppercase tracking-wider">Reset Database</h2>
                    </div>
                    <p className="text-slate-400 text-xs leading-relaxed font-semibold">
                      Tombol di bawah ini akan mengembalikan seluruh database pricelist, subkategori game, dan service types ke data default Roblox Sientong Store.
                    </p>
                    <p className="text-red-400/90 text-[10px] font-extrabold uppercase tracking-wide">
                      * PERINGATAN: Semua data custom yang Anda buat akan dihapus dan diganti ke data bawaan pabrik.
                    </p>
                  </div>
                  <div className="pt-6">
                    <button
                      onClick={handleResetToDefault}
                      className="w-full py-2.5 bg-red-950/40 hover:bg-red-900/60 text-red-200 hover:text-red-100 font-extrabold text-xs uppercase tracking-wider rounded-xl cursor-pointer border border-red-900/40 transition-colors"
                    >
                      Reset Ke Data Bawaan
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRICELIST ITEMS */}
          {adminTab === 'items' && (
            <div className="space-y-6 animate-fade-in">
              {/* Toolbar */}
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-950 p-4 rounded-2xl border border-slate-900">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full md:max-w-2xl">
                  {/* Search input */}
                  <div className="relative">
                    <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Cari ID / Nama Item..."
                      value={adminItemSearch}
                      onChange={(e) => setAdminItemSearch(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-slate-900/60 border border-slate-850 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-cyan-400 placeholder-slate-600 font-semibold"
                    />
                  </div>

                  {/* Category Filter */}
                  <div>
                    <select
                      value={adminItemCategoryFilter}
                      onChange={(e) => setAdminItemCategoryFilter(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900/60 border border-slate-850 rounded-xl text-xs text-slate-300 focus:outline-none font-semibold cursor-pointer"
                    >
                      <option value="all">Semua Tipe Layanan</option>
                      {serviceTypes.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Subcategory Filter */}
                  <div>
                    <select
                      value={adminItemSubcategoryFilter}
                      onChange={(e) => setAdminItemSubcategoryFilter(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900/60 border border-slate-850 rounded-xl text-xs text-slate-300 focus:outline-none font-semibold cursor-pointer"
                    >
                      <option value="all">Semua Subkategori Game</option>
                      {subcategories.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  onClick={() => setIsAddItemModalOpen(true)}
                  className="w-full md:w-auto px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl cursor-pointer shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-1.5 shrink-0"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Tambah Item Baru</span>
                </button>
              </div>

              {/* Items Table */}
              <div className="bg-[#0b101f] border border-slate-900 rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-900 bg-slate-950/60 text-[10px] font-black uppercase tracking-wider text-slate-400">
                        <th className="py-3.5 px-4 sm:px-6">ID Item</th>
                        <th className="py-3.5 px-4 sm:px-6">Nama Layanan / Item</th>
                        <th className="py-3.5 px-4 sm:px-6 text-right">Harga</th>
                        <th className="py-3.5 px-4 sm:px-6">Tipe & Game</th>
                        <th className="py-3.5 px-4 sm:px-6 text-center">Status</th>
                        <th className="py-3.5 px-4 sm:px-6 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900/60">
                      {filteredAdminItems.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-10 text-center text-slate-500 text-xs font-semibold">
                            Tidak ada item pricelist yang cocok dengan filter atau pencarian Anda.
                          </td>
                        </tr>
                      ) : (
                        filteredAdminItems.map(item => {
                          const sType = serviceTypes.find(t => t.id === item.category);
                          const subcat = subcategories.find(s => s.id === item.subcategory);
                          return (
                            <tr key={item.id} className="hover:bg-slate-900/20 text-xs">
                              <td className="py-3.5 px-4 sm:px-6 font-mono text-cyan-400 font-bold">{item.id}</td>
                              <td className="py-3.5 px-4 sm:px-6 font-bold text-slate-100">{item.name}</td>
                              <td className="py-3.5 px-4 sm:px-6 text-right font-black text-emerald-400">
                                Rp {item.price.toLocaleString('id-ID')}
                              </td>
                              <td className="py-3.5 px-4 sm:px-6">
                                <div className="space-y-0.5">
                                  <span className="inline-block px-1.5 py-0.5 text-[9px] font-bold rounded bg-blue-950 text-blue-300 border border-blue-900/30 uppercase">
                                    {sType?.name || item.category}
                                  </span>
                                  <span className="block text-[10px] font-semibold text-slate-400">
                                    {subcat?.name || item.subcategory}
                                  </span>
                                </div>
                              </td>
                              <td className="py-3.5 px-4 sm:px-6 text-center">
                                <div className="flex flex-col gap-1 items-center">
                                  {item.popular && (
                                    <span className="px-1.5 py-0.5 text-[8px] font-black uppercase rounded bg-amber-400 text-slate-950 animate-pulse">
                                      Terlaris
                                    </span>
                                  )}
                                  {item.notAvailable ? (
                                    <span className="px-1.5 py-0.5 text-[8px] font-black uppercase rounded bg-red-950 text-red-300 border border-red-900/30">
                                      Tutup
                                    </span>
                                  ) : (
                                    <span className="px-1.5 py-0.5 text-[8px] font-bold uppercase rounded bg-emerald-950 text-emerald-300 border border-emerald-900/30">
                                      Aktif
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="py-3.5 px-4 sm:px-6 text-center">
                                <div className="flex items-center justify-center gap-2">
                                  <button
                                    onClick={() => {
                                      setEditingItem(item);
                                      setIsEditItemModalOpen(true);
                                    }}
                                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-cyan-400 hover:text-cyan-400 text-slate-400 cursor-pointer transition"
                                    title="Edit Item"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteItem(item.id)}
                                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-red-500 hover:text-red-500 text-slate-400 cursor-pointer transition"
                                    title="Hapus Item"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: KATEGORI & LAYANAN */}
          {adminTab === 'categories' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
              
              {/* GAME SUBCATEGORIES MANAGEMENT */}
              <div className="bg-[#0b101f] border border-slate-900 rounded-2xl p-6 shadow-xl space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-slate-900">
                  <div className="flex items-center gap-2">
                    <Gamepad2 className="w-5 h-5 text-cyan-400" />
                    <h2 className="text-base font-black text-white uppercase tracking-wider">Subkategori Game</h2>
                  </div>
                  <span className="text-[10px] bg-cyan-950 text-cyan-400 px-2 py-0.5 rounded font-black uppercase">
                    {subcategories.length} Game
                  </span>
                </div>

                {/* Edit Form or Add Form for Category */}
                {editingCategory ? (
                  <form onSubmit={handleSaveEditedCategory} className="p-4 bg-slate-950/40 rounded-xl border border-slate-900/60 space-y-3">
                    <div className="flex items-center justify-between pb-1 border-b border-slate-900">
                      <span className="text-xs font-black text-amber-400 uppercase tracking-wider">Ubah Kategori: {editingCategory.id}</span>
                      <button type="button" onClick={() => setEditingCategory(null)} className="text-slate-500 hover:text-slate-300 text-xs font-bold">Batal</button>
                    </div>

                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Nama Tampilan Game</label>
                      <input
                        type="text"
                        required
                        value={editingCategory.name}
                        onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Deskripsi Layanan</label>
                      <input
                        type="text"
                        required
                        value={editingCategory.desc}
                        onChange={(e) => setEditingCategory({ ...editingCategory, desc: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Badge</label>
                        <input
                          type="text"
                          value={editingCategory.badge || ''}
                          onChange={(e) => setEditingCategory({ ...editingCategory, badge: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-2 pt-5">
                        <input
                          type="checkbox"
                          id="editCatComingSoon"
                          checked={!!editingCategory.comingSoon}
                          onChange={(e) => setEditingCategory({ ...editingCategory, comingSoon: e.target.checked })}
                          className="w-4 h-4 accent-cyan-500"
                        />
                        <label htmlFor="editCatComingSoon" className="text-xs text-slate-400 cursor-pointer font-bold">Coming Soon</label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">Pilih Ikon</label>
                      <div className="grid grid-cols-5 gap-1 p-2 bg-slate-950 rounded-lg border border-slate-900 max-h-[85px] overflow-y-auto">
                        {ICON_TEMPLATES.map((item) => {
                          const IconComp = ICON_MAP[item.id] || Sparkles;
                          const isSel = (editingCategory.icon || 'flame') === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setEditingCategory({ ...editingCategory, icon: item.id })}
                              className={`p-1 rounded flex flex-col items-center justify-center text-[9px] cursor-pointer transition ${
                                isSel ? 'bg-cyan-500/15 border border-cyan-500 text-cyan-400' : 'text-slate-400 bg-transparent border border-transparent'
                              }`}
                            >
                              <IconComp className="w-3.5 h-3.5" />
                              <span className="text-[7px] mt-0.5 truncate max-w-full">{item.id}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button type="submit" className="w-full py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-slate-950 font-black text-xs uppercase tracking-wider rounded-lg shadow cursor-pointer">
                      Simpan Perubahan
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleAddNewCategory} className="p-4 bg-slate-950/40 rounded-xl border border-slate-900/60 space-y-3">
                    <span className="block text-xs font-black text-emerald-400 uppercase tracking-wider mb-1">+ Tambah Game Baru</span>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">ID Kategori (Unik)</label>
                        <input
                          type="text"
                          required
                          placeholder="misal: bedwars-new"
                          value={newCategory.id || ''}
                          onChange={(e) => setNewCategory({ ...newCategory, id: e.target.value })}
                          className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Nama Game</label>
                        <input
                          type="text"
                          required
                          placeholder="misal: Roblox Bedwars"
                          value={newCategory.name || ''}
                          onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                          className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Deskripsi</label>
                        <input
                          type="text"
                          required
                          placeholder="misal: Joki Cepat & Murah"
                          value={newCategory.desc || ''}
                          onChange={(e) => setNewCategory({ ...newCategory, desc: e.target.value })}
                          className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Badge</label>
                        <input
                          type="text"
                          placeholder="misal: Terlaris"
                          value={newCategory.badge || ''}
                          onChange={(e) => setNewCategory({ ...newCategory, badge: e.target.value })}
                          className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Tipe Utama</label>
                        <select
                          value={newCategory.category || 'joki'}
                          onChange={(e) => setNewCategory({ ...newCategory, category: e.target.value })}
                          className="w-full p-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 focus:outline-none font-semibold cursor-pointer"
                        >
                          {serviceTypes.map(t => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="flex items-center gap-2 pt-4">
                        <input
                          type="checkbox"
                          id="newCatComingSoon"
                          checked={!!newCategory.comingSoon}
                          onChange={(e) => setNewCategory({ ...newCategory, comingSoon: e.target.checked })}
                          className="w-4 h-4 accent-cyan-500 rounded bg-slate-950 cursor-pointer"
                        />
                        <label htmlFor="newCatComingSoon" className="text-xs text-slate-400 font-bold cursor-pointer uppercase">Coming Soon</label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1.5 font-bold">Pilih Ikon Kategori</label>
                      <div className="grid grid-cols-5 gap-1 p-2 bg-slate-950 rounded-lg border border-slate-900 max-h-[85px] overflow-y-auto">
                        {ICON_TEMPLATES.map((item) => {
                          const IconComp = ICON_MAP[item.id] || Sparkles;
                          const isSel = (newCategory.icon || 'flame') === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setNewCategory({ ...newCategory, icon: item.id })}
                              className={`p-1 rounded flex flex-col items-center justify-center text-[9px] cursor-pointer transition ${
                                isSel ? 'bg-emerald-400/15 border border-emerald-500 text-emerald-400 font-bold' : 'text-slate-400 bg-transparent border border-transparent'
                              }`}
                            >
                              <IconComp className="w-3.5 h-3.5" />
                              <span className="text-[7px] mt-0.5 truncate max-w-full">{item.id}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button type="submit" className="w-full py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-black text-xs uppercase tracking-wider rounded-lg shadow cursor-pointer">
                      Simpan
                    </button>
                  </form>
                )}

                {/* Subcategories List */}
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                  {subcategories.map(cat => {
                    const IconComp = ICON_MAP[cat.icon || ''] || Gamepad2;
                    return (
                      <div key={cat.id} className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-900 hover:border-slate-800 transition">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-slate-900 rounded-lg text-cyan-400">
                            <IconComp className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-black text-slate-200">{cat.name}</span>
                              <span className="text-[9px] font-bold text-slate-500 uppercase font-mono">({cat.id})</span>
                              {cat.comingSoon && (
                                <span className="text-[7px] bg-red-950 text-red-400 px-1 py-0.2 rounded font-black">SOON</span>
                              )}
                            </div>
                            <span className="block text-[10px] text-slate-400 font-semibold">{cat.desc} • <span className="uppercase text-slate-500">{cat.category}</span></span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setEditingCategory(cat)}
                            className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-850 rounded text-slate-300 transition cursor-pointer"
                            title="Edit"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(cat.id)}
                            className="p-1.5 bg-slate-900 hover:bg-red-950 border border-slate-850 text-slate-300 hover:text-red-400 transition cursor-pointer"
                            title="Hapus"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* SERVICE TYPES */}
              <div className="bg-[#0b101f] border border-slate-900 rounded-2xl p-6 shadow-xl space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-slate-900">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-purple-400" />
                    <h2 className="text-base font-black text-white uppercase tracking-wider">Tipe Layanan Toko</h2>
                  </div>
                  <span className="text-[10px] bg-purple-950 text-purple-400 px-2 py-0.5 rounded font-black uppercase">
                    {serviceTypes.length} Tipe
                  </span>
                </div>

                <form onSubmit={handleAddNewServiceType} className="p-4 bg-slate-950/40 rounded-xl border border-slate-900/60 space-y-3">
                  <span className="block text-xs font-black text-purple-400 uppercase tracking-wider mb-1">+ Tambah Tipe Layanan Baru</span>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">ID Tipe (Huruf Kecil)</label>
                      <input
                        type="text"
                        required
                        placeholder="misal: membership"
                        value={newServiceType.id || ''}
                        onChange={(e) => setNewServiceType({ ...newServiceType, id: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Nama Tampilan</label>
                      <input
                        type="text"
                        required
                        placeholder="misal: Jasa Membership"
                        value={newServiceType.name || ''}
                        onChange={(e) => setNewServiceType({ ...newServiceType, name: e.target.value })}
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                  </div>

                  <button type="submit" className="w-full py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-slate-100 font-black text-xs uppercase tracking-wider rounded-lg shadow cursor-pointer">
                    Tambah Tipe Layanan
                  </button>
                </form>

                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                  {serviceTypes.map(type => (
                    <div key={type.id} className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-900 hover:border-slate-800 transition">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                        <div>
                          <span className="text-xs font-black text-slate-200">{type.name}</span>
                          <span className="text-[10px] text-slate-500 font-mono block">ID: {type.id}</span>
                        </div>
                      </div>

                      {type.id !== 'joki' && type.id !== 'gift' ? (
                        <button
                          onClick={() => handleDeleteServiceType(type.id)}
                          className="p-1.5 bg-slate-900 hover:bg-red-950 border border-slate-850 text-slate-300 hover:text-red-400 transition cursor-pointer"
                          title="Hapus Tipe"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      ) : (
                        <span className="text-[8px] bg-slate-900 border border-slate-850 text-slate-500 font-bold px-2 py-1 rounded uppercase tracking-wider">
                          Sistem
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SETTINGS (BANNER & POPUP) */}
          {adminTab === 'settings' && (
            <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
              <form onSubmit={handleSaveAnnounceSettings} className="bg-[#0b101f] border border-slate-900 rounded-2xl p-6 shadow-xl space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-slate-900">
                  <div className="flex items-center gap-2">
                    <Megaphone className="w-5 h-5 text-cyan-400 animate-bounce" />
                    <h2 className="text-base font-black text-white uppercase tracking-wider">Pengumuman & Popup Promo</h2>
                  </div>
                  <span className="text-[9px] bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded font-black uppercase">
                    Aktif Real-time
                  </span>
                </div>

                {/* Info Text */}
                <p className="text-slate-400 text-xs font-semibold">
                  Konfigurasikan baris berjalan (Running Text) yang ada di paling atas toko Anda dan atur pesan popup dialog utama yang muncul saat pembeli masuk.
                </p>

                {/* Banner Text Area */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider">Teks Banner Berjalan (Running Announcement)</label>
                  <textarea
                    rows={2}
                    required
                    value={tempAnn}
                    onChange={(e) => setTempAnn(e.target.value)}
                    placeholder="Tulis pengumuman promo toko yang berjalan..."
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-850 rounded-xl text-xs text-slate-100 placeholder-slate-700 focus:outline-none focus:border-cyan-400 leading-relaxed font-semibold"
                  />
                </div>

                {/* Popup settings */}
                <div className="p-4 bg-slate-950/40 border border-slate-900 rounded-xl space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <span className="text-xs font-black text-slate-200 uppercase tracking-wide">Modal Popup Sambutan Pembeli</span>
                      <p className="text-[10px] text-slate-500 font-semibold">Tampilkan dialog pengumuman khusus di tengah layar ketika pembeli membuka toko.</p>
                    </div>
                    
                    {/* Toggle Switch */}
                    <label className="inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={tempPopupEnabled} 
                        onChange={(e) => setTempPopupEnabled(e.target.checked)}
                        className="sr-only peer" 
                      />
                      <div className="relative w-11 h-6 bg-slate-850 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500 peer-checked:after:bg-slate-950"></div>
                    </label>
                  </div>

                  {tempPopupEnabled && (
                    <div className="grid grid-cols-1 gap-3 pt-2 animate-fade-in">
                      <div>
                        <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Judul Dialog Popup</label>
                        <input
                          type="text"
                          required
                          value={tempPopupTitle}
                          onChange={(e) => setTempPopupTitle(e.target.value)}
                          placeholder="misal: 📢 PENGUMUMAN UTAMA"
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-cyan-400 font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">Pesan / Isi Pengumuman</label>
                        <textarea
                          rows={4}
                          required
                          value={tempPopupMsg}
                          onChange={(e) => setTempPopupMsg(e.target.value)}
                          placeholder="Sebut info pengerjaan joki, hubungi admin, dll..."
                          className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-700 focus:outline-none focus:border-cyan-400 leading-relaxed font-semibold"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Form Action */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-cyan-500/10 cursor-pointer text-center hover:brightness-110 transition"
                  >
                    Simpan & Terapkan Pengaturan Toko
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>

        {/* REUSE CONVENIENT ITEM EDIT MODALS FOR ADMIN AREA */}
        {isAddItemModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 font-sans" role="dialog" aria-modal="true">
            <div onClick={() => setIsAddItemModalOpen(false)} className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm animate-fade-in" />
            <div className="relative bg-[#0b0f1a] border border-blue-900/30 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-900">
                <PlusCircle className="w-5 h-5 text-emerald-400" />
                <h3 className="font-extrabold text-white text-sm uppercase tracking-wider">Tambah Item Pricelist Baru</h3>
              </div>

              <form onSubmit={handleAddNewItem} className="space-y-4">
                <div>
                  <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                    ID Item Unik (misal: dds-10b, kilat-test)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ID Item..."
                    value={newItem.id || ''}
                    onChange={(e) => setNewItem({ ...newItem, id: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-750 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                    Nama Item Pricelist
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: 1 Miliar Cash [Kilat]..."
                    value={newItem.name || ''}
                    onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-750 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                    Harga Item (Rupiah, misal: 15000)
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="Sebut harga..."
                    value={newItem.price === 0 ? '' : newItem.price}
                    onChange={(e) => setNewItem({ ...newItem, price: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-750 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                      Kategori Utama
                    </label>
                    <select
                      value={newItem.category || (serviceTypes[0]?.id || '')}
                      onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none cursor-pointer"
                    >
                      {serviceTypes.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                      Subkategori Game
                    </label>
                    <select
                      value={newItem.subcategory || (subcategories[0]?.id || '')}
                      onChange={(e) => setNewItem({ ...newItem, subcategory: e.target.value })}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none cursor-pointer"
                    >
                      {subcategories.map(cat => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name} ({cat.category === 'joki' ? 'Joki' : 'Gift'})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 pt-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="newPopular"
                      checked={!!newItem.popular}
                      onChange={(e) => setNewItem({ ...newItem, popular: e.target.checked })}
                      className="w-4 h-4 accent-cyan-500 rounded bg-slate-950 border-slate-800 cursor-pointer"
                    />
                    <label htmlFor="newPopular" className="text-xs text-slate-400 font-bold cursor-pointer">
                      Tandai sebagai Best Seller / Terlaris
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="newNotAvailable"
                      checked={!!newItem.notAvailable}
                      onChange={(e) => setNewItem({ ...newItem, notAvailable: e.target.checked })}
                      className="w-4 h-4 accent-red-500 rounded bg-slate-950 border-slate-800 cursor-pointer"
                    />
                    <label htmlFor="newNotAvailable" className="text-xs text-slate-400 font-bold cursor-pointer">
                      Tandai sebagai Tidak Tersedia (Sold Out / Tutup)
                    </label>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddItemModalOpen(false)}
                    className="w-1/2 py-2.5 bg-slate-950 border border-slate-850 text-xs font-bold rounded-xl text-slate-400 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 text-xs font-extrabold rounded-xl shadow-md cursor-pointer text-center"
                  >
                    Simpan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {isEditItemModalOpen && editingItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 font-sans" role="dialog" aria-modal="true">
            <div onClick={() => setIsEditItemModalOpen(false)} className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm animate-fade-in" />
            <div className="relative bg-[#0b0f1a] border border-blue-900/30 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-900">
                <Edit2 className="w-5 h-5 text-cyan-400" />
                <h3 className="font-extrabold text-white text-sm uppercase tracking-wider">Ubah Item Pricelist</h3>
              </div>

              <form onSubmit={handleSaveEditedItem} className="space-y-4">
                <div>
                  <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">ID Item (Tidak dapat diubah)</label>
                  <input
                    type="text"
                    disabled
                    value={editingItem.id}
                    className="w-full px-3.5 py-2 bg-slate-950/65 border border-slate-900 rounded-xl text-xs text-slate-500 font-mono focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">Nama Item</label>
                  <input
                    type="text"
                    required
                    value={editingItem.name}
                    onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">Harga Rupiah</label>
                  <input
                    type="number"
                    required
                    value={editingItem.price}
                    onChange={(e) => setEditingItem({ ...editingItem, price: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">Kategori Utama</label>
                    <select
                      value={editingItem.category}
                      onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none cursor-pointer"
                    >
                      {serviceTypes.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">Subkategori Game</label>
                    <select
                      value={editingItem.subcategory}
                      onChange={(e) => setEditingItem({ ...editingItem, subcategory: e.target.value })}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none cursor-pointer"
                    >
                      {subcategories.map(cat => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name} ({cat.category === 'joki' ? 'Joki' : 'Gift'})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 pt-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="editPopular"
                      checked={!!editingItem.popular}
                      onChange={(e) => setEditingItem({ ...editingItem, popular: e.target.checked })}
                      className="w-4 h-4 accent-cyan-500 rounded bg-slate-950 border-slate-800 cursor-pointer"
                    />
                    <label htmlFor="editPopular" className="text-xs text-slate-400 font-bold cursor-pointer">
                      Tandai sebagai Best Seller / Terlaris
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="editNotAvailable"
                      checked={!!editingItem.notAvailable}
                      onChange={(e) => setEditingItem({ ...editingItem, notAvailable: e.target.checked })}
                      className="w-4 h-4 accent-red-500 rounded bg-slate-950 border-slate-800 cursor-pointer"
                    />
                    <label htmlFor="editNotAvailable" className="text-xs text-slate-400 font-bold cursor-pointer">
                      Tandai sebagai Tidak Tersedia (Sold Out / Tutup)
                    </label>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsEditItemModalOpen(false)}
                    className="w-1/2 py-2.5 bg-slate-950 border border-slate-855 text-xs font-bold rounded-xl text-slate-400 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 text-xs font-extrabold rounded-xl shadow-md cursor-pointer text-center"
                  >
                    Simpan Perubahan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Floating warning banners inside workspace */}
        {warningNotification && (
          <div className="fixed bottom-6 left-6 right-6 sm:left-auto sm:right-6 sm:max-w-md z-50 animate-fade-in bg-slate-900 border border-cyan-500/30 p-4 rounded-xl shadow-2xl flex items-center gap-3">
            <Info className="w-5 h-5 text-cyan-400 shrink-0" />
            <p className="text-xs text-slate-200 font-semibold leading-relaxed">{warningNotification}</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans relative pb-20 selection:bg-cyan-500 selection:text-slate-950">
      
      {/* PREVIEW BANNER */}
      {isAdmin && isAdminPreview && (
        <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 py-2.5 px-4 relative z-[60] text-center font-bold flex flex-col sm:flex-row items-center justify-center gap-3 shadow-lg border-b border-orange-400/30">
          <div className="flex items-center gap-2 text-xs uppercase font-extrabold tracking-wide">
            <Sparkles className="w-4 h-4 animate-bounce text-slate-950" />
            <span>Mode Pratinjau Pembeli Aktif</span>
          </div>
          <span className="text-[11px] font-semibold hidden sm:inline">| Anda sedang melihat tampilan persis seperti pembeli Anda.</span>
          <button
            onClick={() => setIsAdminPreview(false)}
            className="text-[11px] bg-slate-950 hover:bg-slate-900 text-amber-400 font-black px-3.5 py-1 rounded-lg border border-slate-950 shadow transition-all cursor-pointer"
          >
            Kembali Ke Admin Panel &raquo;
          </button>
        </div>
      )}

      
      {/* ANNOUNCEMENT BANNER AT VERY TOP */}
      {announcement && (
        <div className="bg-gradient-to-r from-[#030712] via-[#0b1329] to-[#030712] border-b border-cyan-500/25 py-2 px-3 sm:px-4 relative z-50 text-center overflow-hidden shadow-md">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 text-xs">
            <div className="flex items-center gap-2 flex-wrap justify-center">
              <span className="flex items-center gap-1 text-[8px] sm:text-[9px] uppercase font-black px-1.5 py-0.5 rounded bg-cyan-400 text-slate-950 animate-pulse shrink-0">
                <Megaphone className="w-2.5 h-2.5" />
                <span>Info</span>
              </span>
              <span className="text-slate-200 font-bold tracking-wide text-center text-[10px] sm:text-xs">
                {announcement}
              </span>
            </div>
            {isPopupEnabled && popupMessage && (
              <button
                onClick={() => setShowPopup(true)}
                className="text-[10px] text-cyan-400 font-black hover:text-cyan-300 cursor-pointer uppercase tracking-wider shrink-0 bg-cyan-950/50 px-2 py-0.5 rounded border border-cyan-800/30 hover:bg-cyan-900/60 transition"
              >
                Baca Detail &raquo;
              </button>
            )}
          </div>
        </div>
      )}

      {/* PROFESSIONAL DECORATIVE LIGHT BLUE & DEEP BLUE GRADIENT GLOWS */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="absolute top-1/2 left-0 w-[400px] h-[400px] bg-blue-600/5 rounded-full blur-[140px] pointer-events-none z-0" />
      <div className="absolute bottom-0 right-1/4 w-[350px] h-[350px] bg-indigo-500/10 rounded-full blur-[130px] pointer-events-none z-0" />

      {/* TOP COMPACT BRAND NAVIGATION */}
      <nav className="relative z-10 border-b border-blue-900/40 bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-md shadow-cyan-400/10">
              <span className="font-black text-xl text-white tracking-wider">S</span>
            </div>
            <div>
              <span className="font-extrabold text-base sm:text-lg bg-gradient-to-r from-cyan-400 to-blue-300 bg-clip-text text-transparent tracking-tight">SIENTONG STORE</span>
              <p className="text-[9px] text-cyan-400 font-bold uppercase tracking-wider">Roblox Joki & Gift Gamepass</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <a 
              href="https://www.instagram.com/sientong.id/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-slate-400 hover:text-cyan-400 transition-colors text-xs font-semibold flex items-center space-x-1.5 bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-800"
            >
              <Instagram className="w-3.5 h-3.5 text-pink-500" />
              <span>@sientong.id</span>
            </a>

            {/* Shopping Cart Header Icon */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500 hover:bg-slate-900/40 transition-all cursor-pointer"
              aria-label="Keranjang Belanja"
            >
              <ShoppingCart className="w-4 h-4 text-slate-300" />
              {totalItemsCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-4 h-4 bg-cyan-400 text-slate-950 font-black text-[9px] rounded-full flex items-center justify-center px-1 animate-pulse">
                  {totalItemsCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>

      {isAdmin && (
        <div className="relative z-20 bg-gradient-to-r from-emerald-950 via-slate-900 to-blue-950 border-b border-emerald-500/30 px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-black uppercase tracking-wider text-emerald-400">Mode Admin Aktif</span>
            <span className="text-[10px] text-slate-400 font-medium hidden sm:inline">• Edit atau kelola katalog pricelist Anda secara instan</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <button
              onClick={() => {
                setTempAnn(announcement);
                setTempPopupTitle(popupTitle);
                setTempPopupMsg(popupMessage);
                setTempPopupEnabled(isPopupEnabled);
                setIsAnnounceSettingsOpen(true);
              }}
              className="px-3 py-1.5 bg-cyan-950 hover:bg-cyan-900 border border-cyan-800/40 text-cyan-300 font-black text-xs rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Megaphone className="w-3.5 h-3.5" />
              <span>Kelola Pengumuman</span>
            </button>
            <button
              onClick={() => setIsManageCategoriesOpen(true)}
              className="px-3 py-1.5 bg-blue-950 hover:bg-blue-900 border border-blue-800/40 text-blue-300 font-black text-xs rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>Kelola Kategori</span>
            </button>
            <button
              onClick={() => setIsAddItemModalOpen(true)}
              className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Tambah Item</span>
            </button>
            <button
              onClick={handleResetToDefault}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-lg flex items-center gap-1 cursor-pointer border border-slate-700 transition-colors"
              title="Reset Semua Ke Harga Default"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Default</span>
            </button>
            <button
              onClick={handleAdminLogout}
              className="px-3 py-1.5 bg-red-950/60 hover:bg-red-900/60 text-red-200 font-bold text-xs rounded-lg flex items-center gap-1 cursor-pointer border border-red-900/30 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}

      {/* ORIGINAL BRAND IDENTITY HEADER (THEME: BLUE & CYAN) */}
      <section className="relative z-10 pt-12 pb-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Header Copy Info */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-950/40 border border-cyan-800/30 text-cyan-400 text-xs font-semibold mb-5 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Sientong Store Pricelist Resmi & Aman</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white mb-5 leading-tight">
              Selamat Datang Di <br />
              <span className="bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 bg-clip-text text-transparent">
                Toko Entong
              </span>
            </h1>

            {/* Unique Benefit Highlights */}
            <div className="grid grid-cols-2 gap-3 w-full max-w-md mb-8">
              <div className="bg-slate-900/40 border border-slate-850 p-3 rounded-xl flex items-center space-x-2.5">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold text-slate-200">100% Anti-Minus</span>
              </div>
              <div className="bg-slate-900/40 border border-slate-850 p-3 rounded-xl flex items-center space-x-2.5">
                <Clock className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold text-slate-200">Proses Cepat & Rapih</span>
              </div>
            </div>

            {/* Quick Action Scroll Trigger */}
            <div className="flex flex-wrap gap-3 w-full sm:w-auto">
              <a 
                href="#categories-list"
                className="flex-1 sm:flex-none py-3 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider text-center cursor-pointer shadow-lg shadow-cyan-500/10"
              >
                Lihat Daftar Pricelist
              </a>
              <a 
                href="https://www.instagram.com/sientong.id/" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="flex-1 sm:flex-none py-3 px-6 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 font-bold text-xs uppercase tracking-wider text-center cursor-pointer"
              >
                Hubungi Admin IG
              </a>
            </div>
          </div>

          {/* RIGHT STATS PREVIEW (AESTHETIC DECORATIVE GRAPHIC - NOT SIMULATING INFRASTRUCTURE) */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="p-6 bg-slate-900/35 backdrop-blur-md border border-slate-800/60 rounded-2xl shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-blue-900/20">
                <span className="text-xs font-extrabold text-cyan-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Waktu & Operasional</span>
                </span>
                <span className="text-[10px] bg-slate-950 text-cyan-400 font-mono font-bold px-2 py-0.5 rounded border border-blue-900/30">
                  {formatWIBClock(wibTime)}
                </span>
              </div>

              {/* Status Indicator */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between bg-slate-950/60 p-2.5 rounded-xl border border-slate-900 text-xs">
                  <span className="text-slate-400 font-bold">Jam Operasional Toko:</span>
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${isStoreOpen ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
                    <span className={`font-black uppercase tracking-wider text-[11px] ${isStoreOpen ? 'text-emerald-400' : 'text-red-400'}`}>
                      {isStoreOpen ? 'BUKA (09.00 - 23.00)' : 'TUTUP (09.00 - 23.00)'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between bg-slate-950/60 p-2.5 rounded-xl border border-slate-900 text-xs">
                  <span className="text-slate-400 font-bold">GamePass DDS Reguler:</span>
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${isRegulerOpen ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
                    <span className={`font-black uppercase tracking-wider text-[11px] ${isRegulerOpen ? 'text-emerald-400' : 'text-red-400'}`}>
                      {isRegulerOpen ? 'TERSEDIA (12.00 - 19.00)' : 'TUTUP (12.00 - 19.00)'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between bg-slate-950/60 p-2.5 rounded-xl border border-slate-900 text-xs">
                  <span className="text-slate-400 font-bold">GamePass DDS Kilat:</span>
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${isKilatOpen ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
                    <span className={`font-black uppercase tracking-wider text-[11px] ${isKilatOpen ? 'text-emerald-400' : 'text-red-400'}`}>
                      {isKilatOpen ? 'BUKA (09.00 - 23.00)' : 'TUTUP (09.00 - 23.00)'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-cyan-950/20 border border-cyan-900/20 rounded-xl flex items-start gap-2">
                <Info className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Layanan GamePass DDS Reguler otomatis <span className="text-red-400 font-bold">tidak tersedia</span> di luar jam 12.00 - 19.00 WIB. Gunakan GamePass DDS Kilat (09.00 - 23.00 WIB) untuk pesanan instan selama jam operasional.
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* SEARCH AND FILTER BAR */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 mb-8 relative z-10" id="categories-list">
        <div className="bg-slate-900/30 backdrop-blur-md p-4 rounded-2xl border border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">Cari Item Pricelist</span>
          </div>
          <div className="w-full sm:max-w-md">
            <input
              type="text"
              placeholder="Ketik nama item/nominal cash (contoh: 1 Miliar, Custom, dll)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs sm:text-sm text-white placeholder-slate-650 focus:outline-none focus:border-cyan-400 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* GAME CATEGORIES GRID CONTROL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="mb-6">
          <div className="flex justify-between items-center mb-1">
            <h2 className="text-sm font-black uppercase tracking-widest text-cyan-400">
              PILIH KATEGORI LAYANAN
            </h2>
          </div>
          <p className="text-xs text-slate-500">Klik salah satu game di bawah untuk melihat rincian paket harga joki atau gamepass.</p>
        </div>

        {/* Dynamic category list styled independently */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
          {subcategories.map((cat) => {
            const isSelected = selectedSub === cat.id;
            
            // Resolve icon dynamically
            const getIcon = () => {
              if (cat.icon && ICON_MAP[cat.icon]) return ICON_MAP[cat.icon];
              if (cat.id === 'dds') return Flame;
              if (cat.id === 'cdid') return Car;
              if (cat.id === 'gamepass-reguler') return Sparkles;
              if (cat.id === 'gamepass-kilat') return Zap;
              if (cat.id === 'gamepass-cdid') return Star;
              if (cat.id === 'driving-empire') return Sliders;
              if (cat.id === 'bus-explore') return Bus;
              return cat.category === 'joki' ? Gamepad2 : Sparkles;
            };
            const Icon = getIcon();

            return (
              <div
                key={cat.id}
                onClick={() => {
                  if (!cat.comingSoon) {
                    setSelectedSub(cat.id);
                  }
                }}
                className={`relative p-4 rounded-xl border transition-all flex flex-col justify-between cursor-pointer min-h-[110px] ${
                  cat.comingSoon 
                    ? 'opacity-40 bg-slate-950/20 border-slate-900/30 cursor-not-allowed' 
                    : isSelected
                    ? 'bg-gradient-to-b from-cyan-950/40 to-blue-950/40 backdrop-blur-md border-cyan-500/80 shadow-md shadow-cyan-500/10 text-cyan-300'
                    : 'bg-slate-900/20 backdrop-blur-md border-slate-800/40 hover:border-slate-700/60 hover:bg-slate-900/30 hover:-translate-y-0.5'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="p-1.5 rounded-lg bg-slate-950/60 text-cyan-400 border border-slate-900">
                    <Icon className="w-4 h-4" />
                  </div>
                  {!cat.comingSoon && (
                    <span className="text-[8px] bg-cyan-950 text-cyan-400 font-extrabold px-1.5 py-0.5 rounded uppercase border border-cyan-900/20">
                      {cat.badge}
                    </span>
                  )}
                  {cat.comingSoon && (
                    <span className="text-[8px] bg-slate-900 text-slate-500 font-extrabold px-1.5 py-0.5 rounded uppercase">
                      Soon
                    </span>
                  )}
                </div>

                <div className="mt-4">
                  <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold block">{cat.desc}</span>
                  <span className="text-xs sm:text-sm font-extrabold text-slate-100 block truncate mt-0.5">{cat.name}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* DYNAMIC LIST OF PRICELIST ITEMS (THEME: BLUE CYAN) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 relative z-10">
        
        <div className="flex items-center justify-between border-b border-blue-900/20 pb-3.5 mb-6">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
            <h3 className="text-sm font-black text-white uppercase tracking-wider">
              {searchTerm.trim() ? (
                <span>Hasil Pencarian Global</span>
              ) : (
                <>
                  {`Daftar Harga ${subcategories.find(c => c.id === selectedSub)?.name || selectedSub}`}
                </>
              )}
            </h3>
          </div>

          <span className="text-xs text-slate-400">
            Sistem: <span className="text-cyan-400 font-bold">
              {(() => {
                const subCatObj = subcategories.find(c => c.id === selectedSub);
                const sType = serviceTypes.find(t => t.id === subCatObj?.category);
                if (sType) {
                  return sType.id === 'joki' ? 'Joki Login' : sType.id === 'gift' ? 'Gift Sistem' : `${sType.name} Sistem`;
                }
                return 'Layanan Sistem';
              })()}
            </span>
          </span>
        </div>

        {/* PRICE ITEMS CONTAINER */}
        <div>
          {searchTerm.trim() ? (
            <div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {items
                  .filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()))
                  .map((item) => {
                    const available = isItemAvailable(item);
                    return (
                      <div
                        key={item.id}
                        className={`bg-slate-900/30 backdrop-blur-md border rounded-2xl p-4 flex flex-col justify-between hover:border-cyan-500/30 hover:bg-slate-900/45 transition-all duration-300 group ${
                          item.popular ? 'border-cyan-500/40 shadow-[0_0_15px_rgba(6,182,212,0.06)]' : 'border-slate-800/40'
                        } ${!available ? 'opacity-65 border-red-950/40' : ''}`}
                      >
                        {isAdmin && (
                          <div className="flex justify-between items-center gap-2 mb-3 pb-2 border-b border-slate-900/60">
                            <span className="text-[8px] text-slate-500 font-mono">ID: {item.id}</span>
                            <div className="flex gap-1.5">
                              <button
                                onClick={(e) => { e.stopPropagation(); setEditingItem(item); setIsEditItemModalOpen(true); }}
                                className="px-2 py-0.5 bg-slate-950 hover:bg-cyan-950 hover:text-cyan-400 text-slate-400 rounded border border-slate-800 text-[9px] font-black uppercase flex items-center gap-1 cursor-pointer"
                              >
                                <Edit2 className="w-2.5 h-2.5" />
                                <span>Edit</span>
                              </button>
                              <button
                                onClick={(e) => { e.stopPropagation(); handleDeleteItem(item.id); }}
                                className="px-2 py-0.5 bg-slate-950 hover:bg-red-950 hover:text-red-400 text-slate-400 rounded border border-slate-800 text-[9px] font-black uppercase flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-2.5 h-2.5" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          </div>
                        )}
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <span className="text-[9px] text-slate-500 uppercase tracking-widest block mb-0.5">
                              {item.subcategory === 'dds' 
                                ? 'Drag Drive Simulator' 
                                : item.subcategory === 'cdid' 
                                ? 'Car Driving Indonesia' 
                                : item.subcategory === 'gamepass-reguler'
                                ? 'GamePass DDS Reguler'
                                : item.subcategory === 'gamepass-kilat'
                                ? 'GamePass DDS Kilat'
                                : 'GamePass CDID'}
                            </span>
                            <h4 className={`font-extrabold text-sm sm:text-base transition-colors ${
                              available ? 'text-slate-100 group-hover:text-cyan-400' : 'text-slate-400'
                            }`}>
                              {item.name}
                            </h4>
                          </div>

                          {item.popular && available && (
                            <span className="text-[8px] bg-cyan-950 text-cyan-400 border border-cyan-800/30 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">
                              Best Seller
                            </span>
                          )}

                          {!available && (
                            <span className="text-[8px] bg-red-950 text-red-400 border border-red-900/30 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">
                              Tidak Tersedia
                            </span>
                          )}
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-950/60 flex items-center justify-between">
                          <div>
                            <span className="text-[9px] text-slate-500 uppercase tracking-widest block mb-0.5">Harga</span>
                            {available ? (
                              <span className="text-sm sm:text-base font-black text-cyan-400">
                                {formatPrice(item.price)}
                              </span>
                            ) : (
                              <span className="text-xs font-black text-red-400 uppercase tracking-wider">
                                Tidak Tersedia
                              </span>
                            )}
                          </div>

                          <div className="flex space-x-1.5">
                            {available ? (
                              <>
                                <button
                                  onClick={() => addToCart(item)}
                                  className="p-2 bg-slate-950 text-slate-400 hover:text-cyan-400 rounded-lg hover:border-cyan-500/20 border border-slate-850 cursor-pointer"
                                  title="Tambah ke Keranjang"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDirectOrder(item)}
                                  className="px-3.5 py-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-slate-950 font-extrabold text-xs rounded-lg cursor-pointer"
                                >
                                  Pesan
                                </button>
                              </>
                            ) : (
                              <span className="text-[10px] text-red-400 font-extrabold bg-red-950/30 px-2.5 py-1.5 rounded-lg border border-red-900/20 select-none">
                                Tutup
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>

              {items.filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase())).length === 0 && (
                <div className="col-span-3 text-center py-10 bg-[#0a0f1d] rounded-xl border border-slate-900">
                  <p className="text-slate-500 text-xs">Tidak ada item yang cocok dengan pencarian "{searchTerm}".</p>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* If the user clicks on a category that is marked as coming soon, handle gracefully */}
              {subcategories.find(c => c.id === selectedSub)?.comingSoon ? (
                <div className="bg-[#0a0f1d] p-10 rounded-2xl border border-slate-900 text-center max-w-lg mx-auto">
                  <Clock className="w-8 h-8 text-cyan-400 mx-auto mb-3 animate-pulse" />
                  <h4 className="font-extrabold text-white text-sm mb-1 uppercase tracking-widest">Coming Soon!</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Pricelist joki untuk kategori game ini sedang dalam persiapan. Hubungi admin melalui instagram untuk mengajukan kustom request.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {getFilteredItems(selectedSub as any).map((item) => {
                    const available = isItemAvailable(item);
                    return (
                      <div
                        key={item.id}
                        className={`bg-slate-900/30 backdrop-blur-md border rounded-2xl p-4 flex flex-col justify-between hover:border-cyan-500/30 hover:bg-slate-900/45 transition-all duration-300 group ${
                          item.popular ? 'border-cyan-500/40 shadow-[0_0_15px_rgba(6,182,212,0.06)]' : 'border-slate-800/40'
                        } ${!available ? 'opacity-65 border-red-950/40' : ''}`}
                      >
                        {isAdmin && (
                          <div className="flex justify-between items-center gap-2 mb-3 pb-2 border-b border-slate-900/60">
                            <span className="text-[8px] text-slate-500 font-mono">ID: {item.id}</span>
                            <div className="flex gap-1.5">
                              <button
                                onClick={(e) => { e.stopPropagation(); setEditingItem(item); setIsEditItemModalOpen(true); }}
                                className="px-2 py-0.5 bg-slate-950 hover:bg-cyan-950 hover:text-cyan-400 text-slate-400 rounded border border-slate-800 text-[9px] font-black uppercase flex items-center gap-1 cursor-pointer"
                              >
                                <Edit2 className="w-2.5 h-2.5" />
                                <span>Edit</span>
                              </button>
                              <button
                                onClick={(e) => { e.stopPropagation(); handleDeleteItem(item.id); }}
                                className="px-2 py-0.5 bg-slate-950 hover:bg-red-950 hover:text-red-400 text-slate-400 rounded border border-slate-800 text-[9px] font-black uppercase flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-2.5 h-2.5" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          </div>
                        )}
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <span className="text-[9px] text-slate-500 uppercase tracking-widest block mb-0.5">Paket Layanan</span>
                            <h4 className={`font-extrabold text-sm sm:text-base transition-colors ${
                              available ? 'text-slate-100 group-hover:text-cyan-400' : 'text-slate-400'
                            }`}>
                              {item.name}
                            </h4>
                          </div>

                          {item.popular && available && (
                            <span className="text-[8px] bg-cyan-950 text-cyan-400 border border-cyan-800/30 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">
                              Best Seller
                            </span>
                          )}

                          {!available && (
                            <span className="text-[8px] bg-red-950 text-red-400 border border-red-900/30 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">
                              Tidak Tersedia
                            </span>
                          )}
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-950/60 flex items-center justify-between">
                          <div>
                            <span className="text-[9px] text-slate-500 uppercase tracking-widest block mb-0.5">Harga</span>
                            {available ? (
                              <span className="text-sm sm:text-base font-black text-cyan-400">
                                {formatPrice(item.price)}
                              </span>
                            ) : (
                              <span className="text-xs font-black text-red-400 uppercase tracking-wider">
                                Tidak Tersedia
                              </span>
                            )}
                          </div>

                          <div className="flex space-x-1.5">
                            {available ? (
                              <>
                                <button
                                  onClick={() => addToCart(item)}
                                  className="p-2 bg-slate-950 text-slate-400 hover:text-cyan-400 rounded-lg hover:border-cyan-500/20 border border-slate-850 cursor-pointer"
                                  title="Tambah ke Keranjang"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDirectOrder(item)}
                                  className="px-3.5 py-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-slate-950 font-extrabold text-xs rounded-lg cursor-pointer"
                                >
                                  Pesan
                                </button>
                              </>
                            ) : (
                              <span className="text-[10px] text-red-400 font-extrabold bg-red-950/30 px-2.5 py-1.5 rounded-lg border border-red-900/20 select-none">
                                Tutup {item.subcategory === 'gamepass-reguler' ? '(12:00 - 19:00 WIB)' : ''}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

      </section>

      {/* FOOTER INFORMATIONAL BLOCK */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 relative z-10">
        <div className="bg-slate-900/30 backdrop-blur-md p-6 rounded-2xl border border-slate-800/40 grid grid-cols-1 md:grid-cols-2 gap-6 items-center animate-fade-in shadow-xl">
          <div>
            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>Jam Operasional & Proses Sientong Store</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Sientong Store aktif memproses pesanan setiap hari sesuai dengan jadwal proses masing-masing kategori di bawah ini.
            </p>
            <div className="grid grid-cols-2 gap-4 text-xs text-slate-300">
              <div>
                <span className="font-bold text-slate-400 block uppercase text-[10px]">Jam Operasional Toko</span>
                <span>Setiap Hari (09:00 - 23:00 WIB)</span>
              </div>
              <div>
                <span className="font-bold text-slate-400 block uppercase text-[10px]">Proses Gamepass Reguler</span>
                <span>Setiap Hari (12:00 - 19:00 WIB)</span>
              </div>
              <div>
                <span className="font-bold text-slate-400 block uppercase text-[10px]">Proses Gamepass Kilat</span>
                <span>Setiap Hari (09:00 - 23:00 WIB)</span>
              </div>
              <div>
                <span className="font-bold text-slate-400 block uppercase text-[10px]">Pengiriman Joki</span>
                <span>Instan / Sesuai Antrean</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-900 space-y-2 text-xs">
            <h4 className="font-extrabold text-slate-200">ℹ️ Kebijakan Transaksi</h4>
            <div className="space-y-1.5 text-slate-400 text-[11px] leading-relaxed">
              <p>1. Transaksi resmi hanya diproses melalui DM instagram resmi kami <span className="text-cyan-400 font-bold">@sientong.id</span>.</p>
              <p>2. Pastikan memasukkan Username Roblox secara lengkap & akurat untuk menghindari salah kirim.</p>
              <p>3. Setelah mengklik Pesan, format order otomatis disalin. Kirimkan format tersebut langsung ke DM instagram kami.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER GENERAL DESIGN COLOFON */}
      <footer className="text-center text-[9px] uppercase tracking-[0.2em] py-12 mt-16 border-t border-slate-900/60 flex flex-col items-center gap-2">
        <span className="opacity-45 select-none">
          © 2026 SIENTONG STORE — AMAN, CEPAT DAN TERPERCAYA{' '}
          <span
            onClick={() => setIsAdminModalOpen(true)}
            className="cursor-pointer hover:text-cyan-400 hover:scale-125 transition-all inline-block font-extrabold px-1 text-slate-500"
            title="Admin Login"
          >
            •
          </span>{' '}
          POWERED BY SIENTONG.ID
        </span>
      </footer>

      {/* SHOPPING CART DRAWERS (SIDE SHEET) */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden font-sans" aria-modal="true" role="dialog">
          {/* Slide overlay bg */}
          <div 
            onClick={() => setIsCartOpen(false)}
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity" 
          />

          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-slate-950/80 backdrop-blur-md border-l border-slate-800/40 flex flex-col shadow-2xl h-full">
              
              {/* Header */}
              <div className="p-6 border-b border-slate-900 flex items-center justify-between bg-slate-950">
                <div className="flex items-center space-x-2">
                  <ShoppingCart className="w-5 h-5 text-cyan-400" />
                  <h2 className="text-base font-extrabold text-white">Keranjang Pemesanan</h2>
                  <span className="text-xs bg-cyan-950 text-cyan-400 border border-cyan-900/30 px-2 py-0.5 rounded-full font-bold">
                    {totalItemsCount}
                  </span>
                </div>
                <button 
                  onClick={() => setIsCartOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Items in Cart */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {cart.length === 0 ? (
                  <div className="text-center py-16 flex flex-col items-center justify-center">
                    <div className="w-16 h-16 bg-slate-900/40 border border-slate-900 text-slate-500 rounded-full flex items-center justify-center mb-4">
                      <ShoppingCart className="w-6 h-6 text-slate-650" />
                    </div>
                    <p className="text-slate-300 font-bold text-sm">Keranjang Kosong</p>
                    <p className="text-slate-500 text-xs mt-1 max-w-[220px]">Silakan klik tambah pada beberapa pricelist item di website kami.</p>
                  </div>
                ) : (
                  cart.map(({ item, quantity }) => (
                    <div 
                      key={item.id} 
                      className="p-4 bg-slate-900/30 backdrop-blur-md rounded-xl border border-slate-800/40 flex items-center justify-between space-x-3"
                    >
                      <div className="flex-1 min-w-0">
                        <span className="text-[9px] uppercase tracking-wider text-cyan-400 font-bold block mb-0.5">
                          {item.subcategory === 'dds' 
                            ? 'Drag Drive Sim' 
                            : item.subcategory === 'cdid' 
                            ? 'Car Driving Indonesia' 
                            : 'Gamepass Reguler'}
                        </span>
                        <h4 className="font-bold text-white text-xs truncate">{item.name}</h4>
                        <p className="text-xs text-cyan-400 font-extrabold mt-0.5">{formatPrice(item.price)}</p>
                      </div>

                      {/* Quantity buttons */}
                      <div className="flex items-center space-x-1.5">
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="w-6.5 h-6.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 rounded flex items-center justify-center cursor-pointer text-xs"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold text-white w-5 text-center">{quantity}</span>
                        <button
                          onClick={() => addToCart(item)}
                          className="w-6.5 h-6.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 rounded flex items-center justify-center cursor-pointer text-xs"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => removeFromCart(item.id, true)}
                          className="p-1 text-slate-500 hover:text-red-400 cursor-pointer ml-1"
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Cart Footer */}
              {cart.length > 0 && (
                <div className="p-6 border-t border-slate-900 bg-slate-950 space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400 font-medium">Subtotal Estimasi</span>
                    <span className="text-base font-black text-cyan-400">{formatPrice(totalPrice)}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={clearCart}
                      className="py-2.5 bg-slate-900 hover:text-red-400 text-xs font-semibold rounded-xl text-slate-400 border border-slate-850 cursor-pointer transition-colors"
                    >
                      Kosongkan
                    </button>
                    <button
                      onClick={() => {
                        setIsCartOpen(false);
                        setIsCheckoutOpen(true);
                      }}
                      className="py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 text-xs font-extrabold rounded-xl shadow-md cursor-pointer text-center"
                    >
                      Checkout Order
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* DETAILED CHECKOUT MODAL AND AUTOMATIC REDIRECT SETUP */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 font-sans animate-fade-in" role="dialog" aria-modal="true">
          {/* Modal overlay */}
          <div 
            onClick={() => setIsCheckoutOpen(false)}
            className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm" 
          />

          {/* Modal Content container */}
          <div className="relative bg-slate-950/80 backdrop-blur-md border border-slate-800/60 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-800/40 bg-transparent flex justify-between items-center">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-cyan-400" />
                <h3 className="font-extrabold text-white text-sm uppercase tracking-wider">Format Pemesanan Sientong Store</h3>
              </div>
              <button 
                onClick={() => setIsCheckoutOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              
              {/* Order total calculation summary */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-900">
                <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-wider block mb-2">Ringkasan Item</span>
                <div className="space-y-1.5">
                  {cart.map(({ item, quantity }) => (
                    <div key={item.id} className="flex justify-between text-xs text-slate-300">
                      <span className="truncate max-w-[280px]">{item.name} <span className="text-slate-500 font-bold">x{quantity}</span></span>
                      <span className="font-bold text-slate-100">{formatPrice(item.price * quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-slate-900 mt-3 pt-2.5 flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-400">Total Harga</span>
                  <span className="text-sm font-black text-cyan-400">{formatPrice(totalPrice)}</span>
                </div>
              </div>

              {/* Form Input fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                    Username Roblox <span className="text-cyan-400 font-bold">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Masukkan username Roblox Anda (Tanpa password/sandi)"
                    value={robloxUsername}
                    onChange={(e) => setRobloxUsername(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-slate-100 placeholder-slate-700 focus:outline-none focus:border-cyan-400 transition-colors"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Harap pastikan username Roblox benar demi kelancaran proses joki / gift.</p>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                    Metode Pembayaran (Hanya QRIS & DANA)
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {['QRIS (E-Wallet)', 'DANA'].map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`py-2 px-1 rounded-lg text-xs font-bold transition-all border cursor-pointer text-center ${
                          paymentMethod === method
                            ? 'bg-cyan-950 text-cyan-400 border-cyan-500/40'
                            : 'bg-slate-950 text-slate-400 border-slate-850 hover:bg-slate-900/40 hover:text-slate-200'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                    Catatan Tambahan (Opsional)
                  </label>
                  <textarea
                    placeholder="Contoh: pengerjaan jam malam, fast respon ya kak..."
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                    rows={2}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-cyan-400 transition-all resize-none placeholder-slate-700"
                  />
                </div>
              </div>

              {/* Message format preview for DM */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-900">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Format Pesan Yang Tersalin</span>
                  <span className="text-[9px] bg-cyan-950 text-cyan-400 px-2 py-0.5 rounded border border-cyan-800/30 uppercase font-mono font-bold">DM INSTAGRAM</span>
                </div>
                <pre className="text-[10px] sm:text-xs text-slate-300 whitespace-pre-wrap font-mono leading-relaxed bg-slate-950 max-h-[140px] overflow-y-auto pr-1">
                  {generateOrderMessage()}
                </pre>
              </div>

            </div>

            {/* Modal Bottom buttons */}
            <div className="p-5 border-t border-slate-800/40 bg-transparent flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => setIsCheckoutOpen(false)}
                className="w-full sm:w-1/3 py-3 bg-slate-950 border border-slate-850 hover:border-slate-700 text-xs font-bold rounded-xl text-slate-400 transition-all cursor-pointer"
              >
                Kembali
              </button>
              
              <button
                type="button"
                onClick={handleCheckoutAndRedirect}
                className="w-full sm:w-2/3 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-cyan-500/10 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Instagram className="w-4 h-4 text-slate-950" />
                <span>SALIN PESAN & BUKA DM INSTAGRAM</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* FLOAT SUCCESS COPY CHIPS */}
      {copiedNotification && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-cyan-500/30 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 max-w-sm animate-bounce animate-duration-1000">
          <div className="p-1 bg-cyan-500 text-slate-950 rounded-full">
            <Check className="w-3.5 h-3.5 font-bold" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-white">Berhasil Disalin!</p>
            <p className="text-[10px] text-slate-400">Silakan tempel format di DM Instagram @sientong.id</p>
          </div>
        </div>
      )}

      {/* FLOAT WARNING TIMEOUT CHIPS */}
      {warningNotification && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-red-500/30 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 max-w-sm animate-bounce animate-duration-1000">
          <div className="p-1 bg-red-500 text-white rounded-full">
            <BadgeAlert className="w-4 h-4 font-bold" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-white">Layanan Tutup</p>
            <p className="text-[10px] text-slate-400">{warningNotification}</p>
          </div>
        </div>
      )}

      {/* ADMIN PORTAL LOGIN MODAL */}
      {isAdminModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 font-sans" role="dialog" aria-modal="true">
          <div onClick={() => setIsAdminModalOpen(false)} className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm animate-fade-in" />
          <div className="relative bg-[#0b0f1a] border border-blue-900/30 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-900">
              <Lock className="w-5 h-5 text-cyan-400" />
              <h3 className="font-extrabold text-white text-sm uppercase tracking-wider">Login Admin Portal</h3>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                  Masukkan Sandi Keamanan Admin
                </label>
                <input
                  type="password"
                  required
                  placeholder="Ketik password admin..."
                  value={adminPasswordInput}
                  onChange={(e) => setAdminPasswordInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-700 focus:outline-none focus:border-cyan-400 transition-colors text-center"
                />
                {adminPasswordError && (
                  <p className="text-[10px] text-red-400 mt-1 font-bold text-center">{adminPasswordError}</p>
                )}
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsAdminModalOpen(false);
                    setAdminPasswordInput('');
                    setAdminPasswordError(null);
                  }}
                  className="w-1/2 py-2.5 bg-slate-950 border border-slate-850 hover:border-slate-700 text-xs font-bold rounded-xl text-slate-400 cursor-pointer"
                >
                  Kembali
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 text-xs font-extrabold rounded-xl shadow-md cursor-pointer text-center"
                >
                  Masuk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADMIN ADD ITEM MODAL */}
      {isAddItemModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 font-sans" role="dialog" aria-modal="true">
          <div onClick={() => setIsAddItemModalOpen(false)} className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm animate-fade-in" />
          <div className="relative bg-[#0b0f1a] border border-blue-900/30 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-900">
              <PlusCircle className="w-5 h-5 text-emerald-400" />
              <h3 className="font-extrabold text-white text-sm uppercase tracking-wider">Tambah Item Pricelist Baru</h3>
            </div>

            <form onSubmit={handleAddNewItem} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                  ID Item Unik (misal: dds-10b, kilat-test)
                </label>
                <input
                  type="text"
                  required
                  placeholder="ID Item..."
                  value={newItem.id || ''}
                  onChange={(e) => setNewItem({ ...newItem, id: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-750 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                  Nama Item Pricelist
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: 1 Miliar Cash [Kilat]..."
                  value={newItem.name || ''}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-750 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                  Harga Item (Rupiah, misal: 15000)
                </label>
                <input
                  type="number"
                  required
                  placeholder="Sebut harga..."
                  value={newItem.price === 0 ? '' : newItem.price}
                  onChange={(e) => setNewItem({ ...newItem, price: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-750 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                    Kategori Utama
                  </label>
                  <select
                    value={newItem.category || (serviceTypes[0]?.id || '')}
                    onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none"
                  >
                    {serviceTypes.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                    Subkategori Game
                  </label>
                  <select
                    value={newItem.subcategory || (subcategories[0]?.id || '')}
                    onChange={(e) => setNewItem({ ...newItem, subcategory: e.target.value })}
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none"
                  >
                    {subcategories.map(cat => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name} ({cat.category === 'joki' ? 'Joki' : 'Gift'})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 pt-1">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="newPopular"
                    checked={!!newItem.popular}
                    onChange={(e) => setNewItem({ ...newItem, popular: e.target.checked })}
                    className="w-4 h-4 accent-cyan-500 rounded bg-slate-950 border-slate-800"
                  />
                  <label htmlFor="newPopular" className="text-xs text-slate-400 font-bold cursor-pointer">
                    Tandai sebagai Best Seller / Terlaris
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="newNotAvailable"
                    checked={!!newItem.notAvailable}
                    onChange={(e) => setNewItem({ ...newItem, notAvailable: e.target.checked })}
                    className="w-4 h-4 accent-red-500 rounded bg-slate-950 border-slate-800"
                  />
                  <label htmlFor="newNotAvailable" className="text-xs text-slate-400 font-bold cursor-pointer">
                    Tandai sebagai Tidak Tersedia (Sold Out / Tutup)
                  </label>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddItemModalOpen(false)}
                  className="w-1/2 py-2.5 bg-slate-950 border border-slate-850 text-xs font-bold rounded-xl text-slate-400 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 text-xs font-extrabold rounded-xl shadow-md cursor-pointer text-center"
                >
                  Tambah Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADMIN EDIT ITEM MODAL */}
      {isEditItemModalOpen && editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 font-sans" role="dialog" aria-modal="true">
          <div onClick={() => { setIsEditItemModalOpen(false); setEditingItem(null); }} className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm animate-fade-in" />
          <div className="relative bg-[#0b0f1a] border border-blue-900/30 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-900">
              <Edit2 className="w-5 h-5 text-cyan-400" />
              <h3 className="font-extrabold text-white text-sm uppercase tracking-wider">Edit Item Pricelist</h3>
            </div>

            <form onSubmit={handleSaveEditedItem} className="space-y-4">
              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-mono mb-1">ID Item: {editingItem.id}</span>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                  Nama Item Pricelist
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ketik nama item..."
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-750 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                  Harga Item (Rupiah)
                </label>
                <input
                  type="number"
                  required
                  placeholder="Harga item..."
                  value={editingItem.price}
                  onChange={(e) => setEditingItem({ ...editingItem, price: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-750 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                    Kategori Utama
                  </label>
                  <select
                    value={editingItem.category}
                    onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none"
                  >
                    {serviceTypes.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                    Subkategori Game
                  </label>
                  <select
                    value={editingItem.subcategory}
                    onChange={(e) => setEditingItem({ ...editingItem, subcategory: e.target.value })}
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none"
                  >
                    {subcategories.map(cat => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name} ({cat.category === 'joki' ? 'Joki' : 'Gift'})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 pt-1">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="editPopular"
                    checked={!!editingItem.popular}
                    onChange={(e) => setEditingItem({ ...editingItem, popular: e.target.checked })}
                    className="w-4 h-4 accent-cyan-500 rounded bg-slate-950 border-slate-800"
                  />
                  <label htmlFor="editPopular" className="text-xs text-slate-400 font-bold cursor-pointer">
                    Tandai sebagai Best Seller / Terlaris
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="editNotAvailable"
                    checked={!!editingItem.notAvailable}
                    onChange={(e) => setEditingItem({ ...editingItem, notAvailable: e.target.checked })}
                    className="w-4 h-4 accent-red-500 rounded bg-slate-950 border-slate-800"
                  />
                  <label htmlFor="editNotAvailable" className="text-xs text-slate-400 font-bold cursor-pointer">
                    Tandai sebagai Tidak Tersedia (Sold Out / Tutup)
                  </label>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setIsEditItemModalOpen(false); setEditingItem(null); }}
                  className="w-1/2 py-2.5 bg-slate-950 border border-slate-850 text-xs font-bold rounded-xl text-slate-400 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 text-xs font-extrabold rounded-xl shadow-md cursor-pointer text-center"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* KELOLA PENGUMUMAN ADMIN MODAL */}
      {isAnnounceSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 font-sans animate-fade-in" role="dialog" aria-modal="true">
          <div onClick={() => setIsAnnounceSettingsOpen(false)} className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm" />
          <div className="relative bg-[#0b0f1a] border border-blue-900/30 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4 max-h-[95vh] overflow-y-auto">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-900">
              <Megaphone className="w-5 h-5 text-cyan-400" />
              <h3 className="font-extrabold text-white text-sm uppercase tracking-wider">Kelola Pengumuman & Popup</h3>
            </div>

            <form onSubmit={handleSaveAnnounceSettings} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                  Teks Banner Pengumuman Atas (Kosongkan jika ingin disembunyikan)
                </label>
                <textarea
                  placeholder="Ketik teks pengumuman yang muncul di paling atas..."
                  value={tempAnn}
                  onChange={(e) => setTempAnn(e.target.value)}
                  rows={2}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-cyan-400 resize-none"
                />
              </div>

              <div className="border-t border-slate-900/60 pt-3">
                <div className="flex items-center gap-2 mb-3">
                  <input
                    type="checkbox"
                    id="tempPopupEnabled"
                    checked={tempPopupEnabled}
                    onChange={(e) => setTempPopupEnabled(e.target.checked)}
                    className="w-4 h-4 accent-cyan-500 rounded bg-slate-950 border-slate-800"
                  />
                  <label htmlFor="tempPopupEnabled" className="text-xs text-slate-300 font-bold cursor-pointer">
                    Aktifkan Popup Selamat Datang / Informasi Detail
                  </label>
                </div>

                {tempPopupEnabled && (
                  <div className="space-y-3 pl-1">
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                        Judul Popup Informasi
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: PENGUMUMAN PENTING SIENTONG..."
                        value={tempPopupTitle}
                        onChange={(e) => setTempPopupTitle(e.target.value)}
                        className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                        Isi Pesan Popup Detail
                      </label>
                      <textarea
                        placeholder="Ketik detail isi informasi pengumuman..."
                        value={tempPopupMsg}
                        onChange={(e) => setTempPopupMsg(e.target.value)}
                        rows={4}
                        className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-cyan-400 resize-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-900/60">
                <button
                  type="button"
                  onClick={() => setIsAnnounceSettingsOpen(false)}
                  className="w-1/2 py-2.5 bg-slate-950 border border-slate-850 text-xs font-bold rounded-xl text-slate-400 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 text-xs font-extrabold rounded-xl shadow-md cursor-pointer text-center"
                >
                  Simpan Pengumuman
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADMIN KATEGORI MANAGEMENT MODAL */}
      {isManageCategoriesOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 font-sans animate-fade-in" role="dialog" aria-modal="true">
          <div onClick={() => { setIsManageCategoriesOpen(false); setEditingCategory(null); }} className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm" />
          <div className="relative bg-[#0b0f1a] border border-blue-900/30 w-full max-w-2xl rounded-2xl shadow-2xl p-6 space-y-4 max-h-[95vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-900">
              <div className="flex items-center gap-2">
                <Gamepad2 className="w-5 h-5 text-blue-400" />
                <h3 className="font-extrabold text-white text-sm uppercase tracking-wider">Kelola Kategori Game</h3>
              </div>
              <button
                onClick={() => {
                  setIsManageCategoriesOpen(false);
                  setEditingCategory(null);
                }}
                className="text-slate-500 hover:text-white p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
              {/* LEFT COLUMN: ADD / EDIT CATEGORY FORM */}
              <div className="space-y-4 bg-slate-900/30 p-4 rounded-xl border border-slate-900">
                <h4 className="font-black text-white uppercase tracking-wider text-xs pb-1 border-b border-slate-900">
                  {editingCategory ? 'Edit Kategori' : 'Tambah Kategori Baru'}
                </h4>
                
                {editingCategory ? (
                  <form onSubmit={handleSaveEditedCategory} className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                        ID Kategori (Unique & Locked)
                      </label>
                      <input
                        type="text"
                        disabled
                        value={editingCategory.id}
                        className="w-full px-3 py-1.5 bg-slate-950/60 border border-slate-900 rounded-lg text-slate-500 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                        Nama Kategori
                      </label>
                      <input
                        type="text"
                        required
                        value={editingCategory.name}
                        onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                        Deskripsi Singkat (misal: Joki Roblox, Gift In-Game)
                      </label>
                      <input
                        type="text"
                        required
                        value={editingCategory.desc}
                        onChange={(e) => setEditingCategory({ ...editingCategory, desc: e.target.value })}
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                        Badge (misal: Terlaris, Proses 12-19)
                      </label>
                      <input
                        type="text"
                        value={editingCategory.badge}
                        onChange={(e) => setEditingCategory({ ...editingCategory, badge: e.target.value })}
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                          Tipe Layanan
                        </label>
                        <select
                          value={editingCategory.category}
                          onChange={(e) => setEditingCategory({ ...editingCategory, category: e.target.value })}
                          className="w-full p-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 focus:outline-none"
                        >
                          {serviceTypes.map(t => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="flex items-center gap-2 pt-4">
                        <input
                          type="checkbox"
                          id="editCatComingSoon"
                          checked={!!editingCategory.comingSoon}
                          onChange={(e) => setEditingCategory({ ...editingCategory, comingSoon: e.target.checked })}
                          className="w-4 h-4 accent-cyan-500 rounded bg-slate-950"
                        />
                        <label htmlFor="editCatComingSoon" className="font-bold text-slate-400 cursor-pointer text-[10px] uppercase">
                          Coming Soon
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                        Pilih Icon Kategori (Mood & Tema)
                      </label>
                      <div className="grid grid-cols-5 gap-1.5 p-2 bg-slate-950 rounded-xl border border-slate-900 max-h-[110px] overflow-y-auto">
                        {ICON_TEMPLATES.map((item) => {
                          const IconComp = ICON_MAP[item.id] || Sparkles;
                          const isSel = (editingCategory.icon || 'flame') === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setEditingCategory({ ...editingCategory, icon: item.id })}
                              title={item.label}
                              className={`p-1.5 rounded-lg border flex flex-col items-center justify-center transition-all cursor-pointer ${
                                isSel
                                  ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400 font-bold'
                                  : 'bg-slate-900/50 border-slate-950 hover:bg-slate-900 hover:border-slate-800 text-slate-400'
                              }`}
                            >
                              <IconComp className="w-4 h-4" />
                              <span className="text-[7px] mt-1 truncate max-w-full font-semibold">{item.id}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setEditingCategory(null)}
                        className="w-1/2 py-2 bg-slate-950 border border-slate-855 rounded-xl text-slate-400 font-bold"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="w-1/2 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-slate-950 font-extrabold rounded-xl"
                      >
                        Simpan
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleAddNewCategory} className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                        ID Kategori (misal: gamepass-cdid-baru)
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ketik ID unik..."
                        value={newCategory.id || ''}
                        onChange={(e) => setNewCategory({ ...newCategory, id: e.target.value })}
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                        Nama Kategori (misal: GamePass CDID Baru)
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Nama tampilan game..."
                        value={newCategory.name || ''}
                        onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                        Deskripsi Singkat (misal: Joki Roblox, Gift In-Game)
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Deskripsi..."
                        value={newCategory.desc || ''}
                        onChange={(e) => setNewCategory({ ...newCategory, desc: e.target.value })}
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                        Badge (misal: Terlaris, Proses 12-19)
                      </label>
                      <input
                        type="text"
                        placeholder="Aman & Murah..."
                        value={newCategory.badge || ''}
                        onChange={(e) => setNewCategory({ ...newCategory, badge: e.target.value })}
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                          Tipe Layanan
                        </label>
                        <select
                          value={newCategory.category || (serviceTypes[0]?.id || 'joki')}
                          onChange={(e) => setNewCategory({ ...newCategory, category: e.target.value })}
                          className="w-full p-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 focus:outline-none"
                        >
                          {serviceTypes.map(t => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="flex items-center gap-2 pt-4">
                        <input
                          type="checkbox"
                          id="newCatComingSoon"
                          checked={!!newCategory.comingSoon}
                          onChange={(e) => setNewCategory({ ...newCategory, comingSoon: e.target.checked })}
                          className="w-4 h-4 accent-cyan-500 rounded bg-slate-950"
                        />
                        <label htmlFor="newCatComingSoon" className="font-bold text-slate-400 cursor-pointer text-[10px] uppercase">
                          Coming Soon
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
                        Pilih Icon Kategori (Mood & Tema)
                      </label>
                      <div className="grid grid-cols-5 gap-1.5 p-2 bg-slate-950 rounded-xl border border-slate-900 max-h-[110px] overflow-y-auto">
                        {ICON_TEMPLATES.map((item) => {
                          const IconComp = ICON_MAP[item.id] || Sparkles;
                          const isSel = (newCategory.icon || 'flame') === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setNewCategory({ ...newCategory, icon: item.id })}
                              title={item.label}
                              className={`p-1.5 rounded-lg border flex flex-col items-center justify-center transition-all cursor-pointer ${
                                isSel
                                  ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400 font-bold'
                                  : 'bg-slate-900/50 border-slate-950 hover:bg-slate-900 hover:border-slate-800 text-slate-400'
                              }`}
                            >
                              <IconComp className="w-4 h-4" />
                              <span className="text-[7px] mt-1 truncate max-w-full font-semibold">{item.id}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-black rounded-xl cursor-pointer"
                    >
                      Tambah Kategori
                    </button>
                  </form>
                )}
              </div>

              {/* RIGHT COLUMN: LIST OF CATEGORIES OR SERVICE TYPES */}
              <div className="space-y-4 flex flex-col h-full min-h-[350px]">
                {/* TAB SWITCHER */}
                <div className="flex border-b border-slate-900 pb-1 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdminCatTab('categories')}
                    className={`flex-1 py-1.5 px-3 rounded-lg font-bold text-[11px] uppercase tracking-wider transition ${
                      adminCatTab === 'categories' 
                        ? 'bg-blue-950 text-blue-400 border border-blue-900/40' 
                        : 'text-slate-400 hover:text-white bg-slate-950/20'
                    }`}
                  >
                    Daftar Kategori
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminCatTab('servicetypes')}
                    className={`flex-1 py-1.5 px-3 rounded-lg font-bold text-[11px] uppercase tracking-wider transition ${
                      adminCatTab === 'servicetypes' 
                        ? 'bg-blue-950 text-blue-400 border border-blue-900/40' 
                        : 'text-slate-400 hover:text-white bg-slate-950/20'
                    }`}
                  >
                    Tipe Layanan ({serviceTypes.length})
                  </button>
                </div>

                {adminCatTab === 'categories' ? (
                  <div className="space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-black text-white uppercase tracking-wider text-[10px] pb-1.5 text-slate-400">
                        Daftar Kategori Terdaftar
                      </h4>
                      <div className="space-y-2.5 max-h-[330px] overflow-y-auto pr-1">
                        {subcategories.map(cat => {
                          const IconComponent = ICON_MAP[cat.icon || 'flame'] || Sparkles;
                          return (
                            <div 
                              key={cat.id} 
                              className="p-3 bg-slate-950/60 rounded-xl border border-slate-900 flex justify-between items-center"
                            >
                              <div className="min-w-0 flex-1 pr-2">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <div className="p-1 rounded bg-slate-900 border border-slate-800 text-cyan-400 shrink-0">
                                    <IconComponent className="w-3 h-3" />
                                  </div>
                                  <span className="font-bold text-slate-100 text-xs truncate">{cat.name}</span>
                                  <span className={`text-[8px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider ${
                                    cat.category === 'joki' 
                                      ? 'bg-indigo-950/80 text-indigo-400 border border-indigo-900/30' 
                                      : cat.category === 'gift' 
                                      ? 'bg-pink-950/80 text-pink-400 border border-pink-900/30' 
                                      : 'bg-cyan-950/80 text-cyan-400 border border-cyan-900/30'
                                  }`}>
                                    {serviceTypes.find(t => t.id === cat.category)?.name || cat.category}
                                  </span>
                                  {cat.comingSoon && (
                                    <span className="text-[8px] px-1 py-0.2 rounded font-black bg-slate-900 text-slate-500 uppercase">
                                      Soon
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-slate-500 mt-0.5 truncate">
                                  ID: <span className="font-mono text-cyan-400">{cat.id}</span> • {cat.desc}
                                </p>
                              </div>

                            <div className="flex gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => setEditingCategory(cat)}
                                className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded border border-slate-800 text-[10px] font-bold"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCategory(cat.id)}
                                className="px-2 py-1 bg-slate-950 hover:bg-red-950 hover:text-red-400 text-slate-500 rounded border border-slate-900 text-[10px] font-bold"
                              >
                                Hapus
                              </button>
                            </div>
                          </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 flex-1 flex flex-col justify-between">
                    {/* ADD NEW SERVICE TYPE FORM */}
                    <form onSubmit={handleAddNewServiceType} className="p-3 bg-slate-950/40 rounded-xl border border-slate-900 space-y-2.5">
                      <h5 className="font-black text-white uppercase tracking-wider text-[10px] text-slate-300">
                        Tambah Tipe Layanan Baru
                      </h5>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[8px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                            ID Tipe (misal: topup)
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="topup, akun, dll"
                            value={newServiceType.id || ''}
                            onChange={(e) => setNewServiceType({ ...newServiceType, id: e.target.value })}
                            className="w-full px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none animate-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[8px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                            Nama Tipe (misal: Top Up)
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Top Up, Jasa Akun"
                            value={newServiceType.name || ''}
                            onChange={(e) => setNewServiceType({ ...newServiceType, name: e.target.value })}
                            className="w-full px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none animate-none"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="w-full py-1.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-slate-950 font-black rounded-lg text-[10px] uppercase tracking-wider"
                      >
                        Tambah Tipe Layanan
                      </button>
                    </form>

                    {/* SERVICE TYPES LIST */}
                    <div>
                      <h4 className="font-black text-white uppercase tracking-wider text-[10px] pb-1 text-slate-400">
                        Daftar Tipe Layanan Saat Ini
                      </h4>
                      <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                        {serviceTypes.map(t => (
                          <div 
                            key={t.id} 
                            className="p-2.5 bg-slate-950/60 rounded-xl border border-slate-900 flex justify-between items-center text-xs"
                          >
                            <div className="min-w-0 flex-1">
                              <span className="font-bold text-slate-100">{t.name}</span>
                              <p className="text-[9px] text-slate-500">
                                ID: <span className="font-mono text-cyan-400">{t.id}</span>
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteServiceType(t.id)}
                              disabled={t.id === 'joki' || t.id === 'gift'}
                              className={`px-2 py-1 rounded text-[9px] font-bold ${
                                t.id === 'joki' || t.id === 'gift'
                                  ? 'bg-slate-950 text-slate-700 cursor-not-allowed border border-slate-950'
                                  : 'bg-slate-950 hover:bg-red-950 hover:text-red-400 text-slate-500 border border-slate-900'
                              }`}
                            >
                              Hapus
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-900/60 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setIsManageCategoriesOpen(false);
                  setEditingCategory(null);
                }}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-850 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl cursor-pointer"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOMER READABLE POPUP DETAIL MODAL */}
      {showPopup && isPopupEnabled && popupMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 font-sans animate-fade-in" role="dialog" aria-modal="true">
          <div 
            onClick={() => {
              setShowPopup(false);
              sessionStorage.setItem('sientong_popup_closed', 'true');
            }} 
            className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm" 
          />
          <div className="relative bg-[#0c1224] border border-blue-900/30 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-900">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-cyan-400 animate-bounce" />
                <h3 className="font-extrabold text-white text-sm uppercase tracking-wider">{popupTitle}</h3>
              </div>
              <button
                onClick={() => {
                  setShowPopup(false);
                  sessionStorage.setItem('sientong_popup_closed', 'true');
                }}
                className="text-slate-500 hover:text-white p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap max-h-[300px] overflow-y-auto pr-1">
              {popupMessage}
            </div>

            <div className="pt-2 border-t border-slate-900 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowPopup(false);
                  sessionStorage.setItem('sientong_popup_closed', 'true');
                }}
                className="px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg"
              >
                Saya Mengerti
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
