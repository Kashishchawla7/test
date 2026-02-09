import React, {useState, useEffect, useRef} from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableOpacity,
  Modal,
  Platform,
  Alert,
  Animated,
  Linking,
} from 'react-native';
import {api} from './src/api';

// ENTERPRISE-GRADE COLOR SYSTEM - Darker, Richer, More Confident
const COLORS = {
  bg1: '#0a0e1a', // Main background
  bg2: '#111827', // Solid dark surface (reduced transparency)
  bg3: '#1f2937', // Elevated surface
  // Status colors - Very bright and vibrant
  success: '#10b981', // Very bright emerald green
  warn: '#fbbf24', // Very bright amber/yellow
  danger: '#f87171', // Very bright red
  // Reduced transparency - solid surfaces
  glass: '#111827', // Solid dark instead of transparent
  glassLight: '#1f2937', // Solid elevated surface
  muted: 'rgba(255,255,255,0.7)', // Slightly brighter for better contrast
  white: '#ffffff',
  border: 'rgba(99,102,241,0.3)', // Stronger borders
  borderLight: 'rgba(99,102,241,0.4)',
  accent: 'rgba(96,165,250,0.35)', // Very bright BlueKaktus brand blue
  accentGlow: 'rgba(96,165,250,0.6)',
  blue: '#60a5fa', // Very bright BlueKaktus brand blue
  blueDark: '#1e40af',
  purple: '#a855f7',
  primary: '#3b82f6', // Bright BlueKaktus brand blue
  primaryLight: '#60a5fa',
  primaryDark: '#2563eb',
  secondary: '#8b5cf6',
  gradientStart: '#2563eb',
  gradientEnd: '#8b5cf6',
};

type Client = {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  adoptionRate: number;
  usageFrequency: string;
  openIssues: number;
  pendingCRs: number;
  paymentStatus: string;
  healthScore: number;
  createdAt: string;
};

type AdoptionCustomer = {
  id: string;
  customerName: string;
  planned: number;
  soldModules: number;
  liveModules: number;
  activelyUsed: 'Y' | 'N';
  soldPct?: number;
  livePct?: number;
  adoptionScore?: number;
  adoptionColor?: 'green' | 'yellow' | 'red';
};

type UsageCustomer = {
  id: string;
  customerName: string;
  totalUsers: number;
  activeUsers: number;
  inactiveUsers?: number;
  activeUsersPct?: number;
  transactionsPct: number;
  loginFrequency: 'Daily' | 'Weekly' | 'Monthly' | 'Rare';
  loginWeight?: number;
  usageScore?: number;
  usageStatus?: 'High' | 'Medium' | 'Low';
  usageColor?: 'green' | 'yellow' | 'red';
};

type IssueCustomer = {
  id: string;
  customerName: string;
  openTickets: number;
  closedTickets: number;
  totalIssues?: number;
  repeatIssues: number;
  repeatIssuePct?: number;
  issueScore?: number;
  issueColor?: 'green' | 'yellow' | 'red';
};

type CRCustomer = {
  id: string;
  customerName: string;
  openCRs: number;
  closedCRs: number;
  totalCRs?: number;
  repeatCRs: number;
  repeatCRPct?: number;
  crScore?: number;
  crColor?: 'green' | 'yellow' | 'red';
};

type PaymentCustomer = {
  id: string;
  customerName: string;
  invoiceNo: string;
  invoiceDate: string;
  invoiceType: string;
  invoiceAmount: string;
  invoiceAmountINR: string;
  dueDate: string;
  daysOverdue?: number;
  paymentStatus: 'Received' | 'Pending' | 'Overdue';
  paymentColor?: 'green' | 'yellow' | 'red';
  overallScore: number; // Fixed at 100
};

type DashboardCustomer = {
  id: string;
  customerName: string;
  vertical: string;
  liveSince: string;
  csOwner: string;
  adoptionStatus: number;
  issuesStatus: number;
  usageStatus: number;
  crStatus: number;
  paymentStatus: number;
  finalScore?: number;
  csAction?: string;
  actionColor?: 'green' | 'yellow' | 'red';
};

type Ticket = {
  id: string;
  ticketNo: string;
  reportDate: string;
  ticketType: string;
  module: string;
  ticketPriority: string;
  callDesc: string;
  clientName: string;
  ticketStatus: string;
  entryBy: string;
  currOwner: string;
  targetDate: string;
  clientTargetDate: string;
  entryDate: string;
};

// Professional icon components with vibrant colors
const navItems = [
  {name: 'Overall Dashboard', key: 'dashboard', icon: '◉', color: '#6366f1'},
  {name: 'Adoption Tracker', key: 'adoption', icon: '▲', color: '#10b981'},
  {name: 'Usage Tracker', key: 'usage', icon: '▰', color: '#3b82f6'},
  {name: 'Issues Tracker', key: 'issues', icon: '◆', color: '#f59e0b'},
  {name: 'CR Tracker', key: 'cr', icon: '◼', color: '#a855f7'},
  {name: 'Payment Tracker', key: 'payment', icon: '◈', color: '#14b8a6'},
];

type HomeProps = {
  username?: string;
  onLogout?: () => void;
};

const Home: React.FC<HomeProps> = ({username = 'admin', onLogout}) => {
  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showAddClient, setShowAddClient] = useState(false);
  const [showEditClient, setShowEditClient] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [adoptionCustomers, setAdoptionCustomers] = useState<AdoptionCustomer[]>([]);
  const [usageCustomers, setUsageCustomers] = useState<UsageCustomer[]>([]);
  const [issueCustomers, setIssueCustomers] = useState<IssueCustomer[]>([]);
  const [crCustomers, setCrCustomers] = useState<CRCustomer[]>([]);
  const [paymentCustomers, setPaymentCustomers] = useState<PaymentCustomer[]>([]);
  const [dashboardCustomers, setDashboardCustomers] = useState<DashboardCustomer[]>([]);
  const [selectedPaymentCustomer, setSelectedPaymentCustomer] = useState<string | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedUsageCustomer, setSelectedUsageCustomer] = useState<string | null>(null);
  const [showUsageModal, setShowUsageModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);
  const [deleteItemType, setDeleteItemType] = useState<'adoption' | 'usage' | 'issue' | 'cr' | 'payment' | 'dashboard' | null>(null);
  const [showTicketsModal, setShowTicketsModal] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  // Search filters for each tracker
  const [adoptionSearch, setAdoptionSearch] = useState('');
  const [usageSearch, setUsageSearch] = useState('');
  const [issueSearch, setIssueSearch] = useState('');
  const [crSearch, setCrSearch] = useState('');
  const [dashboardSearch, setDashboardSearch] = useState('');
  const [paymentSearch, setPaymentSearch] = useState('');
  
  // Debounced search values for better performance
  const [debouncedAdoptionSearch, setDebouncedAdoptionSearch] = useState('');
  const [debouncedUsageSearch, setDebouncedUsageSearch] = useState('');
  const [debouncedIssueSearch, setDebouncedIssueSearch] = useState('');
  const [debouncedCrSearch, setDebouncedCrSearch] = useState('');
  const [debouncedDashboardSearch, setDebouncedDashboardSearch] = useState('');
  const [debouncedPaymentSearch, setDebouncedPaymentSearch] = useState('');
  
  // Debounce search inputs (300ms delay)
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedAdoptionSearch(adoptionSearch), 300);
    return () => clearTimeout(timer);
  }, [adoptionSearch]);
  
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedUsageSearch(usageSearch), 300);
    return () => clearTimeout(timer);
  }, [usageSearch]);
  
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedIssueSearch(issueSearch), 300);
    return () => clearTimeout(timer);
  }, [issueSearch]);
  
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedCrSearch(crSearch), 300);
    return () => clearTimeout(timer);
  }, [crSearch]);
  
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedDashboardSearch(dashboardSearch), 300);
    return () => clearTimeout(timer);
  }, [dashboardSearch]);
  
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedPaymentSearch(paymentSearch), 300);
    return () => clearTimeout(timer);
  }, [paymentSearch]);
  
  // Universal search function that searches all fields (text and numeric)
  const universalSearch = <T extends Record<string, any>>(
    items: T[],
    searchTerm: string
  ): T[] => {
    if (!searchTerm || searchTerm.trim() === '') {
      return items;
    }
    
    const term = searchTerm.toLowerCase().trim();
    
    return items.filter(item => {
      // Search through all object properties
      return Object.values(item).some(value => {
        if (value === null || value === undefined) {
          return false;
        }
        // Convert to string and search (handles numbers, strings, etc.)
        const stringValue = String(value).toLowerCase();
        return stringValue.includes(term);
      });
    });
  };
  const [formData, setFormData] = useState({
    companyName: '',
    contactPerson: '',
    email: '',
    adoptionRate: 50,
    usageFrequency: 'weekly',
    openIssues: 0,
    pendingCRs: 0,
    paymentStatus: 'current',
  });
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const prevAdoptionDataRef = useRef<string>('');
  const adoptionDataLoadingRef = useRef<boolean>(false);

  useEffect(() => {
    loadClients();
    loadAdoptionData();
    loadUsageData();
    loadIssueData();
    loadCRData();
    loadPaymentData();
    loadDashboardData();
    // Entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (adoptionCustomers.length > 0) {
      const dataKey = adoptionCustomers.map(c => `${c.id}-${c.planned}-${c.soldModules}-${c.liveModules}-${c.activelyUsed}`).join('|');
      if (dataKey !== prevAdoptionDataRef.current) {
        prevAdoptionDataRef.current = dataKey;
        calculateAdoptionScores();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adoptionCustomers, calculateAdoptionScores]);

  useEffect(() => {
    if (usageCustomers.length > 0) {
      calculateUsageScores();
    }
  }, [usageCustomers]); // calculateUsageScores is stable

  useEffect(() => {
    if (crCustomers && crCustomers.length > 0) {
      const needsCalculation = crCustomers.some(c => c.totalCRs === undefined || c.crScore === undefined);
      if (needsCalculation) {
        calculateCRScores(crCustomers);
      }
    }
  }, [crCustomers]); // calculateCRScores is stable

  useEffect(() => {
    if (paymentCustomers && paymentCustomers.length > 0) {
      const needsCalculation = paymentCustomers.some(c => c.daysOverdue === undefined || c.paymentColor === undefined);
      if (needsCalculation) {
        calculatePaymentScores(paymentCustomers);
      }
    }
  }, [paymentCustomers]); // calculatePaymentScores is stable

  useEffect(() => {
    // If dashboard is empty after initial load, force reload
    if (dashboardCustomers.length === 0) {
      const timer = setTimeout(() => {
        loadDashboardData();
      }, 100);
      return () => clearTimeout(timer);
    }
    
    if (dashboardCustomers && dashboardCustomers.length > 0) {
      const needsCalculation = dashboardCustomers.some(c => c.finalScore === undefined || c.csAction === undefined);
      if (needsCalculation) {
        calculateDashboardScores(dashboardCustomers);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dashboardCustomers, calculateDashboardScores, loadDashboardData]);

  useEffect(() => {
    if (issueCustomers && issueCustomers.length > 0) {
      const needsCalculation = issueCustomers.some(c => c.totalIssues === undefined || c.issueScore === undefined);
      if (needsCalculation) {
        calculateIssueScores(issueCustomers);
      }
    }
  }, [issueCustomers]); // calculateIssueScores is stable

  const loadClients = async () => {
    try {
      const data = await api.getClients();
      setClients(data);
    } catch (error) {
      console.error('Error loading clients', error);
      setClients([]);
    } finally {
      setLoading(false);
    }
  };

  const loadAdoptionData = async () => {
    // Prevent multiple simultaneous loads
    if (adoptionDataLoadingRef.current) {
      return;
    }
    adoptionDataLoadingRef.current = true;
    
    try {
      const data = await api.getAdoptionCustomers();
      if (data && Array.isArray(data) && data.length > 0) {
        // Deduplicate by customerName to prevent repeated entries
        const uniqueData = data.reduce((acc: AdoptionCustomer[], current: AdoptionCustomer) => {
          const exists = acc.find(item => 
            item.customerName.toLowerCase().trim() === current.customerName.toLowerCase().trim() ||
            item.id === current.id
          );
          if (!exists) {
            acc.push(current);
          }
          return acc;
        }, []);
        setAdoptionCustomers(uniqueData);
      } else {
        // Initialize with default data only if backend is truly empty
        const jsonData = [
          {
            customer_name: "DP Global",
            planned: 5,
            sold_modules: 5,
            live_modules: 5,
            actively_used: "Y"
          },
          {
            customer_name: "Shell Apparels",
            planned: 4,
            sold_modules: 3,
            live_modules: 4,
            actively_used: "N"
          },
          {
            customer_name: "Wonderblues",
            planned: 4,
            sold_modules: 3,
            live_modules: 4,
            actively_used: "N"
          },
          {
            customer_name: "Fortunex",
            planned: 5,
            sold_modules: 5,
            live_modules: 5,
            actively_used: "Y"
          },
          {
            customer_name: "Sahu Global Private Limited (US)",
            planned: 5,
            sold_modules: 5,
            live_modules: 5,
            actively_used: "Y"
          },
          {
            customer_name: "Sahu Global Private Limited (EU)",
            planned: 5,
            sold_modules: 5,
            live_modules: 5,
            actively_used: "Y"
          }
        ];

        const defaultData: AdoptionCustomer[] = jsonData.map((item, index) => ({
          id: (index + 1).toString(),
          customerName: item.customer_name,
          planned: item.planned,
          soldModules: item.sold_modules,
          liveModules: item.live_modules,
          activelyUsed: item.actively_used as 'Y' | 'N',
        }));

        // Check if each default customer already exists before creating
        const existingData = await api.getAdoptionCustomers();
        const existingNames = existingData && Array.isArray(existingData) 
          ? existingData.map((c: AdoptionCustomer) => c.customerName.toLowerCase().trim())
          : [];

        // Only create customers that don't already exist
        for (const item of defaultData) {
          const exists = existingNames.includes(item.customerName.toLowerCase().trim());
          if (!exists) {
            await api.createAdoptionCustomer(item);
          }
        }
        
        // Reload data after creating defaults
        const updatedData = await api.getAdoptionCustomers();
        if (updatedData && Array.isArray(updatedData)) {
          // Deduplicate again by both name and ID
          const uniqueData = updatedData.reduce((acc: AdoptionCustomer[], current: AdoptionCustomer) => {
            const exists = acc.find(item => 
              item.customerName.toLowerCase().trim() === current.customerName.toLowerCase().trim() ||
              item.id === current.id
            );
            if (!exists) {
              acc.push(current);
            }
            return acc;
          }, []);
          setAdoptionCustomers(uniqueData);
        } else {
          setAdoptionCustomers(defaultData);
        }
      }
    } catch (error) {
      console.error('Error loading adoption data', error);
      // When API fails (e.g. backend down), show 6 customers to match other screens
      const defaultData: AdoptionCustomer[] = [
        { id: '1', customerName: 'DP Global', planned: 5, soldModules: 5, liveModules: 5, activelyUsed: 'Y' },
        { id: '2', customerName: 'Shell Apparels', planned: 4, soldModules: 3, liveModules: 4, activelyUsed: 'N' },
        { id: '3', customerName: 'Wonderblues', planned: 4, soldModules: 3, liveModules: 4, activelyUsed: 'N' },
        { id: '4', customerName: 'Fortunex', planned: 5, soldModules: 5, liveModules: 5, activelyUsed: 'Y' },
        { id: '5', customerName: 'Sahu Global Private Limited (US)', planned: 5, soldModules: 5, liveModules: 5, activelyUsed: 'Y' },
        { id: '6', customerName: 'Sahu Global Private Limited (EU)', planned: 5, soldModules: 5, liveModules: 5, activelyUsed: 'Y' },
      ];
      setAdoptionCustomers(defaultData);
    } finally {
      adoptionDataLoadingRef.current = false;
    }
  };

  const saveAdoptionData = async (_data: AdoptionCustomer[]) => {
    // Data is now saved via API calls when creating/updating individual items
    // This function is kept for backward compatibility but no longer uses localStorage
  };

  const calculateAdoptionScores = () => {
    const updated = adoptionCustomers.map(customer => {
      const planned = customer.planned || 0;
      const sold = customer.soldModules || 0;
      const live = customer.liveModules || 0;
      const active = customer.activelyUsed;

      let soldPct = 0;
      let livePct = 0;

      if (planned > 0) {
        soldPct = (sold / planned) * 100;
        livePct = (live / planned) * 100;
      }

      let adoptionScore = 0;
      if (active === 'Y') {
        adoptionScore = 100;
      } else {
        adoptionScore = soldPct;
      }

      let adoptionColor: 'green' | 'yellow' | 'red' = 'red';
      if (adoptionScore >= 80) {
        adoptionColor = 'green';
      } else if (adoptionScore >= 50) {
        adoptionColor = 'yellow';
      }

      return {
        ...customer,
        soldPct: parseFloat(soldPct.toFixed(1)),
        livePct: parseFloat(livePct.toFixed(1)),
        adoptionScore: parseFloat(adoptionScore.toFixed(0)),
        adoptionColor,
      };
    });

    setAdoptionCustomers(updated);
    saveAdoptionData(updated);
  };

  const updateAdoptionCustomer = (id: string, field: keyof AdoptionCustomer, value: any) => {
    const updated = adoptionCustomers.map(customer =>
      customer.id === id ? {...customer, [field]: value} : customer
    );
    setAdoptionCustomers(updated);
    // Don't save here, let useEffect handle calculation and saving
  };

  const addAdoptionCustomer = async () => {
    const newCustomer: AdoptionCustomer = {
      id: Date.now().toString(),
      customerName: '',
      planned: 0,
      soldModules: 0,
      liveModules: 0,
      activelyUsed: 'N',
    };
    // Add to backend first
    try {
      const created = await api.createAdoptionCustomer(newCustomer);
      if (created && created.id) {
        // Use the ID from backend
        newCustomer.id = created.id;
      }
    } catch (error) {
      console.error('Error creating adoption customer', error);
    }
    // Check for duplicates before adding
    const exists = adoptionCustomers.find(c => 
      c.customerName.toLowerCase().trim() === newCustomer.customerName.toLowerCase().trim() ||
      c.id === newCustomer.id
    );
    if (!exists) {
      const updated = [...adoptionCustomers, newCustomer];
      setAdoptionCustomers(updated);
      saveAdoptionData(updated);
    }
  };

  const deleteAdoptionCustomer = (id: string) => {
    setDeleteItemId(id);
    setDeleteItemType('adoption');
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteItemId || !deleteItemType) return;

    switch (deleteItemType) {
      case 'adoption':
        // Delete from backend first
        try {
          await api.deleteAdoptionCustomer(deleteItemId);
        } catch (error) {
          console.error('Error deleting adoption customer', error);
        }
        const updatedAdoption = adoptionCustomers.filter(c => c.id !== deleteItemId);
        setAdoptionCustomers(updatedAdoption);
        saveAdoptionData(updatedAdoption);
        break;
      case 'usage':
        const updatedUsage = usageCustomers.filter(c => c.id !== deleteItemId);
        setUsageCustomers(updatedUsage);
        saveUsageData(updatedUsage);
        break;
      case 'issue':
        const updatedIssue = issueCustomers.filter(c => c.id !== deleteItemId);
        setIssueCustomers(updatedIssue);
        saveIssueData(updatedIssue);
        break;
      case 'cr':
        const updatedCR = crCustomers.filter(c => c.id !== deleteItemId);
        setCrCustomers(updatedCR);
        saveCRData(updatedCR);
        break;
      case 'payment':
        const updatedPayment = paymentCustomers.filter(c => c.id !== deleteItemId);
        setPaymentCustomers(updatedPayment);
        savePaymentData(updatedPayment);
        break;
      case 'dashboard':
        const updatedDashboard = dashboardCustomers.filter(c => c.id !== deleteItemId);
        setDashboardCustomers(updatedDashboard);
        saveDashboardData(updatedDashboard);
        break;
    }

    setShowDeleteModal(false);
    setDeleteItemId(null);
    setDeleteItemType(null);
  };

  const getAdoptionStats = () => {
    const total = adoptionCustomers.length;
    let green = 0;
    let yellow = 0;
    let red = 0;

    adoptionCustomers.forEach(customer => {
      if (customer.adoptionColor === 'green') green++;
      else if (customer.adoptionColor === 'yellow') yellow++;
      else red++;
    });

    return {total, green, yellow, red};
  };

  const loadUsageData = async () => {
    try {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        const dataVersion = localStorage.getItem('bk-usage-data-version');
        const currentVersion = '1.0';
        
        if (dataVersion !== currentVersion) {
          localStorage.removeItem('bk-usage-data');
          localStorage.setItem('bk-usage-data-version', currentVersion);
        } else {
          const stored = localStorage.getItem('bk-usage-data');
          if (stored) {
            setUsageCustomers(JSON.parse(stored));
            return;
          }
        }
        
        // Initialize with default data
        const defaultData: UsageCustomer[] = [
          {
            id: '1',
            customerName: 'DP Global',
            totalUsers: 30,
            activeUsers: 23,
            transactionsPct: 100,
            loginFrequency: 'Daily',
          },
          {
            id: '2',
            customerName: 'Shell Apparels',
            totalUsers: 70,
            activeUsers: 69,
            transactionsPct: 100,
            loginFrequency: 'Daily',
          },
          {
            id: '3',
            customerName: 'Wonderblues',
            totalUsers: 60,
            activeUsers: 37,
            transactionsPct: 100,
            loginFrequency: 'Daily',
          },
          {
            id: '4',
            customerName: 'Fortunex',
            totalUsers: 20,
            activeUsers: 19,
            transactionsPct: 100,
            loginFrequency: 'Daily',
          },
          {
            id: '5',
            customerName: 'Sahu Global Private Limited (US)',
            totalUsers: 165,
            activeUsers: 165,
            transactionsPct: 100,
            loginFrequency: 'Daily',
          },
          {
            id: '6',
            customerName: 'Sahu Global Private Limited (EU)',
            totalUsers: 165,
            activeUsers: 165,
            transactionsPct: 100,
            loginFrequency: 'Daily',
          },
        ];

        setUsageCustomers(defaultData);
        saveUsageData(defaultData);
      }
    } catch {
      console.log('Error loading usage data');
    }
  };

  const saveUsageData = async (data: UsageCustomer[]) => {
    try {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        localStorage.setItem('bk-usage-data', JSON.stringify(data));
      }
    } catch (error) {
      console.error('Error saving usage data:', error);
    }
  };

  const calculateUsageScores = () => {
    const updated = usageCustomers.map(customer => {
      const total = customer.totalUsers || 0;
      const active = customer.activeUsers || 0;
      const transactions = customer.transactionsPct || 0;
      
      const inactive = Math.max(total - active, 0);
      const activePct = total > 0 ? (active / total) * 100 : 0;
      
      // Login frequency weights
      const loginWeights: {[key: string]: number} = {
        'Daily': 100,
        'Weekly': 70,
        'Monthly': 40,
        'Rare': 10,
      };
      
      const loginWeight = loginWeights[customer.loginFrequency] || 0;
      
      // Calculate usage score: (ActivePct * 0.5) + (Transactions * 0.3) + (LoginWeight * 0.2)
      let usageScore = (activePct * 0.5) + (transactions * 0.3) + (loginWeight * 0.2);
      usageScore = Math.min(100, usageScore);
      
      let usageStatus: 'High' | 'Medium' | 'Low' = 'Low';
      let usageColor: 'green' | 'yellow' | 'red' = 'red';
      
      if (usageScore >= 70) {
        usageStatus = 'High';
        usageColor = 'green';
      } else if (usageScore >= 40) {
        usageStatus = 'Medium';
        usageColor = 'yellow';
      } else {
        usageStatus = 'Low';
        usageColor = 'red';
      }

      return {
        ...customer,
        inactiveUsers: inactive,
        activeUsersPct: parseFloat(activePct.toFixed(1)),
        loginWeight,
        usageScore: parseFloat(usageScore.toFixed(1)),
        usageStatus,
        usageColor,
      };
    });

    setUsageCustomers(updated);
    saveUsageData(updated);
  };

  const updateUsageCustomer = (id: string, field: keyof UsageCustomer, value: any) => {
    const updated = usageCustomers.map(customer =>
      customer.id === id ? {...customer, [field]: value} : customer
    );
    setUsageCustomers(updated);
  };

  const addUsageCustomer = () => {
    const newCustomer: UsageCustomer = {
      id: Date.now().toString(),
      customerName: '',
      totalUsers: 0,
      activeUsers: 0,
      transactionsPct: 0,
      loginFrequency: 'Daily',
    };
    const updated = [...usageCustomers, newCustomer];
    setUsageCustomers(updated);
    saveUsageData(updated);
  };

  const deleteUsageCustomer = (id: string) => {
    setDeleteItemId(id);
    setDeleteItemType('usage');
    setShowDeleteModal(true);
  };

  const getUsageStats = () => {
    const total = usageCustomers.length;
    let green = 0;
    let yellow = 0;
    let red = 0;

    usageCustomers.forEach(customer => {
      if (customer.usageColor === 'green') green++;
      else if (customer.usageColor === 'yellow') yellow++;
      else red++;
    });

    return {total, green, yellow, red};
  };

  const getIssueStats = () => {
    const total = issueCustomers.length;
    let green = 0;
    let yellow = 0;
    let red = 0;

    issueCustomers.forEach(customer => {
      if (customer.issueColor === 'green') green++;
      else if (customer.issueColor === 'yellow') yellow++;
      else red++;
    });

    return {total, green, yellow, red};
  };

  const getCRStats = () => {
    const total = crCustomers.length;
    let green = 0;
    let yellow = 0;
    let red = 0;

    crCustomers.forEach(customer => {
      if (customer.crColor === 'green') green++;
      else if (customer.crColor === 'yellow') yellow++;
      else red++;
    });

    return {total, green, yellow, red};
  };

  const getPaymentStats = () => {
    const total = paymentCustomers.length;
    let green = 0;
    let yellow = 0;
    let red = 0;

    paymentCustomers.forEach(customer => {
      if (customer.paymentColor === 'green') green++;
      else if (customer.paymentColor === 'yellow') yellow++;
      else red++;
    });

    return {total, green, yellow, red};
  };

  const getDashboardStats = () => {
    const total = dashboardCustomers.length;
    let green = 0;
    let yellow = 0;
    let red = 0;

    dashboardCustomers.forEach(customer => {
      if (customer.actionColor === 'green') green++;
      else if (customer.actionColor === 'yellow') yellow++;
      else red++;
    });

    return {total, green, yellow, red};
  };

  const loadIssueData = async () => {
    try {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        const dataVersion = localStorage.getItem('bk-issue-data-version');
        const currentVersion = '2.0';
        
        let dataToLoad: IssueCustomer[] = [];
        
        if (dataVersion !== currentVersion) {
          localStorage.removeItem('bk-issue-data');
          localStorage.setItem('bk-issue-data-version', currentVersion);
        } else {
          const stored = localStorage.getItem('bk-issue-data');
          if (stored) {
            try {
              dataToLoad = JSON.parse(stored);
              if (dataToLoad && dataToLoad.length > 0) {
                setIssueCustomers(dataToLoad);
                // Calculate scores immediately with the loaded data
                calculateIssueScores(dataToLoad);
                return;
              }
            } catch (e) {
              console.error('Error parsing stored issue data', e);
            }
          }
        }
        
        // Initialize with default data
        const defaultData: IssueCustomer[] = [
          {
            id: '1',
            customerName: 'DP Global',
            openTickets: 0,
            closedTickets: 6,
            repeatIssues: 0,
          },
          {
            id: '2',
            customerName: 'Shell Apparels',
            openTickets: 1,
            closedTickets: 4,
            repeatIssues: 0,
          },
          {
            id: '3',
            customerName: 'Wonderblues',
            openTickets: 8,
            closedTickets: 4,
            repeatIssues: 0,
          },
          {
            id: '4',
            customerName: 'Fortunex',
            openTickets: 1,
            closedTickets: 5,
            repeatIssues: 0,
          },
          {
            id: '5',
            customerName: 'Sahu Global Private Limited (US)',
            openTickets: 4,
            closedTickets: 2,
            repeatIssues: 0,
          },
          {
            id: '6',
            customerName: 'Sahu Global Private Limited (EU)',
            openTickets: 14,
            closedTickets: 11,
            repeatIssues: 0,
          },
        ];

        setIssueCustomers(defaultData);
        saveIssueData(defaultData);
        // Calculate scores immediately with the default data
        calculateIssueScores(defaultData);
      }
    } catch (error) {
      console.log('Error loading issue data', error);
    }
  };

  const saveIssueData = async (data: IssueCustomer[]) => {
    try {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        localStorage.setItem('bk-issue-data', JSON.stringify(data));
      }
    } catch (error) {
      console.error('Error saving issue data:', error);
    }
  };

  const calculateIssueScores = (customers?: IssueCustomer[]) => {
    const dataToCalculate = customers || issueCustomers;
    if (!dataToCalculate || dataToCalculate.length === 0) {
      return;
    }
    const updated = dataToCalculate.map(customer => {
      const open = customer.openTickets || 0;
      const closed = customer.closedTickets || 0;
      const repeat = customer.repeatIssues || 0;

      // Total Issues = Open Tickets + Closed Tickets
      const total = open + closed;

      // Repeat Issue % = (Repeat Issues / Total Issues) * 100
      const repeatPct = total > 0 ? (repeat / total) * 100 : 0;

      // Issue Score = MAX(0, 100 - (Total Issues * 2.67))
      let score = 100 - (total * 2.67);
      score = Math.max(0, Math.min(100, score));

      let issueColor: 'green' | 'yellow' | 'red' = 'red';
      if (score >= 80) {
        issueColor = 'green';
      } else if (score >= 50) {
        issueColor = 'yellow';
      }

      return {
        ...customer,
        totalIssues: total,
        repeatIssuePct: parseFloat(repeatPct.toFixed(2)),
        issueScore: parseFloat(score.toFixed(2)),
        issueColor,
      };
    });

    // Always update when customers are passed directly (initial load)
    // Otherwise only update if there are changes
    if (customers) {
      setIssueCustomers(updated);
      saveIssueData(updated);
    } else {
      const hasChanges = updated.some((customer, index) => {
        const original = issueCustomers[index];
        return !original || 
          customer.totalIssues !== original.totalIssues ||
          customer.repeatIssuePct !== original.repeatIssuePct ||
          customer.issueScore !== original.issueScore ||
          customer.issueColor !== original.issueColor;
      });
      
      if (hasChanges) {
        setIssueCustomers(updated);
        saveIssueData(updated);
      }
    }
  };

  const updateIssueCustomer = (id: string, field: keyof IssueCustomer, value: any) => {
    const updated = issueCustomers.map(customer =>
      customer.id === id ? {...customer, [field]: value} : customer
    );
    setIssueCustomers(updated);
    saveIssueData(updated);
    // Recalculate scores after update
    setTimeout(() => calculateIssueScores(updated), 10);
  };

  const addIssueCustomer = () => {
    const newCustomer: IssueCustomer = {
      id: Date.now().toString(),
      customerName: '',
      openTickets: 0,
      closedTickets: 0,
      repeatIssues: 0,
    };
    const updated = [...issueCustomers, newCustomer];
    setIssueCustomers(updated);
    saveIssueData(updated);
  };

  const deleteIssueCustomer = (id: string) => {
    setDeleteItemId(id);
    setDeleteItemType('issue');
    setShowDeleteModal(true);
  };

  // CR Tracker Functions
  const loadCRData = async () => {
    try {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        const dataVersion = localStorage.getItem('bk-cr-data-version');
        const currentVersion = '1.0';
        
        let dataToLoad: CRCustomer[] = [];
        
        if (dataVersion !== currentVersion) {
          localStorage.removeItem('bk-cr-data');
          localStorage.setItem('bk-cr-data-version', currentVersion);
        } else {
          const stored = localStorage.getItem('bk-cr-data');
          if (stored) {
            try {
              dataToLoad = JSON.parse(stored);
              if (dataToLoad && dataToLoad.length > 0) {
                setCrCustomers(dataToLoad);
                calculateCRScores(dataToLoad);
                return;
              }
            } catch (e) {
              console.error('Error parsing stored CR data', e);
            }
          }
        }
        
        // Initialize with default data (same structure as Issues Tracker)
        const defaultData: CRCustomer[] = [
          {
            id: '1',
            customerName: 'DP Global',
            openCRs: 0,
            closedCRs: 6,
            repeatCRs: 0,
          },
          {
            id: '2',
            customerName: 'Shell Apparels',
            openCRs: 1,
            closedCRs: 4,
            repeatCRs: 0,
          },
          {
            id: '3',
            customerName: 'Wonderblues',
            openCRs: 8,
            closedCRs: 4,
            repeatCRs: 0,
          },
          {
            id: '4',
            customerName: 'Fortunex',
            openCRs: 1,
            closedCRs: 5,
            repeatCRs: 0,
          },
          {
            id: '5',
            customerName: 'Sahu Global Private Limited (US)',
            openCRs: 4,
            closedCRs: 2,
            repeatCRs: 0,
          },
          {
            id: '6',
            customerName: 'Sahu Global Private Limited (EU)',
            openCRs: 14,
            closedCRs: 11,
            repeatCRs: 0,
          },
        ];
        
        setCrCustomers(defaultData);
        saveCRData(defaultData);
        // Calculate scores immediately with the default data
        calculateCRScores(defaultData);
      }
    } catch (error) {
      console.log('Error loading CR data', error);
    }
  };

  const saveCRData = async (data: CRCustomer[]) => {
    try {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        localStorage.setItem('bk-cr-data', JSON.stringify(data));
      }
    } catch (error) {
      console.log('Error saving CR data', error);
    }
  };

  const calculateCRScores = (customers?: CRCustomer[]) => {
    const dataToCalculate = customers || crCustomers;
    if (!dataToCalculate || dataToCalculate.length === 0) {
      return;
    }
    const updated = dataToCalculate.map(customer => {
      const open = customer.openCRs || 0;
      const closed = customer.closedCRs || 0;
      const repeat = customer.repeatCRs || 0;

      // Total CRs = Open CRs + Closed CRs
      const total = open + closed;

      // Repeat CR % = (Repeat CRs / Total CRs) * 100
      const repeatPct = total > 0 ? (repeat / total) * 100 : 0;

      // CR Score = MAX(0, 100 - (Total CRs * 2.67))
      let score = 100 - (total * 2.67);
      score = Math.max(0, Math.min(100, score));

      let crColor: 'green' | 'yellow' | 'red' = 'red';
      if (score >= 80) {
        crColor = 'green';
      } else if (score >= 50) {
        crColor = 'yellow';
      }

      return {
        ...customer,
        totalCRs: total,
        repeatCRPct: parseFloat(repeatPct.toFixed(2)),
        crScore: parseFloat(score.toFixed(2)),
        crColor,
      };
    });

    if (customers) {
      setCrCustomers(updated);
      saveCRData(updated);
    } else {
      const hasChanges = updated.some((customer, index) => {
        const original = crCustomers[index];
        return !original || 
          customer.totalCRs !== original.totalCRs ||
          customer.repeatCRPct !== original.repeatCRPct ||
          customer.crScore !== original.crScore ||
          customer.crColor !== original.crColor;
      });
      
      if (hasChanges) {
        setCrCustomers(updated);
        saveCRData(updated);
      }
    }
  };

  const updateCRCustomer = (id: string, field: keyof CRCustomer, value: any) => {
    const updated = crCustomers.map(customer =>
      customer.id === id ? {...customer, [field]: value} : customer
    );
    setCrCustomers(updated);
    saveCRData(updated);
    setTimeout(() => calculateCRScores(updated), 10);
  };

  const addCRCustomer = () => {
    const newCustomer: CRCustomer = {
      id: Date.now().toString(),
      customerName: '',
      openCRs: 0,
      closedCRs: 0,
      repeatCRs: 0,
    };
    const updated = [...crCustomers, newCustomer];
    setCrCustomers(updated);
    saveCRData(updated);
  };

  const deleteCRCustomer = (id: string) => {
    setDeleteItemId(id);
    setDeleteItemType('cr');
    setShowDeleteModal(true);
  };

  // Payment Tracker Functions
  const loadPaymentData = async () => {
    try {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        const dataVersion = localStorage.getItem('bk-payment-data-version');
        const currentVersion = '1.0';
        
        let dataToLoad: PaymentCustomer[] = [];
        
        if (dataVersion !== currentVersion) {
          localStorage.removeItem('bk-payment-data');
          localStorage.setItem('bk-payment-data-version', currentVersion);
        } else {
          const stored = localStorage.getItem('bk-payment-data');
          if (stored) {
            try {
              dataToLoad = JSON.parse(stored);
              if (dataToLoad && dataToLoad.length > 0) {
                setPaymentCustomers(dataToLoad);
                calculatePaymentScores(dataToLoad);
                return;
              }
            } catch (e) {
              console.error('Error parsing stored payment data', e);
            }
          }
        }
        
        // Initialize with default data
        const defaultData: PaymentCustomer[] = [
          {
            id: '1',
            customerName: 'DP Global',
            invoiceNo: '026-0402',
            invoiceDate: '2025-11-01',
            invoiceType: 'Bluekaktus License Fees',
            invoiceAmount: '$8,400.00',
            invoiceAmountINR: '739200',
            dueDate: '2025-12-01',
            paymentStatus: 'Received',
            overallScore: 100,
          },
          {
            id: '2',
            customerName: 'Shell Apparels',
            invoiceNo: '',
            invoiceDate: '',
            invoiceType: '',
            invoiceAmount: '',
            invoiceAmountINR: '',
            dueDate: '',
            paymentStatus: 'Pending',
            overallScore: 100,
          },
          {
            id: '3',
            customerName: 'Wonderblues',
            invoiceNo: '',
            invoiceDate: '',
            invoiceType: '',
            invoiceAmount: '',
            invoiceAmountINR: '477900',
            dueDate: '',
            paymentStatus: 'Pending',
            overallScore: 100,
          },
          {
            id: '4',
            customerName: 'Fortunex',
            invoiceNo: '',
            invoiceDate: '',
            invoiceType: '',
            invoiceAmount: '',
            invoiceAmountINR: '',
            dueDate: '',
            paymentStatus: 'Pending',
            overallScore: 100,
          },
          {
            id: '5',
            customerName: 'Sahu Global Private Limited (US)',
            invoiceNo: '',
            invoiceDate: '',
            invoiceType: '',
            invoiceAmount: '',
            invoiceAmountINR: '',
            dueDate: '',
            paymentStatus: 'Pending',
            overallScore: 100,
          },
          {
            id: '6',
            customerName: 'Sahu Global Private Limited (EU)',
            invoiceNo: '',
            invoiceDate: '',
            invoiceType: '',
            invoiceAmount: '',
            invoiceAmountINR: '',
            dueDate: '',
            paymentStatus: 'Pending',
            overallScore: 100,
          },
        ];
        
        setPaymentCustomers(defaultData);
        savePaymentData(defaultData);
        calculatePaymentScores(defaultData);
      }
    } catch (error) {
      console.log('Error loading payment data', error);
    }
  };

  const savePaymentData = async (data: PaymentCustomer[]) => {
    try {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        localStorage.setItem('bk-payment-data', JSON.stringify(data));
      }
    } catch (error) {
      console.log('Error saving payment data', error);
    }
  };

  const calculatePaymentScores = (customers?: PaymentCustomer[]) => {
    const dataToCalculate = customers || paymentCustomers;
    if (!dataToCalculate || dataToCalculate.length === 0) {
      return;
    }
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const updated = dataToCalculate.map(customer => {
      let daysOverdue = 0;
      
      // Days Overdue calculation
      if (customer.paymentStatus === 'Received') {
        daysOverdue = 0;
      } else if (customer.dueDate) {
        const dueDate = new Date(customer.dueDate);
        dueDate.setHours(0, 0, 0, 0);
        if (today > dueDate) {
          daysOverdue = Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
        }
      }
      
      // Payment Color calculation
      let paymentColor: 'green' | 'yellow' | 'red' = 'yellow';
      if (customer.paymentStatus === 'Received') {
        paymentColor = 'green';
      } else if (customer.paymentStatus === 'Overdue' || daysOverdue > 0) {
        paymentColor = 'red';
      } else {
        paymentColor = 'yellow';
      }
      
      return {
        ...customer,
        daysOverdue,
        paymentColor,
        overallScore: 100, // Fixed at 100
      };
    });
    
    if (customers) {
      setPaymentCustomers(updated);
      savePaymentData(updated);
    } else {
      const hasChanges = updated.some((customer, index) => {
        const original = paymentCustomers[index];
        return !original || 
          customer.daysOverdue !== original.daysOverdue ||
          customer.paymentColor !== original.paymentColor;
      });
      
      if (hasChanges) {
        setPaymentCustomers(updated);
        savePaymentData(updated);
      }
    }
  };

  const updatePaymentCustomer = (id: string, field: keyof PaymentCustomer, value: any) => {
    const updated = paymentCustomers.map(customer =>
      customer.id === id ? {...customer, [field]: value} : customer
    );
    setPaymentCustomers(updated);
    savePaymentData(updated);
    setTimeout(() => calculatePaymentScores(updated), 10);
  };

  const addPaymentCustomer = () => {
    const newCustomer: PaymentCustomer = {
      id: Date.now().toString(),
      customerName: '',
      invoiceNo: '',
      invoiceDate: '',
      invoiceType: '',
      invoiceAmount: '',
      invoiceAmountINR: '',
      dueDate: '',
      paymentStatus: 'Pending',
      overallScore: 100,
    };
    const updated = [...paymentCustomers, newCustomer];
    setPaymentCustomers(updated);
    savePaymentData(updated);
  };

  const deletePaymentCustomer = (id: string) => {
    setDeleteItemId(id);
    setDeleteItemType('payment');
    setShowDeleteModal(true);
  };

  // Dashboard Functions
  const loadDashboardData = async () => {
    console.log('loadDashboardData called');
    try {
      const data = await api.getDashboardCustomers();
      if (data && Array.isArray(data) && data.length > 0) {
        setDashboardCustomers(data);
        calculateDashboardScores(data);
      } else {
        // Show default data when API returns empty (backend down or no data yet)
        const defaultData: DashboardCustomer[] = [
          { id: '1', customerName: 'DP Global', vertical: 'BK Mfg', liveSince: 'Dec-22', csOwner: 'Sarthak', adoptionStatus: 100, issuesStatus: 100, usageStatus: 86, crStatus: 76, paymentStatus: 100 },
          { id: '2', customerName: 'Shell Apparels', vertical: 'BK Mfg', liveSince: 'Aug-23', csOwner: 'Sarthak', adoptionStatus: 80, issuesStatus: 86, usageStatus: 99, crStatus: 100, paymentStatus: 100 },
          { id: '3', customerName: 'Wonderblues', vertical: 'BK Mfg', liveSince: 'Sep-24', csOwner: 'Sarthak', adoptionStatus: 80, issuesStatus: 53, usageStatus: 77, crStatus: 27, paymentStatus: 100 },
          { id: '4', customerName: 'Fortunex', vertical: 'BK Mfg', liveSince: 'Dec-25', csOwner: 'Sarthak', adoptionStatus: 100, issuesStatus: 88, usageStatus: 97, crStatus: 43, paymentStatus: 100 },
          { id: '5', customerName: 'Sahu Global Private Limited (US)', vertical: 'BK Mfg', liveSince: 'Jan-22', csOwner: 'Vaibhav', adoptionStatus: 100, issuesStatus: 53, usageStatus: 100, crStatus: 86, paymentStatus: 100 },
          { id: '6', customerName: 'Sahu Global Private Limited (EU)', vertical: 'BK Mfg', liveSince: 'Feb-22', csOwner: 'Vaibhav', adoptionStatus: 100, issuesStatus: 61, usageStatus: 100, crStatus: 81, paymentStatus: 100 },
        ];
        setDashboardCustomers(defaultData);
        calculateDashboardScores(defaultData);
        // Optionally save to backend if it is available (don't block UI)
        try {
          for (const item of defaultData) {
            await api.createDashboardCustomer(item);
          }
        } catch (_) {
          // Backend may be down; we already set data above
        }
      }
    } catch (error) {
      console.error('Error loading dashboard data', error);
      // When API fails (e.g. backend down), show demo data so the page is usable
      const defaultData: DashboardCustomer[] = [
        { id: '1', customerName: 'DP Global', vertical: 'BK Mfg', liveSince: 'Dec-22', csOwner: 'Sarthak', adoptionStatus: 100, issuesStatus: 100, usageStatus: 86, crStatus: 76, paymentStatus: 100 },
        { id: '2', customerName: 'Shell Apparels', vertical: 'BK Mfg', liveSince: 'Aug-23', csOwner: 'Sarthak', adoptionStatus: 80, issuesStatus: 86, usageStatus: 99, crStatus: 100, paymentStatus: 100 },
        { id: '3', customerName: 'Wonderblues', vertical: 'BK Mfg', liveSince: 'Sep-24', csOwner: 'Sarthak', adoptionStatus: 80, issuesStatus: 53, usageStatus: 77, crStatus: 27, paymentStatus: 100 },
        { id: '4', customerName: 'Fortunex', vertical: 'BK Mfg', liveSince: 'Dec-25', csOwner: 'Sarthak', adoptionStatus: 100, issuesStatus: 88, usageStatus: 97, crStatus: 43, paymentStatus: 100 },
      ];
      setDashboardCustomers(defaultData);
      calculateDashboardScores(defaultData);
    }
  };

  const saveDashboardData = async (_data: DashboardCustomer[]) => {
    // Data is now saved via API calls when creating/updating individual items
    // This function is kept for backward compatibility but no longer uses localStorage
  };

  const calculateDashboardScores = (customers?: DashboardCustomer[]) => {
    const dataToCalculate = customers || dashboardCustomers;
    if (!dataToCalculate || dataToCalculate.length === 0) {
      return;
    }
    
    const updated = dataToCalculate.map(customer => {
      const adoption = customer.adoptionStatus || 0;
      const issues = customer.issuesStatus || 0;
      const usage = customer.usageStatus || 0;
      const cr = customer.crStatus || 0;
      const payment = customer.paymentStatus || 0;

      // Final Score = (Adoption × 0.25) + (Issues × 0.20) + (Usage × 0.20) + (CR × 0.15) + (Payment × 0.20)
      const finalScore = Math.round(
        (adoption * 0.25) +
        (issues * 0.20) +
        (usage * 0.20) +
        (cr * 0.15) +
        (payment * 0.20)
      );

      // CS Action Required
      let csAction = '';
      let actionColor: 'green' | 'yellow' | 'red' = 'red';
      
      if (finalScore >= 85) {
        csAction = 'Monthly Meet';
        actionColor = 'green';
      } else if (finalScore >= 70) {
        csAction = 'Weekly Meet';
        actionColor = 'yellow';
      } else {
        csAction = 'Daily Follow-up';
        actionColor = 'red';
      }

      return {
        ...customer,
        finalScore,
        csAction,
        actionColor,
      };
    });
    
    if (customers) {
      setDashboardCustomers(updated);
      saveDashboardData(updated);
    } else {
      const hasChanges = updated.some((customer, index) => {
        const original = dashboardCustomers[index];
        return !original || 
          customer.finalScore !== original.finalScore ||
          customer.csAction !== original.csAction ||
          customer.actionColor !== original.actionColor;
      });
      
      if (hasChanges) {
        setDashboardCustomers(updated);
        saveDashboardData(updated);
      }
    }
  };

  const updateDashboardCustomer = (id: string, field: keyof DashboardCustomer, value: any) => {
    const updated = dashboardCustomers.map(customer =>
      customer.id === id ? {...customer, [field]: value} : customer
    );
    setDashboardCustomers(updated);
    saveDashboardData(updated);
    setTimeout(() => calculateDashboardScores(updated), 10);
  };

  const addDashboardCustomer = () => {
    const newCustomer: DashboardCustomer = {
      id: Date.now().toString(),
      customerName: '',
      vertical: '',
      liveSince: '',
      csOwner: '',
      adoptionStatus: 0,
      issuesStatus: 0,
      usageStatus: 0,
      crStatus: 0,
      paymentStatus: 0,
    };
    const updated = [...dashboardCustomers, newCustomer];
    setDashboardCustomers(updated);
    saveDashboardData(updated);
  };

  const deleteDashboardCustomer = (id: string) => {
    setDeleteItemId(id);
    setDeleteItemType('dashboard');
    setShowDeleteModal(true);
  };

  const saveClients = async (updatedClients: Client[]) => {
    try {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        localStorage.setItem('bk-clients', JSON.stringify(updatedClients));
      }
      setClients(updatedClients);
    } catch (error) {
      console.error('Error saving clients:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      companyName: '',
      contactPerson: '',
      email: '',
      adoptionRate: 50,
      usageFrequency: 'weekly',
      openIssues: 0,
      pendingCRs: 0,
      paymentStatus: 'current',
    });
  };

  const calculateHealthScore = (client: typeof formData) => {
    let score = 0;
    if (client.adoptionRate >= 80) score += 25;
    else if (client.adoptionRate >= 50) score += 15;
    else if (client.adoptionRate >= 25) score += 5;

    if (client.usageFrequency === 'daily') score += 25;
    else if (client.usageFrequency === 'weekly') score += 15;
    else if (client.usageFrequency === 'monthly') score += 5;

    if (client.openIssues === 0) score += 25;
    else if (client.openIssues <= 2) score += 15;
    else if (client.openIssues <= 5) score += 5;

    if (client.paymentStatus === 'current') score += 25;
    else if (client.paymentStatus === 'pending') score += 10;

    return score;
  };

  const handleAddClient = () => {
    if (!formData.companyName || !formData.contactPerson || !formData.email) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const newClient: Client = {
      id: Date.now().toString(),
      ...formData,
      createdAt: new Date().toISOString(),
      healthScore: calculateHealthScore(formData),
    };
    saveClients([...clients, newClient]);
    setShowAddClient(false);
    resetForm();
  };

  const handleEditClient = () => {
    if (!formData.companyName || !formData.contactPerson || !formData.email) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (!editingClient) return;

    const updatedClients = clients.map(c =>
      c.id === editingClient.id
        ? {...c, ...formData, healthScore: calculateHealthScore(formData)}
        : c,
    );
    saveClients(updatedClients);
    setShowEditClient(false);
    setEditingClient(null);
    resetForm();
  };

  const openEditModal = (client: Client) => {
    setEditingClient(client);
    setFormData({
      companyName: client.companyName,
      contactPerson: client.contactPerson,
      email: client.email,
      adoptionRate: client.adoptionRate,
      usageFrequency: client.usageFrequency,
      openIssues: client.openIssues,
      pendingCRs: client.pendingCRs,
      paymentStatus: client.paymentStatus,
    });
    setShowEditClient(true);
  };

  const handleDeleteClient = (clientId: string) => {
    Alert.alert('Delete Client', 'Are you sure you want to delete this client?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => saveClients(clients.filter(c => c.id !== clientId)),
      },
    ]);
  };

  const getHealthColor = (score: number) => {
    if (score >= 80) return {from: '#22c55e', to: '#10b981'};
    if (score >= 60) return {from: '#f59e0b', to: '#fbbf24'};
    if (score >= 40) return {from: '#f97316', to: '#ef4444'};
    return {from: '#dc2626', to: '#991b1b'};
  };

  const getHealthLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'At Risk';
    return 'Critical';
  };

  const getPaymentBadge = (status: string) => {
    const styles = {
      current: {bg: 'rgba(34,197,94,0.2)', text: '#86efac', border: 'rgba(34,197,94,0.3)'},
      pending: {bg: 'rgba(245,158,11,0.2)', text: '#fde047', border: 'rgba(245,158,11,0.3)'},
      overdue: {bg: 'rgba(239,68,68,0.2)', text: '#fca5a5', border: 'rgba(239,68,68,0.3)'},
    };
    return styles[status as keyof typeof styles] || styles.current;
  };

  const filterClientsByView = () => {
    const sorted = [...clients];
    switch (activeView) {
      case 'adoption':
        return sorted.sort((a, b) => b.adoptionRate - a.adoptionRate);
      case 'usage':
        const order = {daily: 3, weekly: 2, monthly: 1, rarely: 0};
        return sorted.sort(
          (a, b) =>
            (order[b.usageFrequency as keyof typeof order] || 0) -
            (order[a.usageFrequency as keyof typeof order] || 0),
        );
      case 'issues':
        return sorted.sort((a, b) => b.openIssues - a.openIssues);
      case 'cr':
        return sorted.sort((a, b) => b.pendingCRs - a.pendingCRs);
      case 'payment':
        const paymentOrder = {overdue: 3, pending: 2, current: 1};
        return sorted.sort(
          (a, b) =>
            (paymentOrder[b.paymentStatus as keyof typeof paymentOrder] || 0) -
            (paymentOrder[a.paymentStatus as keyof typeof paymentOrder] || 0),
        );
      default:
        return sorted.sort((a, b) => a.healthScore - b.healthScore);
    }
  };

  const getViewTitle = () => {
    const navItem = navItems.find(item => item.key === activeView);
    return navItem?.name || 'Overall Dashboard';
  };

  const getViewDescription = () => {
    const descriptions: {[key: string]: string} = {
      dashboard: 'Monitor and manage all customer health metrics',
      adoption: 'Track product adoption across all clients',
      usage: 'Monitor usage patterns and engagement',
      issues: 'Track and resolve customer issues',
      cr: 'Manage change requests and feature demands',
      payment: 'Monitor payment status and billing health',
    };
    return descriptions[activeView] || descriptions.dashboard;
  };

  const renderAdoptionTracker = () => {
    const stats = getAdoptionStats();
    const getColorStyle = (color?: 'green' | 'yellow' | 'red') => {
      switch (color) {
        case 'green':
          return styles.adoptionGreen;
        case 'yellow':
          return styles.adoptionYellow;
        case 'red':
          return styles.adoptionRed;
        default:
          return {};
      }
    };

    // Filter customers using universal search
    const filteredAdoptionCustomers = universalSearch(adoptionCustomers, debouncedAdoptionSearch);

    return (
      <ScrollView 
        style={styles.adoptionContainer}
        contentContainerStyle={styles.adoptionContainerContent}>
        {/* Dashboard Cards */}
        <View style={styles.adoptionDashboard}>
          <View 
            style={styles.adoptionCard}
            data-adoption-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.adoptionCardLabel}>Total Customers</Text>
            <Text style={styles.adoptionCardValue}>{stats.total}</Text>
          </View>
          <View 
            style={[styles.adoptionCard, styles.adoptionCardGreen]}
            data-adoption-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.adoptionCardLabel}>Green</Text>
            <Text style={styles.adoptionCardValue}>{stats.green}</Text>
          </View>
          <View 
            style={[styles.adoptionCard, styles.adoptionCardYellow]}
            data-adoption-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.adoptionCardLabel}>Yellow</Text>
            <Text style={styles.adoptionCardValue}>{stats.yellow}</Text>
          </View>
          <View 
            style={[styles.adoptionCard, styles.adoptionCardRed]}
            data-adoption-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.adoptionCardLabel}>Red</Text>
            <Text style={styles.adoptionCardValue}>{stats.red}</Text>
          </View>
        </View>

        {/* Search Bar and Add Customer Button - Parallel */}
        <View style={styles.tableSearchAndButtonRow}>
          <View style={styles.tableSearchContainer}>
            <TextInput
              style={styles.tableSearchInputAbove}
              placeholder="🔍 Search all columns..."
              placeholderTextColor={COLORS.muted}
              value={adoptionSearch}
              onChangeText={setAdoptionSearch}
              data-search-input={Platform.OS === 'web' ? '' : undefined}
            />
          </View>
          <TouchableOpacity
            style={styles.adoptionAddBtn}
            onPress={addAdoptionCustomer}
            data-add-btn={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.adoptionAddBtnText}>+</Text>
            <Text style={styles.adoptionAddBtnLabel}>Add Customer</Text>
          </TouchableOpacity>
        </View>

        {/* Table Container - Single ScrollView for Header + Rows */}
        <View 
          style={styles.adoptionTableWrapper}
          data-adoption-table-wrapper={Platform.OS === 'web' ? '' : undefined}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={true}
            style={styles.adoptionTableScrollView}
            data-table-scroll={Platform.OS === 'web' ? 'adoption' : undefined}>
            <View>
              {/* Table Header */}
              <View style={styles.adoptionTableHeader}>
                <View 
                  style={[styles.adoptionTableHeaderCell, {width: 280}]}
                  data-adoption-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.adoptionTableHeaderText}>Customer Name</Text>
                </View>
                <View 
                  style={[styles.adoptionTableHeaderCell, {width: 100}]}
                  data-adoption-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.adoptionTableHeaderText}>Planned</Text>
                </View>
                <View 
                  style={[styles.adoptionTableHeaderCell, {width: 120}]}
                  data-adoption-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.adoptionTableHeaderText}>Sold Modules</Text>
                </View>
                <View 
                  style={[styles.adoptionTableHeaderCell, {width: 100}]}
                  data-adoption-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.adoptionTableHeaderText}>Sold %</Text>
                </View>
                <View 
                  style={[styles.adoptionTableHeaderCell, {width: 120}]}
                  data-adoption-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.adoptionTableHeaderText}>Live Modules</Text>
                </View>
                <View 
                  style={[styles.adoptionTableHeaderCell, {width: 100}]}
                  data-adoption-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.adoptionTableHeaderText}>Live %</Text>
                </View>
                <View 
                  style={[styles.adoptionTableHeaderCell, {width: 120}]}
                  data-adoption-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.adoptionTableHeaderText}>Actively Used</Text>
                </View>
                <View 
                  style={[styles.adoptionTableHeaderCell, {width: 120}]}
                  data-adoption-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.adoptionTableHeaderText}>Adoption Score</Text>
                </View>
                <View 
                  style={[styles.adoptionTableHeaderCell, {width: 100}]}
                  data-adoption-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.adoptionTableHeaderText}>Color</Text>
                </View>
                <View 
                  style={[styles.adoptionTableHeaderCell, {width: 80}]}
                  data-adoption-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.adoptionTableHeaderText}>Actions</Text>
                </View>
              </View>

              {/* Table Rows */}
            <View>
              {filteredAdoptionCustomers.map((customer, index) => (
                <View 
                  key={customer.id} 
                  style={[
                    styles.adoptionTableRow,
                    index % 3 === 0 && styles.adoptionTableRowGreen,
                    index % 3 === 1 && styles.adoptionTableRowYellow,
                    index % 3 === 2 && styles.adoptionTableRowRed,
                    index === filteredAdoptionCustomers.length - 1 && styles.adoptionTableRowLast,
                  ]}
                  data-adoption-row={Platform.OS === 'web' ? '' : undefined}>
                  <View 
                    style={[styles.adoptionTableCell, {width: 280}, styles.adoptionTableCellText]}
                    data-adoption-cell={Platform.OS === 'web' ? '' : undefined}>
                    <TextInput
                      style={styles.adoptionTableInput}
                      value={customer.customerName}
                      onChangeText={(text) => updateAdoptionCustomer(customer.id, 'customerName', text)}
                      placeholder="Customer Name"
                      placeholderTextColor={COLORS.muted}
                      data-adoption-input={Platform.OS === 'web' ? '' : undefined}
                    />
                  </View>
                  <View 
                    style={[styles.adoptionTableCell, styles.adoptionTableCellNumeric, {width: 100}]}
                    data-adoption-cell={Platform.OS === 'web' ? '' : undefined}>
                    <TextInput
                      style={styles.adoptionTableInput}
                      value={customer.planned.toString()}
                      onChangeText={(text) => {
                        const val = parseInt(text) || 0;
                        updateAdoptionCustomer(customer.id, 'planned', val);
                      }}
                      keyboardType="numeric"
                      data-adoption-input={Platform.OS === 'web' ? '' : undefined}
                    />
                  </View>
                  <View 
                    style={[styles.adoptionTableCell, styles.adoptionTableCellNumeric, {width: 120}]}
                    data-adoption-cell={Platform.OS === 'web' ? '' : undefined}>
                    <TextInput
                      style={styles.adoptionTableInput}
                      value={customer.soldModules.toString()}
                      onChangeText={(text) => {
                        const val = parseInt(text) || 0;
                        updateAdoptionCustomer(customer.id, 'soldModules', val);
                      }}
                      keyboardType="numeric"
                      data-adoption-input={Platform.OS === 'web' ? '' : undefined}
                    />
                  </View>
                  <View 
                    style={[styles.adoptionTableCell, styles.adoptionTableCellNumeric, {width: 100}]}
                    data-adoption-cell={Platform.OS === 'web' ? '' : undefined}>
                    <Text style={styles.adoptionTableValue}>
                      {customer.soldPct?.toFixed(1) || '0.0'}%
                    </Text>
                  </View>
                  <View 
                    style={[styles.adoptionTableCell, styles.adoptionTableCellNumeric, {width: 120}]}
                    data-adoption-cell={Platform.OS === 'web' ? '' : undefined}>
                    <TextInput
                      style={styles.adoptionTableInput}
                      value={customer.liveModules.toString()}
                      onChangeText={(text) => {
                        const val = parseInt(text) || 0;
                        updateAdoptionCustomer(customer.id, 'liveModules', val);
                      }}
                      keyboardType="numeric"
                      data-adoption-input={Platform.OS === 'web' ? '' : undefined}
                    />
                  </View>
                  <View 
                    style={[styles.adoptionTableCell, styles.adoptionTableCellNumeric, {width: 100}]}
                    data-adoption-cell={Platform.OS === 'web' ? '' : undefined}>
                    <Text style={styles.adoptionTableValue}>
                      {customer.livePct?.toFixed(1) || '0.0'}%
                    </Text>
                  </View>
                  <View 
                    style={[styles.adoptionTableCell, {width: 120}]}
                    data-adoption-cell={Platform.OS === 'web' ? '' : undefined}>
                    <View style={styles.adoptionSelectContainer}>
                      <TouchableOpacity
                        style={[
                          styles.adoptionSelectOption,
                          customer.activelyUsed === 'Y' && styles.adoptionSelectOptionActive,
                        ]}
                        onPress={() => updateAdoptionCustomer(customer.id, 'activelyUsed', 'Y')}>
                        <Text
                          style={[
                            styles.adoptionSelectText,
                            customer.activelyUsed === 'Y' && styles.adoptionSelectTextActive,
                          ]}>
                          Y
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.adoptionSelectOption,
                          customer.activelyUsed === 'N' && styles.adoptionSelectOptionActive,
                        ]}
                        onPress={() => updateAdoptionCustomer(customer.id, 'activelyUsed', 'N')}>
                        <Text
                          style={[
                            styles.adoptionSelectText,
                            customer.activelyUsed === 'N' && styles.adoptionSelectTextActive,
                          ]}>
                          N
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                  <View 
                    style={[styles.adoptionTableCell, styles.adoptionTableCellNumeric, {width: 120}]}
                    data-adoption-cell={Platform.OS === 'web' ? '' : undefined}>
                    <Text style={styles.adoptionTableValue}>
                      {customer.adoptionScore?.toFixed(0) || '0'}
                    </Text>
                  </View>
                  <View 
                    style={[styles.adoptionTableCell, {width: 100}]}
                    data-adoption-cell={Platform.OS === 'web' ? '' : undefined}>
                    <View style={[styles.adoptionColorBadge, getColorStyle(customer.adoptionColor)]}>
                      <Text style={styles.adoptionColorText}>
                        {customer.adoptionColor?.toUpperCase() || 'RED'}
                      </Text>
                    </View>
                  </View>
                  <View 
                    style={[styles.adoptionTableCell, {width: 80}]}
                    data-adoption-cell={Platform.OS === 'web' ? '' : undefined}>
                    <TouchableOpacity
                      style={styles.adoptionActionBtn}
                      onPress={() => deleteAdoptionCustomer(customer.id)}
                      data-action-btn={Platform.OS === 'web' ? '' : undefined}>
                      <Text style={styles.adoptionActionIcon}>🗑️</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
            </View>
          </ScrollView>
        </View>
      </ScrollView>
    );
  };

  const renderUsageTracker = () => {
    // Ensure calculations are done
    if (usageCustomers && usageCustomers.length > 0) {
      const needsCalculation = usageCustomers.some(c => c.usageScore === undefined || c.usageStatus === undefined);
      if (needsCalculation) {
        calculateUsageScores();
      }
    }

    const stats = getUsageStats();
    const handleLoginFrequencyChange = (customerId: string, frequency: 'Daily' | 'Weekly' | 'Monthly' | 'Rare') => {
      updateUsageCustomer(customerId, 'loginFrequency', frequency);
      setShowUsageModal(false);
      setSelectedUsageCustomer(null);
    };
    const getUsageColorStyle = (color?: 'green' | 'yellow' | 'red') => {
      switch (color) {
        case 'green':
          return styles.usageGreen;
        case 'yellow':
          return styles.usageYellow;
        case 'red':
          return styles.usageRed;
        default:
          return {};
      }
    };

    // Filter customers based on search term
    // Filter customers using universal search
    const filteredUsageCustomers = universalSearch(usageCustomers, debouncedUsageSearch);

    return (
      <ScrollView 
        style={styles.usageContainer}
        contentContainerStyle={styles.usageContainerContent}>
        {/* Dashboard Cards */}
        <View style={styles.usageDashboard}>
          <View 
            style={styles.usageCard}
            data-usage-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.usageCardLabel}>Total Customers</Text>
            <Text style={styles.usageCardValue}>{stats.total}</Text>
          </View>
          <View 
            style={[styles.usageCard, styles.usageCardGreen]}
            data-usage-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.usageCardLabel}>Green</Text>
            <Text style={styles.usageCardValue}>{stats.green}</Text>
          </View>
          <View 
            style={[styles.usageCard, styles.usageCardYellow]}
            data-usage-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.usageCardLabel}>Yellow</Text>
            <Text style={styles.usageCardValue}>{stats.yellow}</Text>
          </View>
          <View 
            style={[styles.usageCard, styles.usageCardRed]}
            data-usage-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.usageCardLabel}>Red</Text>
            <Text style={styles.usageCardValue}>{stats.red}</Text>
          </View>
        </View>

        {/* Search Bar and Add Customer Button - Parallel */}
        <View style={styles.tableSearchAndButtonRow}>
          <View style={styles.tableSearchContainer}>
            <TextInput
              style={styles.tableSearchInputAbove}
              placeholder="🔍 Search all columns..."
              placeholderTextColor={COLORS.muted}
              value={usageSearch}
              onChangeText={setUsageSearch}
              data-search-input={Platform.OS === 'web' ? '' : undefined}
            />
          </View>
          <TouchableOpacity
            style={styles.usageAddBtn}
            onPress={addUsageCustomer}
            data-add-btn={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.usageAddBtnText}>+</Text>
            <Text style={styles.usageAddBtnLabel}>Add Customer</Text>
          </TouchableOpacity>
        </View>

        {/* Table Container - Single ScrollView for Header + Rows */}
        <View 
          style={styles.usageTableWrapper}
          data-usage-table-wrapper={Platform.OS === 'web' ? '' : undefined}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={true}
            style={styles.usageTableScrollView}
            data-table-scroll={Platform.OS === 'web' ? 'usage' : undefined}>
            <View>
              {/* Table Header */}
              <View style={styles.usageTableHeader}>
                <View 
                  style={[styles.usageTableHeaderCell, {width: 280}]}
                  data-usage-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.usageTableHeaderText}>Customer Name</Text>
                </View>
                <View 
                  style={[styles.usageTableHeaderCell, {width: 120}]}
                  data-usage-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.usageTableHeaderText}>Total Users</Text>
                </View>
                <View 
                  style={[styles.usageTableHeaderCell, {width: 120}]}
                  data-usage-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.usageTableHeaderText}>Active Users</Text>
                </View>
                <View 
                  style={[styles.usageTableHeaderCell, {width: 120}]}
                  data-usage-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.usageTableHeaderText}>Inactive Users</Text>
                </View>
                <View 
                  style={[styles.usageTableHeaderCell, {width: 120}]}
                  data-usage-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.usageTableHeaderText}>Active Users %</Text>
                </View>
                <View 
                  style={[styles.usageTableHeaderCell, {width: 140}]}
                  data-usage-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.usageTableHeaderText}>Transactions % Done</Text>
                </View>
                <View 
                  style={[styles.usageTableHeaderCell, {width: 140}]}
                  data-usage-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.usageTableHeaderText}>Login Frequency</Text>
                </View>
                <View 
                  style={[styles.usageTableHeaderCell, {width: 120}]}
                  data-usage-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.usageTableHeaderText}>Usage Status</Text>
                </View>
                <View 
                  style={[styles.usageTableHeaderCell, {width: 80}]}
                  data-usage-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.usageTableHeaderText}>Actions</Text>
                </View>
              </View>

              {/* Table Rows */}
            <View>
              {filteredUsageCustomers.map((customer, index) => (
                <View 
                  key={customer.id} 
                  style={[
                    styles.usageTableRow,
                    index % 3 === 0 && styles.usageTableRowGreen,
                    index % 3 === 1 && styles.usageTableRowYellow,
                    index % 3 === 2 && styles.usageTableRowRed,
                    index === filteredUsageCustomers.length - 1 && styles.usageTableRowLast,
                  ]}
                  data-usage-row={Platform.OS === 'web' ? '' : undefined}>
                  <View 
                    style={[styles.usageTableCell, {width: 280}]}
                    data-usage-cell={Platform.OS === 'web' ? '' : undefined}>
                    <TextInput
                      style={styles.usageTableInput}
                      value={customer.customerName}
                      onChangeText={(text) => updateUsageCustomer(customer.id, 'customerName', text)}
                      placeholder="Customer Name"
                      placeholderTextColor={COLORS.muted}
                      data-usage-input={Platform.OS === 'web' ? '' : undefined}
                    />
                  </View>
                  <View 
                    style={[styles.usageTableCell, styles.usageTableCellNumeric, {width: 120}]}
                    data-usage-cell={Platform.OS === 'web' ? '' : undefined}>
                    <TextInput
                      style={styles.usageTableInput}
                      value={customer.totalUsers.toString()}
                      onChangeText={(text) => {
                        const val = parseInt(text) || 0;
                        updateUsageCustomer(customer.id, 'totalUsers', val);
                      }}
                      keyboardType="numeric"
                      data-usage-input={Platform.OS === 'web' ? '' : undefined}
                    />
                  </View>
                  <View 
                    style={[styles.usageTableCell, styles.usageTableCellNumeric, {width: 120}]}
                    data-usage-cell={Platform.OS === 'web' ? '' : undefined}>
                    <TextInput
                      style={styles.usageTableInput}
                      value={customer.activeUsers.toString()}
                      onChangeText={(text) => {
                        const val = parseInt(text) || 0;
                        updateUsageCustomer(customer.id, 'activeUsers', val);
                      }}
                      keyboardType="numeric"
                      data-usage-input={Platform.OS === 'web' ? '' : undefined}
                    />
                  </View>
                  <View 
                    style={[styles.usageTableCell, styles.usageTableCellNumeric, {width: 120}]}
                    data-usage-cell={Platform.OS === 'web' ? '' : undefined}>
                    <Text style={styles.usageTableValue}>
                      {customer.inactiveUsers || 0}
                    </Text>
                  </View>
                  <View 
                    style={[styles.usageTableCell, styles.usageTableCellNumeric, {width: 120}]}
                    data-usage-cell={Platform.OS === 'web' ? '' : undefined}>
                    <Text style={styles.usageTableValue}>
                      {customer.activeUsersPct?.toFixed(1) || '0.0'}%
                    </Text>
                  </View>
                  <View 
                    style={[styles.usageTableCell, styles.usageTableCellNumeric, {width: 140}]}
                    data-usage-cell={Platform.OS === 'web' ? '' : undefined}>
                    <TextInput
                      style={styles.usageTableInput}
                      value={customer.transactionsPct.toString()}
                      onChangeText={(text) => {
                        const val = parseInt(text) || 0;
                        updateUsageCustomer(customer.id, 'transactionsPct', val);
                      }}
                      keyboardType="numeric"
                      data-usage-input={Platform.OS === 'web' ? '' : undefined}
                    />
                  </View>
                  <View 
                    style={[styles.usageTableCell, {width: 140}]}
                    data-usage-cell={Platform.OS === 'web' ? '' : undefined}>
                    <TouchableOpacity
                      style={styles.usageSelect}
                      onPress={() => {
                        setSelectedUsageCustomer(customer.id);
                        setShowUsageModal(true);
                      }}>
                      <Text style={styles.usageSelectText}>{customer.loginFrequency}</Text>
                      <Text style={styles.usageSelectIcon}>▼</Text>
                    </TouchableOpacity>
                  </View>
                  <View 
                    style={[styles.usageTableCell, styles.usageTableCellNumeric, {width: 120}]}
                    data-usage-cell={Platform.OS === 'web' ? '' : undefined}>
                    <View style={[styles.usageStatusBadge, getUsageColorStyle(customer.usageColor)]}>
                      <Text style={styles.usageStatusText}>
                        {customer.usageStatus || 'Low'}
                      </Text>
                    </View>
                  </View>
                  <View 
                    style={[styles.usageTableCell, {width: 80}]}
                    data-usage-cell={Platform.OS === 'web' ? '' : undefined}>
                    <TouchableOpacity
                      style={styles.usageActionBtn}
                      onPress={() => deleteUsageCustomer(customer.id)}
                      data-action-btn={Platform.OS === 'web' ? '' : undefined}>
                      <Text style={styles.usageActionIcon}>🗑️</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
            </View>
          </ScrollView>
        </View>

        {/* Login Frequency Modal */}
        <Modal
          visible={showUsageModal}
          transparent={true}
          animationType="fade"
          onRequestClose={() => {
            setShowUsageModal(false);
            setSelectedUsageCustomer(null);
          }}>
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => {
              setShowUsageModal(false);
              setSelectedUsageCustomer(null);
            }}>
            <View style={styles.usageModalContent} onStartShouldSetResponder={() => true}>
              <Text style={styles.usageModalTitle}>Select Login Frequency</Text>
              {selectedUsageCustomer && (
                <>
                  <TouchableOpacity
                    style={styles.usageModalOption}
                    onPress={() => handleLoginFrequencyChange(selectedUsageCustomer, 'Daily')}>
                    <Text style={styles.usageModalOptionText}>Daily</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.usageModalOption}
                    onPress={() => handleLoginFrequencyChange(selectedUsageCustomer, 'Weekly')}>
                    <Text style={styles.usageModalOptionText}>Weekly</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.usageModalOption}
                    onPress={() => handleLoginFrequencyChange(selectedUsageCustomer, 'Monthly')}>
                    <Text style={styles.usageModalOptionText}>Monthly</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.usageModalOption}
                    onPress={() => handleLoginFrequencyChange(selectedUsageCustomer, 'Rare')}>
                    <Text style={styles.usageModalOptionText}>Rare</Text>
                  </TouchableOpacity>
                </>
              )}
              <TouchableOpacity
                style={styles.usageModalCancel}
                onPress={() => {
                  setShowUsageModal(false);
                  setSelectedUsageCustomer(null);
                }}>
                <Text style={styles.usageModalCancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>
      </ScrollView>
    );
  };

  const renderIssueTracker = () => {
    // Ensure calculations are done
    if (issueCustomers && issueCustomers.length > 0) {
      const needsCalculation = issueCustomers.some(c => c.totalIssues === undefined || c.issueScore === undefined);
      if (needsCalculation) {
        calculateIssueScores(issueCustomers);
      }
    }

    const stats = getIssueStats();
    const getIssueColorStyle = (color?: 'green' | 'yellow' | 'red') => {
      switch (color) {
        case 'green':
          return styles.issueGreen;
        case 'yellow':
          return styles.issueYellow;
        case 'red':
          return styles.issueRed;
        default:
          return {};
      }
    };

    // Filter customers based on search term
    // Filter customers using universal search
    const filteredIssueCustomers = universalSearch(issueCustomers, debouncedIssueSearch);

    return (
      <ScrollView 
        style={styles.issueContainer}
        contentContainerStyle={styles.issueContainerContent}>
        {/* Dashboard Cards */}
        <View style={styles.issueDashboard}>
          <View 
            style={styles.issueCard}
            data-issue-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.issueCardLabel}>Total Customers</Text>
            <Text style={styles.issueCardValue}>{stats.total}</Text>
          </View>
          <View 
            style={[styles.issueCard, styles.issueCardGreen]}
            data-issue-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.issueCardLabel}>Green</Text>
            <Text style={styles.issueCardValue}>{stats.green}</Text>
          </View>
          <View 
            style={[styles.issueCard, styles.issueCardYellow]}
            data-issue-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.issueCardLabel}>Yellow</Text>
            <Text style={styles.issueCardValue}>{stats.yellow}</Text>
          </View>
          <View 
            style={[styles.issueCard, styles.issueCardRed]}
            data-issue-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.issueCardLabel}>Red</Text>
            <Text style={styles.issueCardValue}>{stats.red}</Text>
          </View>
        </View>

        {/* Search Bar and Add Customer Button - Parallel */}
        <View style={styles.tableSearchAndButtonRow}>
          <View style={styles.tableSearchContainer}>
            <TextInput
              style={styles.tableSearchInputAbove}
              placeholder="🔍 Search all columns..."
              placeholderTextColor={COLORS.muted}
              value={issueSearch}
              onChangeText={setIssueSearch}
              data-search-input={Platform.OS === 'web' ? '' : undefined}
            />
          </View>
          <View style={styles.issueActionButtonsRow}>
            <TouchableOpacity
              style={styles.issueAddBtn}
              onPress={addIssueCustomer}
              data-add-btn={Platform.OS === 'web' ? '' : undefined}>
              <Text style={styles.issueAddBtnText}>+</Text>
              <Text style={styles.issueAddBtnLabel}>Add Customer</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.issueTicketToolBtn}
              onPress={() => {
                if (Platform.OS === 'web') {
                  window.open('https://tickettool.bluekaktus.com', '_blank');
                } else {
                  Linking.openURL('https://tickettool.bluekaktus.com');
                }
              }}
              data-ticket-tool-btn={Platform.OS === 'web' ? '' : undefined}>
              <Text style={styles.issueTicketToolIcon}>🎫</Text>
              <Text style={styles.issueTicketToolText}>Ticket Tool</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Table Container - Single ScrollView for Header + Rows */}
        <View 
          style={styles.issueTableWrapper}
          data-issue-table-wrapper={Platform.OS === 'web' ? '' : undefined}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={true}
            style={styles.issueTableScrollView}
            data-table-scroll={Platform.OS === 'web' ? 'issue' : undefined}>
            <View>
              {/* Table Header */}
              <View style={styles.issueTableHeader}>
                <View 
                  style={[styles.issueTableHeaderCell, {width: 280}]}
                  data-issue-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.issueTableHeaderText}>Customer Name</Text>
                </View>
                <View 
                  style={[styles.issueTableHeaderCell, {width: 120}]}
                  data-issue-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.issueTableHeaderText}>Open Tickets</Text>
                </View>
                <View 
                  style={[styles.issueTableHeaderCell, {width: 120}]}
                  data-issue-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.issueTableHeaderText}>Closed Tickets</Text>
                </View>
                <View 
                  style={[styles.issueTableHeaderCell, {width: 120}]}
                  data-issue-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.issueTableHeaderText}>Total Issues</Text>
                </View>
                <View 
                  style={[styles.issueTableHeaderCell, {width: 120}]}
                  data-issue-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.issueTableHeaderText}>Repeat Issues</Text>
                </View>
                <View 
                  style={[styles.issueTableHeaderCell, {width: 120}]}
                  data-issue-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.issueTableHeaderText}>Repeat Issue %</Text>
                </View>
                <View 
                  style={[styles.issueTableHeaderCell, {width: 120}]}
                  data-issue-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.issueTableHeaderText}>Issue Score</Text>
                </View>
                <View 
                  style={[styles.issueTableHeaderCell, {width: 140}]}
                  data-issue-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.issueTableHeaderText}>View Tickets</Text>
                </View>
                <View 
                  style={[styles.issueTableHeaderCell, {width: 80}]}
                  data-issue-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.issueTableHeaderText}>Actions</Text>
                </View>
              </View>

              {/* Table Rows */}
              {filteredIssueCustomers && filteredIssueCustomers.length > 0 ? (
                filteredIssueCustomers.map((customer, index) => {
                  return (
                    <View 
                      key={customer.id}
                      style={[
                        styles.issueTableRow,
                        index % 3 === 0 && styles.issueTableRowGreen,
                        index % 3 === 1 && styles.issueTableRowYellow,
                        index % 3 === 2 && styles.issueTableRowRed,
                        index === filteredIssueCustomers.length - 1 && styles.issueTableRowLast,
                      ]}
                      data-issue-row={Platform.OS === 'web' ? '' : undefined}>
                  <View 
                    style={[styles.issueTableCell, {width: 280}]}
                    data-issue-cell={Platform.OS === 'web' ? '' : undefined}>
                    <TextInput
                      style={styles.issueTableInput}
                      value={customer.customerName}
                      onChangeText={(text) => updateIssueCustomer(customer.id, 'customerName', text)}
                      placeholder="Customer Name"
                      placeholderTextColor={COLORS.muted}
                      data-issue-input={Platform.OS === 'web' ? '' : undefined}
                    />
                  </View>
                  <View 
                    style={[styles.issueTableCell, styles.issueTableCellNumeric, {width: 120}]}
                    data-issue-cell={Platform.OS === 'web' ? '' : undefined}>
                    <TextInput
                      style={styles.issueTableInput}
                      value={customer.openTickets.toString()}
                      onChangeText={(text) => {
                        const val = parseInt(text) || 0;
                        updateIssueCustomer(customer.id, 'openTickets', val);
                      }}
                      keyboardType="numeric"
                      data-issue-input={Platform.OS === 'web' ? '' : undefined}
                    />
                  </View>
                  <View 
                    style={[styles.issueTableCell, styles.issueTableCellNumeric, {width: 120}]}
                    data-issue-cell={Platform.OS === 'web' ? '' : undefined}>
                    <TextInput
                      style={styles.issueTableInput}
                      value={customer.closedTickets.toString()}
                      onChangeText={(text) => {
                        const val = parseInt(text) || 0;
                        updateIssueCustomer(customer.id, 'closedTickets', val);
                      }}
                      keyboardType="numeric"
                      data-issue-input={Platform.OS === 'web' ? '' : undefined}
                    />
                  </View>
                  <View 
                    style={[styles.issueTableCell, styles.issueTableCellNumeric, {width: 120}]}
                    data-issue-cell={Platform.OS === 'web' ? '' : undefined}>
                    <Text style={styles.issueTableValue}>
                      {customer.totalIssues || 0}
                    </Text>
                  </View>
                  <View 
                    style={[styles.issueTableCell, styles.issueTableCellNumeric, {width: 120}]}
                    data-issue-cell={Platform.OS === 'web' ? '' : undefined}>
                    <TextInput
                      style={styles.issueTableInput}
                      value={customer.repeatIssues.toString()}
                      onChangeText={(text) => {
                        const val = parseInt(text) || 0;
                        updateIssueCustomer(customer.id, 'repeatIssues', val);
                      }}
                      keyboardType="numeric"
                      data-issue-input={Platform.OS === 'web' ? '' : undefined}
                    />
                  </View>
                  <View 
                    style={[styles.issueTableCell, styles.issueTableCellNumeric, {width: 120}]}
                    data-issue-cell={Platform.OS === 'web' ? '' : undefined}>
                    <Text style={styles.issueTableValue}>
                      {customer.repeatIssuePct?.toFixed(2) || '0.00'}%
                    </Text>
                  </View>
                  <View 
                    style={[styles.issueTableCell, styles.issueTableCellNumeric, {width: 120}]}
                    data-issue-cell={Platform.OS === 'web' ? '' : undefined}>
                    <View style={[styles.issueScoreBadge, getIssueColorStyle(customer.issueColor)]}>
                      <Text style={styles.issueScoreText}>
                        {customer.issueScore?.toFixed(2) || '0.00'}
                      </Text>
                    </View>
                  </View>
                  <View 
                    style={[styles.issueTableCell, {width: 140}]}
                    data-issue-cell={Platform.OS === 'web' ? '' : undefined}>
                    <TouchableOpacity
                      style={styles.issueViewTicketsBtn}
                      onPress={() => {
                        setSelectedCustomerId(customer.id);
                        setShowTicketsModal(true);
                        // Load tickets for this customer
                        if (Platform.OS === 'web' && typeof window !== 'undefined') {
                          const savedTickets = localStorage.getItem(`bk-tickets-${customer.id}`);
                          if (savedTickets) {
                            setTickets(JSON.parse(savedTickets));
                          } else {
                            setTickets([]);
                          }
                        } else {
                          setTickets([]);
                        }
                      }}
                      data-action-btn={Platform.OS === 'web' ? '' : undefined}>
                      <Text style={styles.issueViewTicketsBtnText}>View Tickets</Text>
                    </TouchableOpacity>
                  </View>
                  <View 
                    style={[styles.issueTableCell, {width: 80}]}
                    data-issue-cell={Platform.OS === 'web' ? '' : undefined}>
                    <TouchableOpacity
                      style={styles.issueActionBtn}
                      onPress={() => deleteIssueCustomer(customer.id)}
                      data-action-btn={Platform.OS === 'web' ? '' : undefined}>
                      <Text style={styles.issueActionIcon}>🗑️</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                  );
                })
              ) : (
                <View style={styles.issueEmptyState}>
                  <Text style={styles.issueEmptyText}>No issue data available. Click "Add Customer" to get started.</Text>
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      </ScrollView>
    );
  };

  const renderCRTracker = () => {
    // Ensure calculations are done
    if (crCustomers && crCustomers.length > 0) {
      const needsCalculation = crCustomers.some(c => c.totalCRs === undefined || c.crScore === undefined);
      if (needsCalculation) {
        calculateCRScores(crCustomers);
      }
    }

    const stats = getCRStats();
    const getCRColorStyle = (color?: 'green' | 'yellow' | 'red') => {
      switch (color) {
        case 'green':
          return styles.crGreen;
        case 'yellow':
          return styles.crYellow;
        case 'red':
          return styles.crRed;
        default:
          return {};
      }
    };

    // Filter customers based on search term
    // Filter customers using universal search
    const filteredCrCustomers = universalSearch(crCustomers, debouncedCrSearch);

    return (
      <ScrollView 
        style={styles.crContainer}
        contentContainerStyle={styles.crContainerContent}>
        {/* Dashboard Cards */}
        <View style={styles.crDashboard}>
          <View 
            style={styles.crCard}
            data-cr-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.crCardLabel}>Total Customers</Text>
            <Text style={styles.crCardValue}>{stats.total}</Text>
          </View>
          <View 
            style={[styles.crCard, styles.crCardGreen]}
            data-cr-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.crCardLabel}>Green</Text>
            <Text style={styles.crCardValue}>{stats.green}</Text>
          </View>
          <View 
            style={[styles.crCard, styles.crCardYellow]}
            data-cr-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.crCardLabel}>Yellow</Text>
            <Text style={styles.crCardValue}>{stats.yellow}</Text>
          </View>
          <View 
            style={[styles.crCard, styles.crCardRed]}
            data-cr-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.crCardLabel}>Red</Text>
            <Text style={styles.crCardValue}>{stats.red}</Text>
          </View>
        </View>

        {/* Search Bar and Add Customer Button - Parallel */}
        <View style={styles.tableSearchAndButtonRow}>
          <View style={styles.tableSearchContainer}>
            <TextInput
              style={styles.tableSearchInputAbove}
              placeholder="🔍 Search all columns..."
              placeholderTextColor={COLORS.muted}
              value={crSearch}
              onChangeText={setCrSearch}
              data-search-input={Platform.OS === 'web' ? '' : undefined}
            />
          </View>
          <TouchableOpacity
            style={styles.crAddBtn}
            onPress={addCRCustomer}
            data-add-btn={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.crAddBtnText}>+</Text>
            <Text style={styles.crAddBtnLabel}>Add Customer</Text>
          </TouchableOpacity>
        </View>

        {/* Table Container */}
        <View 
          style={styles.crTableWrapper}
          data-cr-table-wrapper={Platform.OS === 'web' ? '' : undefined}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={true}
            style={styles.crTableScrollView}>
            <View>
              {/* Table Header */}
              <View style={styles.crTableHeader}>
                <View 
                  style={[styles.crTableHeaderCell, {width: 280}]}
                  data-cr-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.crTableHeaderText}>Customer Name</Text>
                </View>
                <View 
                  style={[styles.crTableHeaderCell, {width: 120}]}
                  data-cr-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.crTableHeaderText}>Open CRs</Text>
                </View>
                <View 
                  style={[styles.crTableHeaderCell, {width: 120}]}
                  data-cr-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.crTableHeaderText}>Closed CRs</Text>
                </View>
                <View 
                  style={[styles.crTableHeaderCell, {width: 120}]}
                  data-cr-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.crTableHeaderText}>Total CRs</Text>
                </View>
                <View 
                  style={[styles.crTableHeaderCell, {width: 120}]}
                  data-cr-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.crTableHeaderText}>Repeat CRs</Text>
                </View>
                <View 
                  style={[styles.crTableHeaderCell, {width: 120}]}
                  data-cr-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.crTableHeaderText}>Repeat CR %</Text>
                </View>
                <View 
                  style={[styles.crTableHeaderCell, {width: 120}]}
                  data-cr-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.crTableHeaderText}>CR Score</Text>
                </View>
                <View 
                  style={[styles.crTableHeaderCell, {width: 80}]}
                  data-cr-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.crTableHeaderText}>Actions</Text>
                </View>
              </View>

              {/* Table Rows */}
            <View>
              {filteredCrCustomers && filteredCrCustomers.length > 0 ? (
                filteredCrCustomers.map((customer, index) => {
                  return (
                    <View 
                      key={customer.id}
                      style={[
                        styles.crTableRow,
                        index % 3 === 0 && styles.crTableRowGreen,
                        index % 3 === 1 && styles.crTableRowYellow,
                        index % 3 === 2 && styles.crTableRowRed,
                        index === filteredCrCustomers.length - 1 && styles.crTableRowLast,
                      ]}
                      data-cr-row={Platform.OS === 'web' ? '' : undefined}>
                      <View 
                        style={[styles.crTableCell, {width: 280}]}
                        data-cr-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TextInput
                          style={styles.crTableInput}
                          value={customer.customerName}
                          onChangeText={(text) => updateCRCustomer(customer.id, 'customerName', text)}
                          placeholder="Customer Name"
                          placeholderTextColor={COLORS.muted}
                          data-cr-input={Platform.OS === 'web' ? '' : undefined}
                        />
                      </View>
                      <View 
                        style={[styles.crTableCell, styles.crTableCellNumeric, {width: 120}]}
                        data-cr-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TextInput
                          style={styles.crTableInput}
                          value={customer.openCRs.toString()}
                          onChangeText={(text) => {
                            const val = parseInt(text) || 0;
                            updateCRCustomer(customer.id, 'openCRs', val);
                          }}
                          keyboardType="numeric"
                          data-cr-input={Platform.OS === 'web' ? '' : undefined}
                        />
                      </View>
                      <View 
                        style={[styles.crTableCell, styles.crTableCellNumeric, {width: 120}]}
                        data-cr-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TextInput
                          style={styles.crTableInput}
                          value={customer.closedCRs.toString()}
                          onChangeText={(text) => {
                            const val = parseInt(text) || 0;
                            updateCRCustomer(customer.id, 'closedCRs', val);
                          }}
                          keyboardType="numeric"
                          data-cr-input={Platform.OS === 'web' ? '' : undefined}
                        />
                      </View>
                      <View 
                        style={[styles.crTableCell, styles.crTableCellNumeric, {width: 120}]}
                        data-cr-cell={Platform.OS === 'web' ? '' : undefined}>
                        <Text style={styles.crTableValue}>
                          {customer.totalCRs || 0}
                        </Text>
                      </View>
                      <View 
                        style={[styles.crTableCell, styles.crTableCellNumeric, {width: 120}]}
                        data-cr-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TextInput
                          style={styles.crTableInput}
                          value={customer.repeatCRs.toString()}
                          onChangeText={(text) => {
                            const val = parseInt(text) || 0;
                            updateCRCustomer(customer.id, 'repeatCRs', val);
                          }}
                          keyboardType="numeric"
                          data-cr-input={Platform.OS === 'web' ? '' : undefined}
                        />
                      </View>
                      <View 
                        style={[styles.crTableCell, styles.crTableCellNumeric, {width: 120}]}
                        data-cr-cell={Platform.OS === 'web' ? '' : undefined}>
                        <Text style={styles.crTableValue}>
                          {customer.repeatCRPct?.toFixed(2) || '0.00'}%
                        </Text>
                      </View>
                      <View 
                        style={[styles.crTableCell, styles.crTableCellNumeric, {width: 120}]}
                        data-cr-cell={Platform.OS === 'web' ? '' : undefined}>
                        <View style={[styles.crScoreBadge, getCRColorStyle(customer.crColor)]}>
                          <Text style={styles.crScoreText}>
                            {customer.crScore?.toFixed(2) || '0.00'}
                          </Text>
                        </View>
                      </View>
                      <View 
                        style={[styles.crTableCell, {width: 80}]}
                        data-cr-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TouchableOpacity
                          style={styles.crActionBtn}
                          onPress={() => deleteCRCustomer(customer.id)}
                          data-action-btn={Platform.OS === 'web' ? '' : undefined}>
                          <Text style={styles.crActionIcon}>🗑️</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })
              ) : (
                <View style={styles.crEmptyState}>
                  <Text style={styles.crEmptyText}>No CR data available. Click "Add Customer" to get started.</Text>
                </View>
              )}
            </View>
            </View>
          </ScrollView>
        </View>
      </ScrollView>
    );
  };

  const renderDashboard = () => {
    // Debug: Log current state
    console.log('renderDashboard - dashboardCustomers:', dashboardCustomers?.length || 0);
    
    // If no data, try to load it and show loading state
    if (!dashboardCustomers || dashboardCustomers.length === 0) {
      // Trigger load if not already loading
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        const hasData = localStorage.getItem('bk-dashboard-data');
        if (!hasData) {
          // No data in localStorage, load defaults immediately
          loadDashboardData();
        }
      }
      return (
        <View style={styles.dashboardContainer}>
          <View style={styles.dashboardEmptyState}>
            <Text style={styles.dashboardEmptyText}>Loading dashboard data...</Text>
          </View>
        </View>
      );
    }

    // Ensure calculations are done
    if (dashboardCustomers && dashboardCustomers.length > 0) {
      const needsCalculation = dashboardCustomers.some(c => c.finalScore === undefined || c.csAction === undefined);
      if (needsCalculation) {
        calculateDashboardScores(dashboardCustomers);
      }
    }

    const stats = getDashboardStats();
    const getActionColorStyle = (color?: 'green' | 'yellow' | 'red') => {
      switch (color) {
        case 'green':
          return styles.dashboardGreen;
        case 'yellow':
          return styles.dashboardYellow;
        case 'red':
          return styles.dashboardRed;
        default:
          return {};
      }
    };

    // Filter customers based on search term
    // Filter customers using universal search
    const filteredDashboardCustomers = universalSearch(dashboardCustomers, debouncedDashboardSearch);

    return (
      <ScrollView 
        style={styles.dashboardContainer}
        contentContainerStyle={styles.dashboardContainerContent}>
        {/* Dashboard Cards */}
        <View style={styles.dashboardDashboard}>
          <View 
            style={styles.dashboardCard}
            data-dashboard-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.dashboardCardLabel}>Total Customers</Text>
            <Text style={styles.dashboardCardValue}>{stats.total}</Text>
          </View>
          <View 
            style={[styles.dashboardCard, styles.dashboardCardGreen]}
            data-dashboard-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.dashboardCardLabel}>Green</Text>
            <Text style={styles.dashboardCardValue}>{stats.green}</Text>
          </View>
          <View 
            style={[styles.dashboardCard, styles.dashboardCardYellow]}
            data-dashboard-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.dashboardCardLabel}>Yellow</Text>
            <Text style={styles.dashboardCardValue}>{stats.yellow}</Text>
          </View>
          <View 
            style={[styles.dashboardCard, styles.dashboardCardRed]}
            data-dashboard-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.dashboardCardLabel}>Red</Text>
            <Text style={styles.dashboardCardValue}>{stats.red}</Text>
          </View>
        </View>

        {/* Search Bar and Add Customer Button - Parallel */}
        <View style={styles.tableSearchAndButtonRow}>
          <View style={styles.tableSearchContainer}>
            <TextInput
              style={styles.tableSearchInputAbove}
              placeholder="🔍 Search all columns..."
              placeholderTextColor={COLORS.muted}
              value={dashboardSearch}
              onChangeText={setDashboardSearch}
              data-search-input={Platform.OS === 'web' ? '' : undefined}
            />
          </View>
          <TouchableOpacity
            style={styles.dashboardAddBtn}
            onPress={addDashboardCustomer}
            data-add-btn={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.dashboardAddBtnText}>+</Text>
            <Text style={styles.dashboardAddBtnLabel}>Add Customer</Text>
          </TouchableOpacity>
        </View>

        {/* Table Container - Single ScrollView for Header + Rows */}
        <View 
          style={styles.dashboardTableWrapper}
          data-dashboard-table-wrapper={Platform.OS === 'web' ? '' : undefined}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={true}
            style={styles.dashboardTableScrollView}>
            <View>
              {/* Table Header */}
              <View style={styles.dashboardTableHeader}>
                <View 
                  style={[styles.dashboardTableHeaderCell, {width: 280}]}
                  data-dashboard-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.dashboardTableHeaderText}>Customer Name</Text>
                </View>
                <View 
                  style={[styles.dashboardTableHeaderCell, {width: 120}]}
                  data-dashboard-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.dashboardTableHeaderText}>Vertical</Text>
                </View>
                <View 
                  style={[styles.dashboardTableHeaderCell, {width: 120}]}
                  data-dashboard-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.dashboardTableHeaderText}>Live Since</Text>
                </View>
                <View 
                  style={[styles.dashboardTableHeaderCell, {width: 120}]}
                  data-dashboard-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.dashboardTableHeaderText}>CS Owner</Text>
                </View>
                <View 
                  style={[styles.dashboardTableHeaderCell, {width: 130}]}
                  data-dashboard-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.dashboardTableHeaderText}>Adoption Status</Text>
                </View>
                <View 
                  style={[styles.dashboardTableHeaderCell, {width: 130}]}
                  data-dashboard-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.dashboardTableHeaderText}>Issues Status</Text>
                </View>
                <View 
                  style={[styles.dashboardTableHeaderCell, {width: 130}]}
                  data-dashboard-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.dashboardTableHeaderText}>Usage Status</Text>
                </View>
                <View 
                  style={[styles.dashboardTableHeaderCell, {width: 130}]}
                  data-dashboard-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.dashboardTableHeaderText}>CR Status</Text>
                </View>
                <View 
                  style={[styles.dashboardTableHeaderCell, {width: 130}]}
                  data-dashboard-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.dashboardTableHeaderText}>Payment Status</Text>
                </View>
                <View 
                  style={[styles.dashboardTableHeaderCell, {width: 120}]}
                  data-dashboard-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.dashboardTableHeaderText}>Final Score</Text>
                </View>
                <View 
                  style={[styles.dashboardTableHeaderCell, {width: 180}]}
                  data-dashboard-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.dashboardTableHeaderText}>CS Action Required</Text>
                </View>
                <View 
                  style={[styles.dashboardTableHeaderCell, {width: 80}]}
                  data-dashboard-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.dashboardTableHeaderText}>Actions</Text>
                </View>
              </View>

              {/* Table Rows */}
              <View>
              {filteredDashboardCustomers && filteredDashboardCustomers.length > 0 ? (
                filteredDashboardCustomers.map((customer, index) => {
                  return (
                    <View 
                      key={customer.id}
                      style={[
                        styles.dashboardTableRow,
                        index % 3 === 0 && styles.dashboardTableRowGreen,
                        index % 3 === 1 && styles.dashboardTableRowYellow,
                        index % 3 === 2 && styles.dashboardTableRowRed,
                        index === filteredDashboardCustomers.length - 1 && styles.dashboardTableRowLast,
                      ]}
                      data-dashboard-row={Platform.OS === 'web' ? '' : undefined}>
                      <View 
                        style={[styles.dashboardTableCell, {width: 280}]}
                        data-dashboard-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TextInput
                          style={styles.dashboardTableInput}
                          value={customer.customerName}
                          onChangeText={(text) => updateDashboardCustomer(customer.id, 'customerName', text)}
                          placeholder="Customer Name"
                          placeholderTextColor={COLORS.muted}
                          data-dashboard-input={Platform.OS === 'web' ? '' : undefined}
                        />
                      </View>
                      <View 
                        style={[styles.dashboardTableCell, {width: 120}]}
                        data-dashboard-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TextInput
                          style={styles.dashboardTableInput}
                          value={customer.vertical}
                          onChangeText={(text) => updateDashboardCustomer(customer.id, 'vertical', text)}
                          placeholder="Vertical"
                          placeholderTextColor={COLORS.muted}
                          data-dashboard-input={Platform.OS === 'web' ? '' : undefined}
                        />
                      </View>
                      <View 
                        style={[styles.dashboardTableCell, {width: 120}]}
                        data-dashboard-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TextInput
                          style={styles.dashboardTableInput}
                          value={customer.liveSince}
                          onChangeText={(text) => updateDashboardCustomer(customer.id, 'liveSince', text)}
                          placeholder="Live Since"
                          placeholderTextColor={COLORS.muted}
                          data-dashboard-input={Platform.OS === 'web' ? '' : undefined}
                        />
                      </View>
                      <View 
                        style={[styles.dashboardTableCell, {width: 120}]}
                        data-dashboard-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TextInput
                          style={styles.dashboardTableInput}
                          value={customer.csOwner}
                          onChangeText={(text) => updateDashboardCustomer(customer.id, 'csOwner', text)}
                          placeholder="CS Owner"
                          placeholderTextColor={COLORS.muted}
                          data-dashboard-input={Platform.OS === 'web' ? '' : undefined}
                        />
                      </View>
                      <View 
                        style={[styles.dashboardTableCell, styles.dashboardTableCellNumeric, {width: 130}]}
                        data-dashboard-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TextInput
                          style={styles.dashboardTableInput}
                          value={customer.adoptionStatus.toString()}
                          onChangeText={(text) => {
                            const val = parseInt(text) || 0;
                            updateDashboardCustomer(customer.id, 'adoptionStatus', val);
                          }}
                          keyboardType="numeric"
                          data-dashboard-input={Platform.OS === 'web' ? '' : undefined}
                        />
                      </View>
                      <View 
                        style={[styles.dashboardTableCell, styles.dashboardTableCellNumeric, {width: 130}]}
                        data-dashboard-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TextInput
                          style={styles.dashboardTableInput}
                          value={customer.issuesStatus.toString()}
                          onChangeText={(text) => {
                            const val = parseInt(text) || 0;
                            updateDashboardCustomer(customer.id, 'issuesStatus', val);
                          }}
                          keyboardType="numeric"
                          data-dashboard-input={Platform.OS === 'web' ? '' : undefined}
                        />
                      </View>
                      <View 
                        style={[styles.dashboardTableCell, styles.dashboardTableCellNumeric, {width: 130}]}
                        data-dashboard-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TextInput
                          style={styles.dashboardTableInput}
                          value={customer.usageStatus.toString()}
                          onChangeText={(text) => {
                            const val = parseInt(text) || 0;
                            updateDashboardCustomer(customer.id, 'usageStatus', val);
                          }}
                          keyboardType="numeric"
                          data-dashboard-input={Platform.OS === 'web' ? '' : undefined}
                        />
                      </View>
                      <View 
                        style={[styles.dashboardTableCell, styles.dashboardTableCellNumeric, {width: 130}]}
                        data-dashboard-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TextInput
                          style={styles.dashboardTableInput}
                          value={customer.crStatus.toString()}
                          onChangeText={(text) => {
                            const val = parseInt(text) || 0;
                            updateDashboardCustomer(customer.id, 'crStatus', val);
                          }}
                          keyboardType="numeric"
                          data-dashboard-input={Platform.OS === 'web' ? '' : undefined}
                        />
                      </View>
                      <View 
                        style={[styles.dashboardTableCell, styles.dashboardTableCellNumeric, {width: 130}]}
                        data-dashboard-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TextInput
                          style={styles.dashboardTableInput}
                          value={customer.paymentStatus.toString()}
                          onChangeText={(text) => {
                            const val = parseInt(text) || 0;
                            updateDashboardCustomer(customer.id, 'paymentStatus', val);
                          }}
                          keyboardType="numeric"
                          data-dashboard-input={Platform.OS === 'web' ? '' : undefined}
                        />
                      </View>
                      <View 
                        style={[styles.dashboardTableCell, styles.dashboardTableCellNumeric, {width: 120}]}
                        data-dashboard-cell={Platform.OS === 'web' ? '' : undefined}>
                        <View style={[styles.dashboardScoreBadge, getActionColorStyle(customer.actionColor)]}>
                          <Text style={styles.dashboardScoreText}>
                            {customer.finalScore !== undefined ? customer.finalScore : 0}
                          </Text>
                        </View>
                      </View>
                      <View 
                        style={[styles.dashboardTableCell, {width: 180}]}
                        data-dashboard-cell={Platform.OS === 'web' ? '' : undefined}>
                        <View style={[styles.dashboardActionBadge, getActionColorStyle(customer.actionColor)]}>
                          <Text style={styles.dashboardActionText}>
                            {customer.csAction || 'N/A'}
                          </Text>
                        </View>
                      </View>
                      <View 
                        style={[styles.dashboardTableCell, {width: 80}]}
                        data-dashboard-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TouchableOpacity
                          style={styles.dashboardActionBtn}
                          onPress={() => deleteDashboardCustomer(customer.id)}
                          data-action-btn={Platform.OS === 'web' ? '' : undefined}>
                          <Text style={styles.dashboardActionIcon}>🗑️</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })
              ) : (
                <View style={styles.dashboardEmptyState}>
                  <Text style={styles.dashboardEmptyText}>No dashboard data available. Click "Add Customer" to get started.</Text>
                </View>
              )}
              </View>
            </View>
          </ScrollView>
        </View>
      </ScrollView>
    );
  };

  const renderPaymentTracker = () => {
    // Ensure calculations are done
    if (paymentCustomers && paymentCustomers.length > 0) {
      const needsCalculation = paymentCustomers.some(c => c.daysOverdue === undefined || c.paymentColor === undefined);
      if (needsCalculation) {
        calculatePaymentScores(paymentCustomers);
      }
    }

    const stats = getPaymentStats();
    const handlePaymentStatusChange = (customerId: string, status: 'Received' | 'Pending' | 'Overdue') => {
      updatePaymentCustomer(customerId, 'paymentStatus', status);
      setShowPaymentModal(false);
      setSelectedPaymentCustomer(null);
    };

    const getPaymentColorStyle = (color?: 'green' | 'yellow' | 'red') => {
      switch (color) {
        case 'green':
          return styles.paymentGreen;
        case 'yellow':
          return styles.paymentYellow;
        case 'red':
          return styles.paymentRed;
        default:
          return {};
      }
    };

    const getPaymentColorText = (color?: 'green' | 'yellow' | 'red') => {
      switch (color) {
        case 'green':
          return 'Green';
        case 'yellow':
          return 'Yellow';
        case 'red':
          return 'Red';
        default:
          return 'Yellow';
      }
    };

    // Filter customers based on search term
    // Filter customers using universal search
    const filteredPaymentCustomers = universalSearch(paymentCustomers, debouncedPaymentSearch);

    return (
      <ScrollView 
        style={styles.paymentContainer}
        contentContainerStyle={styles.paymentContainerContent}>
        {/* Dashboard Cards */}
        <View style={styles.paymentDashboard}>
          <View 
            style={styles.paymentCard}
            data-payment-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.paymentCardLabel}>Total Customers</Text>
            <Text style={styles.paymentCardValue}>{stats.total}</Text>
          </View>
          <View 
            style={[styles.paymentCard, styles.paymentCardGreen]}
            data-payment-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.paymentCardLabel}>Green</Text>
            <Text style={styles.paymentCardValue}>{stats.green}</Text>
          </View>
          <View 
            style={[styles.paymentCard, styles.paymentCardYellow]}
            data-payment-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.paymentCardLabel}>Yellow</Text>
            <Text style={styles.paymentCardValue}>{stats.yellow}</Text>
          </View>
          <View 
            style={[styles.paymentCard, styles.paymentCardRed]}
            data-payment-card={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.paymentCardLabel}>Red</Text>
            <Text style={styles.paymentCardValue}>{stats.red}</Text>
          </View>
        </View>

        {/* Search Bar and Add Customer Button - Parallel */}
        <View style={styles.tableSearchAndButtonRow}>
          <View style={styles.tableSearchContainer}>
            <TextInput
              style={styles.tableSearchInputAbove}
              placeholder="🔍 Search all columns..."
              placeholderTextColor={COLORS.muted}
              value={paymentSearch}
              onChangeText={setPaymentSearch}
              data-search-input={Platform.OS === 'web' ? '' : undefined}
            />
          </View>
          <TouchableOpacity
            style={styles.paymentAddBtn}
            onPress={addPaymentCustomer}
            data-add-btn={Platform.OS === 'web' ? '' : undefined}>
            <Text style={styles.paymentAddBtnText}>+</Text>
            <Text style={styles.paymentAddBtnLabel}>Add Customer</Text>
          </TouchableOpacity>
        </View>

        {/* Table Container - Single ScrollView for Header + Rows */}
        <View 
          style={styles.paymentTableWrapper}
          data-payment-table-wrapper={Platform.OS === 'web' ? '' : undefined}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={true}
            style={styles.paymentTableScrollView}
            data-table-scroll={Platform.OS === 'web' ? 'payment' : undefined}>
            <View>
              {/* Table Header */}
              <View style={styles.paymentTableHeader}>
                <View 
                  style={[styles.paymentTableHeaderCell, {width: 280}]}
                  data-payment-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.paymentTableHeaderText}>Customer Name</Text>
                </View>
                <View 
                  style={[styles.paymentTableHeaderCell, {width: 120}]}
                  data-payment-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.paymentTableHeaderText}>Invoice No</Text>
                </View>
                <View 
                  style={[styles.paymentTableHeaderCell, {width: 130}]}
                  data-payment-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.paymentTableHeaderText}>Invoice Date</Text>
                </View>
                <View 
                  style={[styles.paymentTableHeaderCell, {width: 180}]}
                  data-payment-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.paymentTableHeaderText}>Invoice Type</Text>
                </View>
                <View 
                  style={[styles.paymentTableHeaderCell, {width: 140}]}
                  data-payment-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.paymentTableHeaderText}>Invoice Amount</Text>
                </View>
                <View 
                  style={[styles.paymentTableHeaderCell, {width: 150}]}
                  data-payment-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.paymentTableHeaderText}>Invoice Amount (INR)</Text>
                </View>
                <View 
                  style={[styles.paymentTableHeaderCell, {width: 130}]}
                  data-payment-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.paymentTableHeaderText}>Due Date</Text>
                </View>
                <View 
                  style={[styles.paymentTableHeaderCell, {width: 120}]}
                  data-payment-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.paymentTableHeaderText}>Days Overdue</Text>
                </View>
                <View 
                  style={[styles.paymentTableHeaderCell, {width: 140}]}
                  data-payment-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.paymentTableHeaderText}>Payment Status</Text>
                </View>
                <View 
                  style={[styles.paymentTableHeaderCell, {width: 120}]}
                  data-payment-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.paymentTableHeaderText}>Payment Color</Text>
                </View>
                <View 
                  style={[styles.paymentTableHeaderCell, {width: 120}]}
                  data-payment-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.paymentTableHeaderText}>Overall Score</Text>
                </View>
                <View 
                  style={[styles.paymentTableHeaderCell, {width: 80}]}
                  data-payment-header-cell={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.paymentTableHeaderText}>Actions</Text>
                </View>
              </View>

              {/* Table Rows */}
              {filteredPaymentCustomers && filteredPaymentCustomers.length > 0 ? (
                filteredPaymentCustomers.map((customer, index) => {
                  return (
                    <View 
                      key={customer.id}
                      style={[
                        styles.paymentTableRow,
                        index % 3 === 0 && styles.paymentTableRowGreen,
                        index % 3 === 1 && styles.paymentTableRowYellow,
                        index % 3 === 2 && styles.paymentTableRowRed,
                        index === filteredPaymentCustomers.length - 1 && styles.paymentTableRowLast,
                      ]}
                      data-payment-row={Platform.OS === 'web' ? '' : undefined}>
                      <View 
                        style={[styles.paymentTableCell, {width: 280}]}
                        data-payment-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TextInput
                          style={styles.paymentTableInput}
                          value={customer.customerName}
                          onChangeText={(text) => updatePaymentCustomer(customer.id, 'customerName', text)}
                          placeholder="Customer Name"
                          placeholderTextColor={COLORS.muted}
                          data-payment-input={Platform.OS === 'web' ? '' : undefined}
                        />
                      </View>
                      <View 
                        style={[styles.paymentTableCell, {width: 120}]}
                        data-payment-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TextInput
                          style={styles.paymentTableInput}
                          value={customer.invoiceNo}
                          onChangeText={(text) => updatePaymentCustomer(customer.id, 'invoiceNo', text)}
                          placeholder="Invoice No"
                          placeholderTextColor={COLORS.muted}
                          data-payment-input={Platform.OS === 'web' ? '' : undefined}
                        />
                      </View>
                      <View 
                        style={[styles.paymentTableCell, {width: 130}]}
                        data-payment-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TextInput
                          style={styles.paymentTableInput}
                          value={customer.invoiceDate}
                          onChangeText={(text) => updatePaymentCustomer(customer.id, 'invoiceDate', text)}
                          placeholder="YYYY-MM-DD"
                          placeholderTextColor={COLORS.muted}
                          data-payment-input={Platform.OS === 'web' ? '' : undefined}
                        />
                      </View>
                      <View 
                        style={[styles.paymentTableCell, {width: 180}]}
                        data-payment-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TextInput
                          style={styles.paymentTableInput}
                          value={customer.invoiceType}
                          onChangeText={(text) => updatePaymentCustomer(customer.id, 'invoiceType', text)}
                          placeholder="Invoice Type"
                          placeholderTextColor={COLORS.muted}
                          data-payment-input={Platform.OS === 'web' ? '' : undefined}
                        />
                      </View>
                      <View 
                        style={[styles.paymentTableCell, {width: 140}]}
                        data-payment-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TextInput
                          style={styles.paymentTableInput}
                          value={customer.invoiceAmount}
                          onChangeText={(text) => updatePaymentCustomer(customer.id, 'invoiceAmount', text)}
                          placeholder="Invoice Amount"
                          placeholderTextColor={COLORS.muted}
                          data-payment-input={Platform.OS === 'web' ? '' : undefined}
                        />
                      </View>
                      <View 
                        style={[styles.paymentTableCell, {width: 150}]}
                        data-payment-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TextInput
                          style={styles.paymentTableInput}
                          value={customer.invoiceAmountINR}
                          onChangeText={(text) => updatePaymentCustomer(customer.id, 'invoiceAmountINR', text)}
                          placeholder="Invoice Amount (INR)"
                          placeholderTextColor={COLORS.muted}
                          data-payment-input={Platform.OS === 'web' ? '' : undefined}
                        />
                      </View>
                      <View 
                        style={[styles.paymentTableCell, {width: 130}]}
                        data-payment-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TextInput
                          style={styles.paymentTableInput}
                          value={customer.dueDate}
                          onChangeText={(text) => updatePaymentCustomer(customer.id, 'dueDate', text)}
                          placeholder="YYYY-MM-DD"
                          placeholderTextColor={COLORS.muted}
                          data-payment-input={Platform.OS === 'web' ? '' : undefined}
                        />
                      </View>
                      <View 
                        style={[styles.paymentTableCell, styles.paymentTableCellNumeric, {width: 120}]}
                        data-payment-cell={Platform.OS === 'web' ? '' : undefined}>
                        <Text style={styles.paymentTableValue}>
                          {customer.daysOverdue !== undefined ? customer.daysOverdue : 0}
                        </Text>
                      </View>
                      <View 
                        style={[styles.paymentTableCell, {width: 140}]}
                        data-payment-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TouchableOpacity
                          style={styles.paymentSelect}
                          onPress={() => {
                            setSelectedPaymentCustomer(customer.id);
                            setShowPaymentModal(true);
                          }}>
                          <Text style={styles.paymentSelectText}>{customer.paymentStatus}</Text>
                          <Text style={styles.paymentSelectIcon}>▼</Text>
                        </TouchableOpacity>
                      </View>
                      <View 
                        style={[styles.paymentTableCell, {width: 120}]}
                        data-payment-cell={Platform.OS === 'web' ? '' : undefined}>
                        <View style={[styles.paymentColorBadge, getPaymentColorStyle(customer.paymentColor)]}>
                          <Text style={styles.paymentColorText}>
                            {getPaymentColorText(customer.paymentColor)}
                          </Text>
                        </View>
                      </View>
                      <View 
                        style={[styles.paymentTableCell, styles.paymentTableCellNumeric, {width: 120}]}
                        data-payment-cell={Platform.OS === 'web' ? '' : undefined}>
                        <Text style={styles.paymentTableValue}>
                          {customer.overallScore}
                        </Text>
                      </View>
                      <View 
                        style={[styles.paymentTableCell, {width: 80}]}
                        data-payment-cell={Platform.OS === 'web' ? '' : undefined}>
                        <TouchableOpacity
                          style={styles.paymentActionBtn}
                          onPress={() => deletePaymentCustomer(customer.id)}
                          data-action-btn={Platform.OS === 'web' ? '' : undefined}>
                          <Text style={styles.paymentActionIcon}>🗑️</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })
              ) : (
                <View style={styles.paymentEmptyState}>
                  <Text style={styles.paymentEmptyText}>No payment data available. Click "Add Customer" to get started.</Text>
                </View>
              )}
            </View>
          </ScrollView>
        </View>

        {/* Payment Status Modal */}
        <Modal
          visible={showPaymentModal}
          transparent={true}
          animationType="fade"
          onRequestClose={() => {
            setShowPaymentModal(false);
            setSelectedPaymentCustomer(null);
          }}>
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => {
              setShowPaymentModal(false);
              setSelectedPaymentCustomer(null);
            }}>
            <View style={styles.paymentModalContent} onStartShouldSetResponder={() => true}>
              <Text style={styles.paymentModalTitle}>Select Payment Status</Text>
              {selectedPaymentCustomer && (
                <>
                  <TouchableOpacity
                    style={styles.paymentModalOption}
                    onPress={() => handlePaymentStatusChange(selectedPaymentCustomer, 'Received')}>
                    <Text style={styles.paymentModalOptionText}>Received</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.paymentModalOption}
                    onPress={() => handlePaymentStatusChange(selectedPaymentCustomer, 'Pending')}>
                    <Text style={styles.paymentModalOptionText}>Pending</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.paymentModalOption}
                    onPress={() => handlePaymentStatusChange(selectedPaymentCustomer, 'Overdue')}>
                    <Text style={styles.paymentModalOptionText}>Overdue</Text>
                  </TouchableOpacity>
                </>
              )}
              <TouchableOpacity
                style={styles.paymentModalCancel}
                onPress={() => {
                  setShowPaymentModal(false);
                  setSelectedPaymentCustomer(null);
                }}>
                <Text style={styles.paymentModalCancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>
      </ScrollView>
    );
  };

  // Add web-specific styles
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const styleId = 'blue-kaktus-home-styles';
      let existingStyle = document.getElementById(styleId);
      if (existingStyle) {
        existingStyle.remove();
      }
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
          [data-home-bg] {
            background: #0a0e1a !important;
            background-image: none !important;
          }
          [data-home-bg] * {
            background-image: none !important;
          }
          [data-home-bg]::before,
          [data-home-bg]::after {
            display: none !important;
            background-image: none !important;
            content: none !important;
          }
          body::before,
          body::after {
            display: none !important;
          }
          [data-sidebar] {
            background: #111827 !important;
            border-right: 1px solid #374151 !important;
          }
          [data-client-card] {
            background: #111827 !important;
            border: 1px solid #374151 !important;
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
          }
          [data-client-card]:hover {
            transform: translateY(-4px) scale(1.02) !important;
            box-shadow: 0 12px 40px rgba(96,165,250,0.3), inset 0 1px 0 rgba(255,255,255,0.15) !important;
            border-color: rgba(96,165,250,0.4) !important;
          }
          [data-nav-btn]:hover {
            background: rgba(96,165,250,0.22) !important;
            transform: translateX(4px) !important;
          }
          [data-nav-btn-active] {
            background: linear-gradient(135deg, rgba(96,165,250,0.25), rgba(167,139,250,0.15)) !important;
            box-shadow: 0 4px 16px rgba(96,165,250,0.2), inset 0 1px 0 rgba(255,255,255,0.1) !important;
            border: 1px solid rgba(96,165,250,0.4) !important;
          }
          [data-add-btn]:hover {
            transform: scale(1.05) !important;
            box-shadow: 0 8px 24px rgba(96,165,250,0.4) !important;
          }
          [data-sidebar-toggle]:hover {
            transform: scale(1.1) !important;
            box-shadow: 0 4px 16px rgba(96,165,250,0.5), 0 0 0 1px rgba(255,255,255,0.15) inset !important;
            border-color: rgba(96,165,250,0.8) !important;
            background: linear-gradient(135deg, #93c5fd 0%, #60a5fa 50%, #3b82f6 100%) !important;
          }
          [data-sidebar-toggle]:active {
            transform: scale(0.95) !important;
          }
          [data-action-btn]:hover {
            transform: scale(1.1) !important;
          }
          [data-health-gradient] {
            background: linear-gradient(90deg, var(--from), var(--to)) !important;
            box-shadow: 0 0 12px var(--from) !important;
          }
          [data-logo] {
            background: linear-gradient(135deg, #60a5fa, #3b82f6) !important;
            box-shadow: 0 4px 16px rgba(96,165,250,0.4) !important;
          }
          [data-user-avatar] {
            background: linear-gradient(135deg, #a78bfa, #8b5cf6) !important;
            box-shadow: 0 4px 12px rgba(167,139,250,0.3) !important;
          }
          [data-adoption-card]:hover {
            transform: translateY(-2px) !important;
            box-shadow: 0 12px 40px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.15) !important;
          }
          [data-adoption-row]:hover {
            transform: translateX(4px) !important;
            border-color: rgba(96,165,250,0.4) !important;
          }
          [data-adoption-input]:focus {
            border-color: rgba(96,165,250,0.5) !important;
            box-shadow: 0 0 0 3px rgba(96,165,250,0.1) !important;
            outline: none !important;
            background: rgba(255,255,255,0.12) !important;
          }
          [data-adoption-table-wrapper] {
            border-collapse: separate !important;
            border-spacing: 0 !important;
          }
          [data-adoption-header-cell]:last-child {
            border-right: none !important;
          }
          [data-adoption-cell]:last-child {
            border-right: none !important;
          }
          [data-usage-card]:hover {
            transform: translateY(-2px) !important;
            box-shadow: 0 12px 40px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.15) !important;
          }
          [data-usage-row]:hover {
            transform: translateX(4px) !important;
            border-color: rgba(96,165,250,0.4) !important;
          }
          [data-usage-input]:focus {
            border-color: rgba(96,165,250,0.5) !important;
            box-shadow: 0 0 0 3px rgba(96,165,250,0.1) !important;
            outline: none !important;
            background: rgba(255,255,255,0.08) !important;
          }
          [data-usage-table-wrapper] {
            border-collapse: separate !important;
            border-spacing: 0 !important;
          }
          [data-usage-header-cell]:last-child {
            border-right: none !important;
          }
          [data-usage-cell]:last-child {
            border-right: none !important;
          }
          [data-issue-row]:hover {
            transform: translateX(4px) !important;
            border-color: rgba(96,165,250,0.4) !important;
          }
          [data-issue-input]:focus {
            border-color: rgba(96,165,250,0.5) !important;
            box-shadow: 0 0 0 3px rgba(96,165,250,0.1) !important;
            outline: none !important;
            background: rgba(255,255,255,0.08) !important;
          }
          [data-issue-table-wrapper] {
            border-collapse: separate !important;
            border-spacing: 0 !important;
          }
          [data-issue-header-cell]:last-child {
            border-right: none !important;
          }
          [data-issue-cell]:last-child {
            border-right: none !important;
          }
          [data-cr-row]:hover {
            transform: translateX(4px) !important;
            border-color: rgba(96,165,250,0.4) !important;
          }
          [data-cr-input]:focus {
            border-color: rgba(96,165,250,0.5) !important;
            box-shadow: 0 0 0 3px rgba(96,165,250,0.1) !important;
            outline: none !important;
            background: rgba(255,255,255,0.08) !important;
          }
          [data-cr-table-wrapper] {
            border-collapse: separate !important;
            border-spacing: 0 !important;
          }
          [data-cr-header-cell]:last-child {
            border-right: none !important;
          }
          [data-cr-cell]:last-child {
            border-right: none !important;
          }
          [data-payment-row]:hover {
            transform: translateX(4px) !important;
            border-color: rgba(96,165,250,0.4) !important;
          }
          [data-payment-input]:focus {
            border-color: rgba(96,165,250,0.5) !important;
            box-shadow: 0 0 0 3px rgba(96,165,250,0.1) !important;
            outline: none !important;
            background: rgba(255,255,255,0.08) !important;
          }
          [data-payment-table-wrapper] {
            border-collapse: separate !important;
            border-spacing: 0 !important;
          }
          [data-payment-header-cell]:last-child {
            border-right: none !important;
          }
          [data-payment-cell]:last-child {
            border-right: none !important;
          }
          [data-dashboard-row]:hover {
            transform: translateX(4px) !important;
            border-color: rgba(96,165,250,0.4) !important;
          }
          [data-dashboard-input]:focus {
            border-color: rgba(96,165,250,0.5) !important;
            box-shadow: 0 0 0 3px rgba(96,165,250,0.1) !important;
            outline: none !important;
            background: rgba(255,255,255,0.08) !important;
          }
          [data-dashboard-table-wrapper] {
            border-collapse: separate !important;
            border-spacing: 0 !important;
            position: relative !important;
            display: flex !important;
            flex-direction: column !important;
          }
          [data-dashboard-table-wrapper] > div:first-child {
            position: sticky !important;
            top: 0 !important;
            z-index: 10 !important;
            background: rgba(96,165,250,0.22) !important;
            backdrop-filter: blur(20px) !important;
          }
          [data-dashboard-header-cell]:first-child,
          [data-dashboard-cell]:first-child {
            position: sticky !important;
            left: 0 !important;
            z-index: 5 !important;
            background: inherit !important;
            box-shadow: 2px 0 8px rgba(0,0,0,0.1) !important;
          }
          [data-dashboard-header-cell]:first-child {
            z-index: 15 !important;
          }
          [data-dashboard-header-cell]:last-child {
            border-right: none !important;
          }
          [data-dashboard-cell]:last-child {
            border-right: none !important;
          }
          [data-adoption-table-wrapper] > div:first-child {
            position: sticky !important;
            top: 0 !important;
            z-index: 10 !important;
            background: rgba(96,165,250,0.22) !important;
            backdrop-filter: blur(20px) !important;
          }
          [data-adoption-header-cell]:first-child,
          [data-adoption-cell]:first-child {
            position: sticky !important;
            left: 0 !important;
            z-index: 5 !important;
            background: inherit !important;
            box-shadow: 2px 0 8px rgba(0,0,0,0.1) !important;
          }
          [data-adoption-header-cell]:first-child {
            z-index: 15 !important;
          }
          [data-usage-table-wrapper] > div:first-child {
            position: sticky !important;
            top: 0 !important;
            z-index: 10 !important;
            background: rgba(96,165,250,0.22) !important;
            backdrop-filter: blur(20px) !important;
          }
          [data-usage-header-cell]:first-child,
          [data-usage-cell]:first-child {
            position: sticky !important;
            left: 0 !important;
            z-index: 5 !important;
            background: inherit !important;
            box-shadow: 2px 0 8px rgba(0,0,0,0.1) !important;
          }
          [data-usage-header-cell]:first-child {
            z-index: 15 !important;
          }
          [data-issue-table-wrapper] > div:first-child {
            position: sticky !important;
            top: 0 !important;
            z-index: 10 !important;
            background: rgba(96,165,250,0.22) !important;
            backdrop-filter: blur(20px) !important;
          }
          [data-issue-header-cell]:first-child,
          [data-issue-cell]:first-child {
            position: sticky !important;
            left: 0 !important;
            z-index: 5 !important;
            background: inherit !important;
            box-shadow: 2px 0 8px rgba(0,0,0,0.1) !important;
          }
          [data-issue-header-cell]:first-child {
            z-index: 15 !important;
          }
          [data-cr-table-wrapper] > div:first-child {
            position: sticky !important;
            top: 0 !important;
            z-index: 10 !important;
            background: rgba(96,165,250,0.22) !important;
            backdrop-filter: blur(20px) !important;
          }
          [data-cr-header-cell]:first-child,
          [data-cr-cell]:first-child {
            position: sticky !important;
            left: 0 !important;
            z-index: 5 !important;
            background: inherit !important;
            box-shadow: 2px 0 8px rgba(0,0,0,0.1) !important;
          }
          [data-cr-header-cell]:first-child {
            z-index: 15 !important;
          }
          [data-payment-table-wrapper] > div:first-child {
            position: sticky !important;
            top: 0 !important;
            z-index: 10 !important;
            background: rgba(96,165,250,0.22) !important;
            backdrop-filter: blur(20px) !important;
          }
          [data-payment-header-cell]:first-child,
          [data-payment-cell]:first-child {
            position: sticky !important;
            left: 0 !important;
            z-index: 5 !important;
            background: inherit !important;
            box-shadow: 2px 0 8px rgba(0,0,0,0.1) !important;
          }
          [data-payment-header-cell]:first-child {
            z-index: 15 !important;
          }
          /* Custom Scrollbar Styling for Tables - Always Visible */
          [data-adoption-table-wrapper]::-webkit-scrollbar,
          [data-usage-table-wrapper]::-webkit-scrollbar,
          [data-issue-table-wrapper]::-webkit-scrollbar,
          [data-cr-table-wrapper]::-webkit-scrollbar,
          [data-payment-table-wrapper]::-webkit-scrollbar,
          [data-dashboard-table-wrapper]::-webkit-scrollbar {
            height: 12px !important;
            display: block !important;
            -webkit-appearance: none !important;
          }
          /* Force scrollbars on table wrappers - Always visible */
          [data-adoption-table-wrapper],
          [data-usage-table-wrapper],
          [data-issue-table-wrapper],
          [data-cr-table-wrapper],
          [data-payment-table-wrapper],
          [data-dashboard-table-wrapper] {
            overflow-x: scroll !important;
            overflow-y: hidden !important;
          }
          /* Force scrollbars on all child divs inside table wrappers */
          [data-adoption-table-wrapper] *,
          [data-usage-table-wrapper] *,
          [data-issue-table-wrapper] *,
          [data-cr-table-wrapper] *,
          [data-payment-table-wrapper] *,
          [data-dashboard-table-wrapper] * {
            scrollbar-width: thin !important;
            scrollbar-color: rgba(96,165,250,0.7) rgba(17,24,39,0.5) !important;
          }
          [data-adoption-table-wrapper]::-webkit-scrollbar-track,
          [data-usage-table-wrapper]::-webkit-scrollbar-track,
          [data-issue-table-wrapper]::-webkit-scrollbar-track,
          [data-cr-table-wrapper]::-webkit-scrollbar-track,
          [data-payment-table-wrapper]::-webkit-scrollbar-track,
          [data-dashboard-table-wrapper]::-webkit-scrollbar-track {
            background: rgba(17,24,39,0.4) !important;
            border-radius: 6px !important;
          }
          [data-adoption-table-wrapper]::-webkit-scrollbar-thumb,
          [data-usage-table-wrapper]::-webkit-scrollbar-thumb,
          [data-issue-table-wrapper]::-webkit-scrollbar-thumb,
          [data-cr-table-wrapper]::-webkit-scrollbar-thumb,
          [data-payment-table-wrapper]::-webkit-scrollbar-thumb,
          [data-dashboard-table-wrapper]::-webkit-scrollbar-thumb {
            background: rgba(96,165,250,0.6) !important;
            border-radius: 6px !important;
            border: 2px solid rgba(17,24,39,0.4) !important;
          }
          [data-adoption-table-wrapper]::-webkit-scrollbar-thumb:hover,
          [data-usage-table-wrapper]::-webkit-scrollbar-thumb:hover,
          [data-issue-table-wrapper]::-webkit-scrollbar-thumb:hover,
          [data-cr-table-wrapper]::-webkit-scrollbar-thumb:hover,
          [data-payment-table-wrapper]::-webkit-scrollbar-thumb:hover,
          [data-dashboard-table-wrapper]::-webkit-scrollbar-thumb:hover {
            background: rgba(96,165,250,0.8) !important;
          }
          /* Scrollbar for ScrollView elements inside table wrappers */
          [data-adoption-table-wrapper] > div::-webkit-scrollbar,
          [data-usage-table-wrapper] > div::-webkit-scrollbar,
          [data-issue-table-wrapper] > div::-webkit-scrollbar,
          [data-cr-table-wrapper] > div::-webkit-scrollbar,
          [data-payment-table-wrapper] > div::-webkit-scrollbar,
          [data-dashboard-table-wrapper] > div::-webkit-scrollbar {
            height: 12px !important;
            display: block !important;
            -webkit-appearance: none !important;
          }
          /* Force scrollbars on ScrollView divs */
          [data-adoption-table-wrapper] > div,
          [data-usage-table-wrapper] > div,
          [data-issue-table-wrapper] > div,
          [data-cr-table-wrapper] > div,
          [data-payment-table-wrapper] > div,
          [data-dashboard-table-wrapper] > div {
            overflow-x: scroll !important;
            overflow-y: hidden !important;
          }
          [data-adoption-table-wrapper] > div::-webkit-scrollbar-track,
          [data-usage-table-wrapper] > div::-webkit-scrollbar-track,
          [data-issue-table-wrapper] > div::-webkit-scrollbar-track,
          [data-cr-table-wrapper] > div::-webkit-scrollbar-track,
          [data-payment-table-wrapper] > div::-webkit-scrollbar-track,
          [data-dashboard-table-wrapper] > div::-webkit-scrollbar-track {
            background: rgba(17,24,39,0.4) !important;
            border-radius: 6px !important;
          }
          [data-adoption-table-wrapper] > div::-webkit-scrollbar-thumb,
          [data-usage-table-wrapper] > div::-webkit-scrollbar-thumb,
          [data-issue-table-wrapper] > div::-webkit-scrollbar-thumb,
          [data-cr-table-wrapper] > div::-webkit-scrollbar-thumb,
          [data-payment-table-wrapper] > div::-webkit-scrollbar-thumb,
          [data-dashboard-table-wrapper] > div::-webkit-scrollbar-thumb {
            background: rgba(96,165,250,0.6) !important;
            border-radius: 6px !important;
            border: 2px solid rgba(17,24,39,0.4) !important;
          }
          [data-adoption-table-wrapper] > div::-webkit-scrollbar-thumb:hover,
          [data-usage-table-wrapper] > div::-webkit-scrollbar-thumb:hover,
          [data-issue-table-wrapper] > div::-webkit-scrollbar-thumb:hover,
          [data-cr-table-wrapper] > div::-webkit-scrollbar-thumb:hover,
          [data-payment-table-wrapper] > div::-webkit-scrollbar-thumb:hover,
          [data-dashboard-table-wrapper] > div::-webkit-scrollbar-thumb:hover {
            background: rgba(96,165,250,0.8) !important;
          }
          /* Tickets Table Scrollbars - Always Visible */
          [data-tickets-table-wrapper]::-webkit-scrollbar {
            height: 12px !important;
            width: 12px !important;
            display: block !important;
            -webkit-appearance: none !important;
          }
          [data-tickets-table-wrapper]::-webkit-scrollbar-track {
            background: rgba(17,24,39,0.5) !important;
            border-radius: 6px !important;
            -webkit-box-shadow: inset 0 0 6px rgba(0,0,0,0.3) !important;
          }
          [data-tickets-table-wrapper]::-webkit-scrollbar-thumb {
            background: rgba(96,165,250,0.7) !important;
            border-radius: 6px !important;
            border: 2px solid rgba(17,24,39,0.5) !important;
            -webkit-box-shadow: inset 0 0 6px rgba(96,165,250,0.3) !important;
          }
          [data-tickets-table-wrapper]::-webkit-scrollbar-thumb:hover {
            background: rgba(96,165,250,0.9) !important;
          }
          [data-tickets-table-wrapper] > div::-webkit-scrollbar {
            height: 12px !important;
            display: block !important;
            -webkit-appearance: none !important;
          }
          [data-tickets-table-wrapper] > div::-webkit-scrollbar-track {
            background: rgba(17,24,39,0.5) !important;
            border-radius: 6px !important;
            -webkit-box-shadow: inset 0 0 6px rgba(0,0,0,0.3) !important;
          }
          [data-tickets-table-wrapper] > div::-webkit-scrollbar-thumb {
            background: rgba(96,165,250,0.7) !important;
            border-radius: 6px !important;
            border: 2px solid rgba(17,24,39,0.5) !important;
            -webkit-box-shadow: inset 0 0 6px rgba(96,165,250,0.3) !important;
          }
          [data-tickets-table-wrapper] > div::-webkit-scrollbar-thumb:hover {
            background: rgba(96,165,250,0.9) !important;
          }
          /* Force scrollbars to always show on tickets table wrapper */
          [data-tickets-table-wrapper] {
            overflow-x: auto !important;
            overflow-y: auto !important;
          }
          /* Vertical Scrollbar for Tickets Modal Content */
          [data-tickets-modal-content]::-webkit-scrollbar {
            width: 12px !important;
            display: block !important;
          }
          [data-tickets-modal-content]::-webkit-scrollbar-track {
            background: rgba(17,24,39,0.4) !important;
            border-radius: 6px !important;
          }
          [data-tickets-modal-content]::-webkit-scrollbar-thumb {
            background: rgba(96,165,250,0.6) !important;
            border-radius: 6px !important;
            border: 2px solid rgba(17,24,39,0.4) !important;
          }
          [data-tickets-modal-content]::-webkit-scrollbar-thumb:hover {
            background: rgba(96,165,250,0.8) !important;
          }
          /* Root cause fix: Enforce full width layout for all table containers */
          [data-adoption-table-wrapper],
          [data-usage-table-wrapper],
          [data-issue-table-wrapper],
          [data-cr-table-wrapper],
          [data-payment-table-wrapper],
          [data-dashboard-table-wrapper] {
            width: 100% !important;
            max-width: 100% !important;
            flex: 1 1 0% !important;
            min-width: 0 !important;
            box-sizing: border-box !important;
            display: flex !important;
            flex-direction: column !important;
          }
          /* Force full viewport width - ensure tables expand to screen edge */
          [data-adoption-table-wrapper],
          [data-usage-table-wrapper],
          [data-issue-table-wrapper],
          [data-cr-table-wrapper],
          [data-payment-table-wrapper],
          [data-dashboard-table-wrapper] {
            position: relative !important;
          }
          /* Ensure parent ScrollView containers also expand to full width */
          div[class*="ScrollView"]:has([data-adoption-table-wrapper]),
          div[class*="ScrollView"]:has([data-usage-table-wrapper]),
          div[class*="ScrollView"]:has([data-issue-table-wrapper]),
          div[class*="ScrollView"]:has([data-cr-table-wrapper]),
          div[class*="ScrollView"]:has([data-payment-table-wrapper]),
          div[class*="ScrollView"]:has([data-dashboard-table-wrapper]) {
            width: 100% !important;
            max-width: 100% !important;
            box-sizing: border-box !important;
          }
          /* Prevent Actions column header from wrapping */
          [data-adoption-header-cell] > *,
          [data-usage-header-cell] > *,
          [data-issue-header-cell] > *,
          [data-cr-header-cell] > *,
          [data-payment-header-cell] > *,
          [data-dashboard-header-cell] > * {
            white-space: nowrap !important;
            overflow: visible !important;
          }
          /* Ensure parent containers don't constrain width */
          [data-adoption-table-wrapper] *,
          [data-usage-table-wrapper] *,
          [data-issue-table-wrapper] *,
          [data-cr-table-wrapper] *,
          [data-payment-table-wrapper] *,
          [data-dashboard-table-wrapper] * {
            max-width: none !important;
          }
          /* Force full width on all parent containers up to mainContent */
          [data-home-bg] > div[style*="flex"] > div[style*="flex"]:has([data-adoption-table-wrapper]),
          [data-home-bg] > div[style*="flex"] > div[style*="flex"]:has([data-usage-table-wrapper]),
          [data-home-bg] > div[style*="flex"] > div[style*="flex"]:has([data-issue-table-wrapper]),
          [data-home-bg] > div[style*="flex"] > div[style*="flex"]:has([data-cr-table-wrapper]),
          [data-home-bg] > div[style*="flex"] > div[style*="flex"]:has([data-payment-table-wrapper]),
          [data-home-bg] > div[style*="flex"] > div[style*="flex"]:has([data-dashboard-table-wrapper]) {
            width: 100% !important;
            max-width: 100% !important;
            box-sizing: border-box !important;
          }
          /* Allow horizontal ScrollView to expand naturally */
          [data-adoption-table-wrapper] > div[class*="ScrollView"] > div,
          [data-usage-table-wrapper] > div[class*="ScrollView"] > div,
          [data-issue-table-wrapper] > div[class*="ScrollView"] > div,
          [data-cr-table-wrapper] > div[class*="ScrollView"] > div,
          [data-payment-table-wrapper] > div[class*="ScrollView"] > div,
          [data-dashboard-table-wrapper] > div[class*="ScrollView"] > div {
            min-width: max-content !important;
            width: auto !important;
          }
          /* Ensure horizontal ScrollViews inside table wrappers take full width */
          [data-adoption-table-wrapper] > div[class*="ScrollView"],
          [data-usage-table-wrapper] > div[class*="ScrollView"],
          [data-issue-table-wrapper] > div[class*="ScrollView"],
          [data-cr-table-wrapper] > div[class*="ScrollView"],
          [data-payment-table-wrapper] > div[class*="ScrollView"],
          [data-dashboard-table-wrapper] > div[class*="ScrollView"] {
            width: 100% !important;
            max-width: 100% !important;
            flex: 1 1 0% !important;
            min-width: 0 !important;
            box-sizing: border-box !important;
            overflow-x: auto !important;
            overflow-y: hidden !important;
          }
          /* Force scrollbars on all ScrollView elements with horizontal prop */
          [data-adoption-table-wrapper] div[style*="overflow"],
          [data-usage-table-wrapper] div[style*="overflow"],
          [data-issue-table-wrapper] div[style*="overflow"],
          [data-cr-table-wrapper] div[style*="overflow"],
          [data-payment-table-wrapper] div[style*="overflow"],
          [data-dashboard-table-wrapper] div[style*="overflow"] {
            overflow-x: auto !important;
            overflow-y: hidden !important;
          }
          /* Target React Native Web ScrollView elements */
          [data-adoption-table-wrapper] > div[class*="ScrollView"],
          [data-usage-table-wrapper] > div[class*="ScrollView"],
          [data-issue-table-wrapper] > div[class*="ScrollView"],
          [data-cr-table-wrapper] > div[class*="ScrollView"],
          [data-payment-table-wrapper] > div[class*="ScrollView"],
          [data-dashboard-table-wrapper] > div[class*="ScrollView"] {
            width: 100% !important;
            max-width: 100% !important;
            flex: 1 1 0% !important;
            min-width: 0 !important;
            box-sizing: border-box !important;
            overflow-x: auto !important;
            overflow-y: hidden !important;
          }
          [data-adoption-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar,
          [data-usage-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar,
          [data-issue-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar,
          [data-cr-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar,
          [data-payment-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar,
          [data-dashboard-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar {
            height: 12px !important;
            display: block !important;
            -webkit-appearance: none !important;
          }
          [data-adoption-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar-track,
          [data-usage-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar-track,
          [data-issue-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar-track,
          [data-cr-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar-track,
          [data-payment-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar-track,
          [data-dashboard-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar-track {
            background: rgba(17,24,39,0.5) !important;
            border-radius: 6px !important;
          }
          [data-adoption-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar-thumb,
          [data-usage-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar-thumb,
          [data-issue-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar-thumb,
          [data-cr-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar-thumb,
          [data-payment-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar-thumb,
          [data-dashboard-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar-thumb {
            background: rgba(96,165,250,0.7) !important;
            border-radius: 6px !important;
            border: 2px solid rgba(17,24,39,0.5) !important;
          }
          [data-adoption-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar-thumb:hover,
          [data-usage-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar-thumb:hover,
          [data-issue-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar-thumb:hover,
          [data-cr-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar-thumb:hover,
          [data-payment-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar-thumb:hover,
          [data-dashboard-table-wrapper] > div[class*="ScrollView"]::-webkit-scrollbar-thumb:hover {
            background: rgba(96,165,250,0.9) !important;
          }
          /* Universal scrollbar styling for all scrollable elements */
          *::-webkit-scrollbar {
            -webkit-appearance: none !important;
          }
          /* Force visible scrollbars on all horizontal ScrollViews */
          div[style*="overflow-x"]::-webkit-scrollbar,
          div[style*="overflowX"]::-webkit-scrollbar {
            height: 12px !important;
            display: block !important;
            -webkit-appearance: none !important;
          }
          div[style*="overflow-x"]::-webkit-scrollbar-track,
          div[style*="overflowX"]::-webkit-scrollbar-track {
            background: rgba(17,24,39,0.5) !important;
            border-radius: 6px !important;
          }
          div[style*="overflow-x"]::-webkit-scrollbar-thumb,
          div[style*="overflowX"]::-webkit-scrollbar-thumb {
            background: rgba(96,165,250,0.7) !important;
            border-radius: 6px !important;
            border: 2px solid rgba(17,24,39,0.5) !important;
          }
          div[style*="overflow-x"]::-webkit-scrollbar-thumb:hover,
          div[style*="overflowX"]::-webkit-scrollbar-thumb:hover {
            background: rgba(96,165,250,0.9) !important;
          }
          /* Target ScrollView elements with data-table-scroll attribute */
          [data-table-scroll]::-webkit-scrollbar,
          [data-table-scroll] > div::-webkit-scrollbar {
            height: 12px !important;
            display: block !important;
            -webkit-appearance: none !important;
          }
          [data-table-scroll]::-webkit-scrollbar-track,
          [data-table-scroll] > div::-webkit-scrollbar-track {
            background: rgba(17,24,39,0.5) !important;
            border-radius: 6px !important;
          }
          [data-table-scroll]::-webkit-scrollbar-thumb,
          [data-table-scroll] > div::-webkit-scrollbar-thumb {
            background: rgba(96,165,250,0.7) !important;
            border-radius: 6px !important;
            border: 2px solid rgba(17,24,39,0.5) !important;
          }
          [data-table-scroll]::-webkit-scrollbar-thumb:hover,
          [data-table-scroll] > div::-webkit-scrollbar-thumb:hover {
            background: rgba(96,165,250,0.9) !important;
          }
          /* Force overflow on ScrollView elements */
          [data-table-scroll],
          [data-table-scroll] > div {
            overflow-x: scroll !important;
            overflow-y: hidden !important;
          }
        `;
      document.head.appendChild(style);
    }
  }, []);

  return (
    <Animated.View 
      style={[
        styles.container, 
        {
          opacity: fadeAnim,
          transform: [{translateY: slideAnim}, {scale: scaleAnim}],
        }
      ]} 
      data-home-bg={Platform.OS === 'web' ? '' : undefined}>
      {/* Sidebar */}
      <Animated.View 
        style={[styles.sidebar, sidebarCollapsed && styles.sidebarCollapsed]} 
        data-sidebar={Platform.OS === 'web' ? '' : undefined}>
        <TouchableOpacity
          style={styles.sidebarToggle}
          onPress={() => setSidebarCollapsed(!sidebarCollapsed)}
          data-action-btn={Platform.OS === 'web' ? 'sidebar-toggle' : undefined}
          data-sidebar-toggle={Platform.OS === 'web' ? '' : undefined}
          activeOpacity={0.8}>
          <Text style={styles.sidebarToggleText}>{sidebarCollapsed ? '›' : '‹'}</Text>
        </TouchableOpacity>
        {!sidebarCollapsed && (
          <>
            <View style={styles.brand}>
              <View style={styles.logo} data-logo={Platform.OS === 'web' ? '' : undefined}>
                <Text style={styles.logoText}>BK</Text>
              </View>
              <View style={styles.brandTextContainer}>
                <Text style={styles.brandTitle} numberOfLines={1}>BlueKaktus</Text>
                <Text style={styles.brandSub}>Customer Success Console</Text>
              </View>
            </View>
          </>
        )}
        
        <View style={styles.nav}>
          {navItems.map((item, idx) => (
            <TouchableOpacity
              key={idx}
              onPress={() => setActiveView(item.key)}
              style={[
                styles.navBtn,
                activeView === item.key && styles.navActive,
                sidebarCollapsed && styles.navBtnCollapsed,
              ]}
              data-nav-btn={Platform.OS === 'web' ? '' : undefined}
              data-nav-btn-active={Platform.OS === 'web' && activeView === item.key ? '' : undefined}>
              <View 
                style={[
                  styles.navIconContainer,
                  {backgroundColor: activeView === item.key ? `${item.color}30` : `${item.color}20`},
                  {borderColor: `${item.color}40`},
                ]}>
                <Text style={[styles.navIcon, {color: item.color}]}>{item.icon}</Text>
              </View>
              {!sidebarCollapsed && (
                <>
                  <Text
                    style={[
                      styles.navText,
                      activeView === item.key && styles.navTextActive,
                    ]}>
                    {item.name}
                  </Text>
                  {activeView === item.key && (
                    <View style={styles.navIndicator} />
                  )}
                </>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {!sidebarCollapsed && (
          <View style={styles.sidebarFooter}>
              <View style={styles.envInfo}>
                <View style={styles.envDot} />
                <Text style={styles.envText}>Environment: Production</Text>
              </View>
            </View>
        )}
      </Animated.View>

      {/* Main Content */}
      <Animated.View style={styles.mainContent}>
        
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>{getViewTitle()}</Text>
            <Text style={styles.headerSubtitle}>{getViewDescription()}</Text>
          </View>
          <View style={styles.headerRight}>
            {clients.length > 0 && activeView !== 'adoption' && activeView !== 'usage' && activeView !== 'issues' && activeView !== 'cr' && activeView !== 'payment' ? (
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => {
                  resetForm();
                  setShowAddClient(true);
                }}
                data-add-btn={Platform.OS === 'web' ? '' : undefined}>
                <View style={styles.addBtnIcon}>
                  <Text style={styles.addBtnText}>+</Text>
                </View>
                <Text style={styles.addBtnLabel}>Add Client</Text>
              </TouchableOpacity>
            ) : null}
            {/* User & Logout in Header */}
            <View style={styles.headerUserSection}>
              <View style={styles.headerUserAvatar}>
                <Text style={styles.headerUserAvatarText}>
                  {username.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.headerUserInfo}>
                <Text style={styles.headerUserName}>{username}</Text>
                <TouchableOpacity 
                  style={styles.headerLogoutBtn} 
                  onPress={() => {
                    if (onLogout) {
                      onLogout();
                    }
                  }}
                  data-action-btn={Platform.OS === 'web' ? '' : undefined}>
                  <Text style={styles.headerLogoutBtnText}>Logout</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {activeView === 'dashboard' ? (
          renderDashboard()
        ) : activeView === 'adoption' ? (
          renderAdoptionTracker()
        ) : activeView === 'usage' ? (
          renderUsageTracker()
        ) : activeView === 'issues' ? (
          renderIssueTracker()
        ) : activeView === 'cr' ? (
          renderCRTracker()
        ) : activeView === 'payment' ? (
          renderPaymentTracker()
        ) : loading ? (
          <View style={styles.centerContent}>
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        ) : clients.length === 0 ? (
          <View style={styles.emptyState} data-client-card={Platform.OS === 'web' ? '' : undefined}>
            <View style={styles.emptyIcon}>
              <Text style={styles.emptyIconText}>👥</Text>
            </View>
            <Text style={styles.emptyTitle}>No Clients Yet</Text>
            <Text style={styles.emptySubtitle}>
              Start tracking customer success metrics by adding your first client to the system
            </Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={() => {
                resetForm();
                setShowAddClient(true);
              }}>
              <Text style={styles.emptyBtnText}>+</Text>
              <Text style={styles.emptyBtnLabel}>Add Your First Client</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ScrollView style={styles.clientGrid} contentContainerStyle={styles.clientGridContent}>
            {filterClientsByView().map(client => {
              const healthColor = getHealthColor(client.healthScore);
              const paymentBadge = getPaymentBadge(client.paymentStatus);
              return (
                <View
                  key={client.id}
                  style={styles.clientCard}
                  data-client-card={Platform.OS === 'web' ? '' : undefined}>
                  <View style={styles.clientHeader}>
                    <View style={styles.clientInfo}>
                      <Text style={styles.clientName}>{client.companyName}</Text>
                      <Text style={styles.clientContact}>{client.contactPerson}</Text>
                      <Text style={styles.clientEmail}>{client.email}</Text>
                    </View>
                    <View style={styles.clientActions}>
                      <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => openEditModal(client)}
                        data-action-btn={Platform.OS === 'web' ? '' : undefined}>
                        <Text style={styles.actionIcon}>✏️</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionBtn, styles.actionBtnDanger]}
                        onPress={() => handleDeleteClient(client.id)}
                        data-action-btn={Platform.OS === 'web' ? '' : undefined}>
                        <Text style={styles.actionIcon}>🗑️</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.healthSection}>
                    <View style={styles.healthHeader}>
                      <Text style={styles.healthLabel}>Health Score</Text>
                      <Text style={styles.healthScore}>{client.healthScore}/100</Text>
                    </View>
                    <View style={styles.healthBar}>
                      <View
                        style={[
                          styles.healthBarFill,
                          {
                            width: `${client.healthScore}%`,
                            backgroundColor: healthColor.from,
                          },
                        ]}
                        data-health-gradient={Platform.OS === 'web' ? '' : undefined}
                      />
                    </View>
                    <View style={styles.healthBadge}>
                      <Text
                        style={[
                          styles.healthBadgeText,
                          {color: healthColor.from},
                        ]}>
                        {getHealthLabel(client.healthScore)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.clientDetails}>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Adoption Rate</Text>
                      <Text style={styles.detailValue}>{client.adoptionRate}%</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Usage Frequency</Text>
                      <Text style={styles.detailValue}>
                        {client.usageFrequency.charAt(0).toUpperCase() +
                          client.usageFrequency.slice(1)}
                      </Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Open Issues</Text>
                      <Text
                        style={[
                          styles.detailValue,
                          client.openIssues > 0 && styles.detailValueDanger,
                        ]}>
                        {client.openIssues}
                      </Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Pending CRs</Text>
                      <Text
                        style={[
                          styles.detailValue,
                          client.pendingCRs > 0 && styles.detailValueWarn,
                        ]}>
                        {client.pendingCRs}
                      </Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Payment Status</Text>
                      <View
                        style={[
                          styles.paymentBadge,
                          {
                            backgroundColor: paymentBadge.bg,
                            borderColor: paymentBadge.border,
                          },
                        ]}>
                        <Text style={[styles.paymentBadgeText, {color: paymentBadge.text}]}>
                          {client.paymentStatus}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </ScrollView>
        )}
      </Animated.View>

      {/* Add/Edit Client Modal */}
      <Modal
        visible={showAddClient || showEditClient}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {
          setShowAddClient(false);
          setShowEditClient(false);
          resetForm();
        }}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {showEditClient ? 'Edit Client' : 'Add New Client'}
            </Text>

            <ScrollView style={styles.formScroll}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Company Name *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="Enter company name"
                  placeholderTextColor="rgba(255,255,255,0.5)"
                  value={formData.companyName}
                  onChangeText={text => setFormData({...formData, companyName: text})}
                />
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, styles.formGroupHalf]}>
                  <Text style={styles.formLabel}>Contact Person *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="Enter name"
                    placeholderTextColor="rgba(255,255,255,0.5)"
                    value={formData.contactPerson}
                    onChangeText={text => setFormData({...formData, contactPerson: text})}
                  />
                </View>
                <View style={[styles.formGroup, styles.formGroupHalf]}>
                  <Text style={styles.formLabel}>Email *</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="Enter email"
                    placeholderTextColor="rgba(255,255,255,0.5)"
                    value={formData.email}
                    onChangeText={text => setFormData({...formData, email: text})}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  Adoption Rate: {formData.adoptionRate}%
                </Text>
                <View style={styles.sliderContainer}>
                  <Text style={styles.sliderValue}>0</Text>
                  <View style={styles.sliderTrack}>
                    <View
                      style={[
                        styles.sliderFill,
                        {width: `${formData.adoptionRate}%`},
                      ]}
                    />
                  </View>
                  <Text style={styles.sliderValue}>100</Text>
                </View>
                <View style={styles.sliderButtons}>
                  {[0, 25, 50, 75, 100].map(val => (
                    <TouchableOpacity
                      key={val}
                      style={styles.sliderBtn}
                      onPress={() => setFormData({...formData, adoptionRate: val})}>
                      <Text style={styles.sliderBtnText}>{val}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, styles.formGroupHalf]}>
                  <Text style={styles.formLabel}>Usage Frequency</Text>
                  <View style={styles.selectContainer}>
                    {['daily', 'weekly', 'monthly', 'rarely'].map(freq => (
                      <TouchableOpacity
                        key={freq}
                        style={[
                          styles.selectOption,
                          formData.usageFrequency === freq && styles.selectOptionActive,
                        ]}
                        onPress={() => setFormData({...formData, usageFrequency: freq})}>
                        <Text
                          style={[
                            styles.selectOptionText,
                            formData.usageFrequency === freq && styles.selectOptionTextActive,
                          ]}>
                          {freq.charAt(0).toUpperCase() + freq.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <View style={[styles.formGroup, styles.formGroupHalf]}>
                  <Text style={styles.formLabel}>Payment Status</Text>
                  <View style={styles.selectContainer}>
                    {['current', 'pending', 'overdue'].map(status => (
                      <TouchableOpacity
                        key={status}
                        style={[
                          styles.selectOption,
                          formData.paymentStatus === status && styles.selectOptionActive,
                        ]}
                        onPress={() => setFormData({...formData, paymentStatus: status})}>
                        <Text
                          style={[
                            styles.selectOptionText,
                            formData.paymentStatus === status && styles.selectOptionTextActive,
                          ]}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, styles.formGroupHalf]}>
                  <Text style={styles.formLabel}>Open Issues</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="0"
                    placeholderTextColor="rgba(255,255,255,0.5)"
                    value={formData.openIssues.toString()}
                    onChangeText={text =>
                      setFormData({...formData, openIssues: parseInt(text) || 0})
                    }
                    keyboardType="numeric"
                  />
                </View>
                <View style={[styles.formGroup, styles.formGroupHalf]}>
                  <Text style={styles.formLabel}>Pending CRs</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="0"
                    placeholderTextColor="rgba(255,255,255,0.5)"
                    value={formData.pendingCRs.toString()}
                    onChangeText={text =>
                      setFormData({...formData, pendingCRs: parseInt(text) || 0})
                    }
                    keyboardType="numeric"
                  />
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalBtnPrimary}
                onPress={showEditClient ? handleEditClient : handleAddClient}>
                <Text style={styles.modalBtnPrimaryText}>
                  {showEditClient ? 'Update Client' : 'Add Client'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalBtnSecondary}
                onPress={() => {
                  setShowAddClient(false);
                  setShowEditClient(false);
                  resetForm();
                }}>
                <Text style={styles.modalBtnSecondaryText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={showDeleteModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {
          setShowDeleteModal(false);
          setDeleteItemId(null);
          setDeleteItemType(null);
        }}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => {
            setShowDeleteModal(false);
            setDeleteItemId(null);
            setDeleteItemType(null);
          }}>
          <View style={styles.deleteModalContent} onStartShouldSetResponder={() => true}>
            <Text style={styles.deleteModalTitle}>Delete Row</Text>
            <Text style={styles.deleteModalMessage}>Do you want to delete this row?</Text>
            <View style={styles.deleteModalActions}>
              <TouchableOpacity
                style={styles.deleteModalNoBtn}
                onPress={() => {
                  setShowDeleteModal(false);
                  setDeleteItemId(null);
                  setDeleteItemType(null);
                }}>
                <Text style={styles.deleteModalNoText}>No</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteModalYesBtn}
                onPress={handleDeleteConfirm}>
                <Text style={styles.deleteModalYesText}>Yes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Tickets Modal */}
      <Modal
        visible={showTicketsModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {
          setShowTicketsModal(false);
          setSelectedCustomerId(null);
        }}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => {
            setShowTicketsModal(false);
            setSelectedCustomerId(null);
          }}>
          <View 
            style={styles.ticketsModalContent} 
            onStartShouldSetResponder={() => true}
            onMoveShouldSetResponder={() => true}
            onResponderTerminationRequest={() => false}
            onResponderGrant={() => {}}
            pointerEvents="auto"
            data-tickets-modal-content={Platform.OS === 'web' ? '' : undefined}
            {...Platform.select({
              web: {
                onClick: (e: any) => {
                  e.stopPropagation();
                },
                onMouseDown: (e: any) => {
                  e.stopPropagation();
                },
                style: {
                  position: 'relative',
                  zIndex: 1,
                },
              },
            })}>
            <Text style={styles.ticketsModalTitle}>View Tickets</Text>
            
            {/* Tickets Table */}
            <ScrollView
              style={styles.ticketsTableVerticalScroll}
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}>
              <View 
                style={styles.ticketsTableWrapper}
                data-tickets-table-wrapper={Platform.OS === 'web' ? '' : undefined}>
                <View style={styles.ticketsTableContainer}>
                <View>
                  {/* Table Header */}
                  <View style={styles.ticketsTableHeader}>
                    <View style={[styles.ticketsTableHeaderCell, {width: 80}]}>
                      <Text style={styles.ticketsTableHeaderText}>Ticket No</Text>
                    </View>
                    <View style={[styles.ticketsTableHeaderCell, {width: 100}]}>
                      <Text style={styles.ticketsTableHeaderText}>Report Date</Text>
                    </View>
                    <View style={[styles.ticketsTableHeaderCell, {width: 100}]}>
                      <Text style={styles.ticketsTableHeaderText}>Ticket Type</Text>
                    </View>
                    <View style={[styles.ticketsTableHeaderCell, {width: 100}]}>
                      <Text style={styles.ticketsTableHeaderText}>Module</Text>
                    </View>
                    <View style={[styles.ticketsTableHeaderCell, {width: 100}]}>
                      <Text style={styles.ticketsTableHeaderText}>Ticket Priority</Text>
                    </View>
                    <View style={[styles.ticketsTableHeaderCell, {width: 120}]}>
                      <Text style={styles.ticketsTableHeaderText}>Call Desc</Text>
                    </View>
                    <View style={[styles.ticketsTableHeaderCell, {width: 120}]}>
                      <Text style={styles.ticketsTableHeaderText}>Client Name</Text>
                    </View>
                    <View style={[styles.ticketsTableHeaderCell, {width: 100}]}>
                      <Text style={styles.ticketsTableHeaderText}>Ticket Status</Text>
                    </View>
                    <View style={[styles.ticketsTableHeaderCell, {width: 100}]}>
                      <Text style={styles.ticketsTableHeaderText}>Entry By</Text>
                    </View>
                    <View style={[styles.ticketsTableHeaderCell, {width: 100}]}>
                      <Text style={styles.ticketsTableHeaderText}>Curr Owner</Text>
                    </View>
                    <View style={[styles.ticketsTableHeaderCell, {width: 100}]}>
                      <Text style={styles.ticketsTableHeaderText}>Target Date</Text>
                    </View>
                    <View style={[styles.ticketsTableHeaderCell, {width: 110}]}>
                      <Text style={styles.ticketsTableHeaderText}>Client Target Date</Text>
                    </View>
                    <View style={[styles.ticketsTableHeaderCell, {width: 100}]}>
                      <Text style={styles.ticketsTableHeaderText}>Entry Date</Text>
                    </View>
                    <View style={[styles.ticketsTableHeaderCell, {width: 70}]}>
                      <Text style={styles.ticketsTableHeaderText}>Actions</Text>
                    </View>
                  </View>

                  {/* Table Rows */}
                  {tickets.map((ticket, index) => (
                    <View key={ticket.id} style={styles.ticketsTableRow}>
                      <View style={[styles.ticketsTableCell, {width: 80}]}>
                        <TextInput
                          style={styles.ticketsTableInput}
                          value={ticket.ticketNo}
                          onChangeText={(text) => {
                            const updated = tickets.map(t => t.id === ticket.id ? {...t, ticketNo: text} : t);
                            setTickets(updated);
                            if (selectedCustomerId && Platform.OS === 'web' && typeof window !== 'undefined') {
                              localStorage.setItem(`bk-tickets-${selectedCustomerId}`, JSON.stringify(updated));
                            }
                          }}
                          placeholder="Ticket No"
                          placeholderTextColor={COLORS.muted}
                        />
                      </View>
                      <View style={[styles.ticketsTableCell, {width: 100}]}>
                        <TextInput
                          style={styles.ticketsTableInput}
                          value={ticket.reportDate}
                          onChangeText={(text) => {
                            const updated = tickets.map(t => t.id === ticket.id ? {...t, reportDate: text} : t);
                            setTickets(updated);
                            if (selectedCustomerId && Platform.OS === 'web' && typeof window !== 'undefined') {
                              localStorage.setItem(`bk-tickets-${selectedCustomerId}`, JSON.stringify(updated));
                            }
                          }}
                          placeholder="Report Date"
                          placeholderTextColor={COLORS.muted}
                        />
                      </View>
                      <View style={[styles.ticketsTableCell, {width: 100}]}>
                        <TextInput
                          style={styles.ticketsTableInput}
                          value={ticket.ticketType}
                          onChangeText={(text) => {
                            const updated = tickets.map(t => t.id === ticket.id ? {...t, ticketType: text} : t);
                            setTickets(updated);
                            if (selectedCustomerId && Platform.OS === 'web' && typeof window !== 'undefined') {
                              localStorage.setItem(`bk-tickets-${selectedCustomerId}`, JSON.stringify(updated));
                            }
                          }}
                          placeholder="Ticket Type"
                          placeholderTextColor={COLORS.muted}
                        />
                      </View>
                      <View style={[styles.ticketsTableCell, {width: 100}]}>
                        <TextInput
                          style={styles.ticketsTableInput}
                          value={ticket.module}
                          onChangeText={(text) => {
                            const updated = tickets.map(t => t.id === ticket.id ? {...t, module: text} : t);
                            setTickets(updated);
                            if (selectedCustomerId && Platform.OS === 'web' && typeof window !== 'undefined') {
                              localStorage.setItem(`bk-tickets-${selectedCustomerId}`, JSON.stringify(updated));
                            }
                          }}
                          placeholder="Module"
                          placeholderTextColor={COLORS.muted}
                        />
                      </View>
                      <View style={[styles.ticketsTableCell, {width: 100}]}>
                        <TextInput
                          style={styles.ticketsTableInput}
                          value={ticket.ticketPriority}
                          onChangeText={(text) => {
                            const updated = tickets.map(t => t.id === ticket.id ? {...t, ticketPriority: text} : t);
                            setTickets(updated);
                            if (selectedCustomerId && Platform.OS === 'web' && typeof window !== 'undefined') {
                              localStorage.setItem(`bk-tickets-${selectedCustomerId}`, JSON.stringify(updated));
                            }
                          }}
                          placeholder="Priority"
                          placeholderTextColor={COLORS.muted}
                        />
                      </View>
                      <View style={[styles.ticketsTableCell, {width: 120}]}>
                        <TextInput
                          style={styles.ticketsTableInput}
                          value={ticket.callDesc}
                          onChangeText={(text) => {
                            const updated = tickets.map(t => t.id === ticket.id ? {...t, callDesc: text} : t);
                            setTickets(updated);
                            if (selectedCustomerId && Platform.OS === 'web' && typeof window !== 'undefined') {
                              localStorage.setItem(`bk-tickets-${selectedCustomerId}`, JSON.stringify(updated));
                            }
                          }}
                          placeholder="Call Desc"
                          placeholderTextColor={COLORS.muted}
                          multiline
                        />
                      </View>
                      <View style={[styles.ticketsTableCell, {width: 120}]}>
                        <TextInput
                          style={styles.ticketsTableInput}
                          value={ticket.clientName}
                          onChangeText={(text) => {
                            const updated = tickets.map(t => t.id === ticket.id ? {...t, clientName: text} : t);
                            setTickets(updated);
                            if (selectedCustomerId && Platform.OS === 'web' && typeof window !== 'undefined') {
                              localStorage.setItem(`bk-tickets-${selectedCustomerId}`, JSON.stringify(updated));
                            }
                          }}
                          placeholder="Client Name"
                          placeholderTextColor={COLORS.muted}
                        />
                      </View>
                      <View style={[styles.ticketsTableCell, {width: 100}]}>
                        <TextInput
                          style={styles.ticketsTableInput}
                          value={ticket.ticketStatus}
                          onChangeText={(text) => {
                            const updated = tickets.map(t => t.id === ticket.id ? {...t, ticketStatus: text} : t);
                            setTickets(updated);
                            if (selectedCustomerId && Platform.OS === 'web' && typeof window !== 'undefined') {
                              localStorage.setItem(`bk-tickets-${selectedCustomerId}`, JSON.stringify(updated));
                            }
                          }}
                          placeholder="Status"
                          placeholderTextColor={COLORS.muted}
                        />
                      </View>
                      <View style={[styles.ticketsTableCell, {width: 100}]}>
                        <TextInput
                          style={styles.ticketsTableInput}
                          value={ticket.entryBy}
                          onChangeText={(text) => {
                            const updated = tickets.map(t => t.id === ticket.id ? {...t, entryBy: text} : t);
                            setTickets(updated);
                            if (selectedCustomerId && Platform.OS === 'web' && typeof window !== 'undefined') {
                              localStorage.setItem(`bk-tickets-${selectedCustomerId}`, JSON.stringify(updated));
                            }
                          }}
                          placeholder="Entry By"
                          placeholderTextColor={COLORS.muted}
                        />
                      </View>
                      <View style={[styles.ticketsTableCell, {width: 100}]}>
                        <TextInput
                          style={styles.ticketsTableInput}
                          value={ticket.currOwner}
                          onChangeText={(text) => {
                            const updated = tickets.map(t => t.id === ticket.id ? {...t, currOwner: text} : t);
                            setTickets(updated);
                            if (selectedCustomerId && Platform.OS === 'web' && typeof window !== 'undefined') {
                              localStorage.setItem(`bk-tickets-${selectedCustomerId}`, JSON.stringify(updated));
                            }
                          }}
                          placeholder="Curr Owner"
                          placeholderTextColor={COLORS.muted}
                        />
                      </View>
                      <View style={[styles.ticketsTableCell, {width: 100}]}>
                        <TextInput
                          style={styles.ticketsTableInput}
                          value={ticket.targetDate}
                          onChangeText={(text) => {
                            const updated = tickets.map(t => t.id === ticket.id ? {...t, targetDate: text} : t);
                            setTickets(updated);
                            if (selectedCustomerId && Platform.OS === 'web' && typeof window !== 'undefined') {
                              localStorage.setItem(`bk-tickets-${selectedCustomerId}`, JSON.stringify(updated));
                            }
                          }}
                          placeholder="Target Date"
                          placeholderTextColor={COLORS.muted}
                        />
                      </View>
                      <View style={[styles.ticketsTableCell, {width: 110}]}>
                        <TextInput
                          style={styles.ticketsTableInput}
                          value={ticket.clientTargetDate}
                          onChangeText={(text) => {
                            const updated = tickets.map(t => t.id === ticket.id ? {...t, clientTargetDate: text} : t);
                            setTickets(updated);
                            if (selectedCustomerId && Platform.OS === 'web' && typeof window !== 'undefined') {
                              localStorage.setItem(`bk-tickets-${selectedCustomerId}`, JSON.stringify(updated));
                            }
                          }}
                          placeholder="Client Target Date"
                          placeholderTextColor={COLORS.muted}
                        />
                      </View>
                      <View style={[styles.ticketsTableCell, {width: 100}]}>
                        <TextInput
                          style={styles.ticketsTableInput}
                          value={ticket.entryDate}
                          onChangeText={(text) => {
                            const updated = tickets.map(t => t.id === ticket.id ? {...t, entryDate: text} : t);
                            setTickets(updated);
                            if (selectedCustomerId && Platform.OS === 'web' && typeof window !== 'undefined') {
                              localStorage.setItem(`bk-tickets-${selectedCustomerId}`, JSON.stringify(updated));
                            }
                          }}
                          placeholder="Entry Date"
                          placeholderTextColor={COLORS.muted}
                        />
                      </View>
                      <View style={[styles.ticketsTableCell, {width: 70}]}>
                        <TouchableOpacity
                          style={styles.ticketsDeleteBtn}
                          onPress={() => {
                            const updated = tickets.filter(t => t.id !== ticket.id);
                            setTickets(updated);
                            if (selectedCustomerId && Platform.OS === 'web' && typeof window !== 'undefined') {
                              localStorage.setItem(`bk-tickets-${selectedCustomerId}`, JSON.stringify(updated));
                            }
                          }}>
                          <Text style={styles.ticketsDeleteBtnText}>🗑️</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </View>
                </View>
              </View>

              {/* Add Ticket Button - Right Aligned */}
              <View style={styles.ticketsAddBtnContainer}>
              <TouchableOpacity
                style={styles.ticketsAddBtn}
                onPress={() => {
                  const newTicket: Ticket = {
                    id: Date.now().toString(),
                    ticketNo: '',
                    reportDate: '',
                    ticketType: '',
                    module: '',
                    ticketPriority: '',
                    callDesc: '',
                    clientName: '',
                    ticketStatus: '',
                    entryBy: '',
                    currOwner: '',
                    targetDate: '',
                    clientTargetDate: '',
                    entryDate: '',
                  };
                  const updated = [...tickets, newTicket];
                  setTickets(updated);
                  if (selectedCustomerId && Platform.OS === 'web' && typeof window !== 'undefined') {
                    localStorage.setItem(`bk-tickets-${selectedCustomerId}`, JSON.stringify(updated));
                  }
                }}>
                <Text style={styles.ticketsAddBtnText}>+</Text>
                <Text style={styles.ticketsAddBtnLabel}>Add Ticket</Text>
              </TouchableOpacity>
            </View>

              {/* Close Button */}
              <TouchableOpacity
                style={styles.ticketsCloseBtn}
                onPress={() => {
                  setShowTicketsModal(false);
                  setSelectedCustomerId(null);
                }}>
                <Text style={styles.ticketsCloseBtnText}>Close</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg1,
    flexDirection: 'row',
  },
  sidebar: {
    width: 220,
    padding: 16,
    borderRightWidth: 1,
    borderRightColor: '#374151', // Clean border - no transparency effects
    position: 'relative',
    backgroundColor: COLORS.bg2, // Clean solid dark background
    flexDirection: 'column',
    height: '100%',
    ...Platform.select({
      web: {
        background: COLORS.bg2, // Clean solid dark background
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1), padding 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        flexShrink: 0,
      },
    }),
  },
  sidebarCollapsed: {
    width: 60,
    padding: 8,
    alignItems: 'center',
    ...Platform.select({
      web: {
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1), padding 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      },
    }),
  },
  // Modern Sidebar Toggle Button - Positioned at top navigation area
  sidebarToggle: {
    position: 'absolute',
    top: 80,
    right: -16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
    borderWidth: 1.5,
    borderColor: 'rgba(96,165,250,0.5)',
    ...Platform.select({
      web: {
        background: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)',
        boxShadow: '0 2px 12px rgba(96,165,250,0.4), 0 0 0 1px rgba(255,255,255,0.1) inset',
        cursor: 'pointer',
        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
      },
    }),
  },
  sidebarToggleText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 20,
    ...Platform.select({
      web: {
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
        textShadow: '0 1px 2px rgba(0,0,0,0.2)',
      },
    }),
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  logo: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
        boxShadow: '0 4px 20px rgba(99,102,241,0.4), 0 0 0 1px rgba(255,255,255,0.1) inset',
      },
    }),
  },
  logoText: {
    fontWeight: '800',
    fontSize: 24,
    color: '#fff',
    letterSpacing: 1,
  },
  brandTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 0.8,
    textAlign: 'center',
    flex: 1,
    ...Platform.select({
      web: {
        textShadow: '0 2px 8px rgba(99,102,241,0.3)',
      },
    }),
  },
  brandTextContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandSub: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
    textAlign: 'center',
  },
  nav: {
    gap: 8,
    marginBottom: 32,
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    paddingHorizontal: 12,
    borderRadius: 6,
    gap: 8,
    position: 'relative',
    marginBottom: 2,
    ...Platform.select({
      web: {
        transition: 'all 0.2s ease',
        cursor: 'pointer',
      },
    }),
  },
  navActive: {
    backgroundColor: COLORS.accent,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    ...Platform.select({
      web: {
        background: 'linear-gradient(135deg, rgba(99,102,241,0.25) 0%, rgba(139,92,246,0.2) 100%)',
        boxShadow: '0 4px 20px rgba(99,102,241,0.3), inset 0 1px 0 rgba(255,255,255,0.15), 0 0 0 1px rgba(99,102,241,0.2)',
        transform: 'translateX(4px)',
      },
    }),
  },
  navBtnCollapsed: {
    justifyContent: 'center',
    padding: 10,
    width: '100%',
  },
  navIconContainer: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: 'rgba(99,102,241,0.15)',
    borderWidth: 2,
    borderColor: 'rgba(99,102,241,0.25)',
    ...Platform.select({
      web: {
        transition: 'all 0.25s ease',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
      },
    }),
  },
  navIcon: {
    fontSize: 19,
    fontWeight: '800',
    lineHeight: 24,
  },
  navText: {
    color: COLORS.muted,
    fontWeight: '500',
    fontSize: 13,
    flex: 1,
    letterSpacing: 0,
    marginLeft: 8,
  },
  navTextActive: {
    color: COLORS.white,
    fontWeight: '700',
  },
  navIndicator: {
    position: 'absolute',
    right: 14,
    width: 4,
    height: 20,
    borderRadius: 2,
    backgroundColor: COLORS.blue,
    ...Platform.select({
      web: {
        boxShadow: '0 0 8px rgba(96,165,250,0.6)',
      },
    }),
  },
  sidebarFooter: {
    marginTop: 'auto',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 8,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  userInfoText: {
    flex: 1,
    minWidth: 100,
  },
  userNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.purple,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 12px rgba(167,139,250,0.3)',
      },
    }),
  },
  userAvatarText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 18,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  userLabel: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 2,
  },
  userName: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  envInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(34,197,94,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.2)',
  },
  envDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#22c55e',
    ...Platform.select({
      web: {
        boxShadow: '0 0 8px rgba(34,197,94,0.6)',
      },
    }),
  },
  envText: {
    fontSize: 12,
    color: '#86efac',
    fontWeight: '500',
  },
  logoutBtn: {
    marginTop: 16,
    padding: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(239,68,68,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.3)',
    alignItems: 'center',
    ...Platform.select({
      web: {
        transition: 'all 0.3s ease',
        cursor: 'pointer',
      },
    }),
  },
  logoutBtnText: {
    color: '#fca5a5',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  mainContent: {
    flex: 1,
    padding: 16,
    paddingHorizontal: 20,
    backgroundColor: COLORS.bg1, // Clean solid dark background - no patterns
    width: '100%',
    minWidth: 0,
    ...Platform.select({
      web: {
        transition: 'margin-left 0.3s ease',
        background: COLORS.bg1, // Clean solid dark background
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      },
    }),
  },
  mainContentExpanded: {
    marginLeft: 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    ...Platform.select({
      web: {
        background: 'transparent',
      },
    }),
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 4,
    letterSpacing: 0,
    ...Platform.select({
      web: {
        color: COLORS.white,
      },
    }),
  },
  headerSubtitle: {
    fontSize: 13,
    color: COLORS.muted,
    fontWeight: '400',
    letterSpacing: 0,
    ...Platform.select({
      web: {
        color: COLORS.muted,
      },
    }),
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  headerUserSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 16,
    borderLeftWidth: 1,
    borderLeftColor: COLORS.border,
  },
  headerUserAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0 2px 8px rgba(37,99,235,0.3)',
      },
    }),
  },
  headerUserAvatarText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
    textTransform: 'uppercase',
  },
  headerUserInfo: {
    flexDirection: 'column',
    gap: 4,
  },
  headerUserName: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '600',
  },
  headerLogoutBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: 'rgba(185,28,28,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(185,28,28,0.3)',
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      },
    }),
  },
  headerLogoutBtnText: {
    color: '#fca5a5',
    fontSize: 11,
    fontWeight: '600',
  },
  sidebarLogoutBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(239,68,68,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 16,
    ...Platform.select({
      web: {
        transition: 'all 0.3s ease',
        cursor: 'pointer',
        boxShadow: '0 2px 8px rgba(239,68,68,0.2)',
      },
    }),
  },
  sidebarLogoutBtnText: {
    color: '#fca5a5',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: COLORS.blue,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(96,165,250,0.3)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      },
    }),
  },
  addBtnIcon: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.25)',
    ...Platform.select({
      web: {
        boxShadow: '0 2px 8px rgba(0,0,0,0.2) inset',
      },
    }),
  },
  addBtnText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 24,
  },
  addBtnLabel: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.8,
    ...Platform.select({
      web: {
        textShadow: '0 1px 3px rgba(0,0,0,0.3)',
      },
    }),
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: COLORS.muted,
    fontSize: 16,
  },
  emptyState: {
    borderRadius: 24,
    padding: 64,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    backgroundColor: COLORS.glass,
    ...Platform.select({
      web: {
        backdropFilter: 'blur(20px)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.1)',
      },
    }),
  },
  emptyIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.blue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
    ...Platform.select({
      web: {
        boxShadow: '0 8px 24px rgba(96,165,250,0.4)',
      },
    }),
  },
  emptyIconText: {
    fontSize: 56,
  },
  emptyTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  emptySubtitle: {
    fontSize: 15,
    color: COLORS.muted,
    textAlign: 'center',
    marginBottom: 40,
    maxWidth: 400,
    lineHeight: 22,
  },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 36,
    paddingVertical: 18,
    borderRadius: 14,
    backgroundColor: COLORS.blue,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(96,165,250,0.4)',
        transition: 'all 0.3s ease',
      },
    }),
  },
  emptyBtnText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
  },
  emptyBtnLabel: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  clientGrid: {
    flex: 1,
  },
  clientGridContent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
  },
  clientCard: {
    width: Platform.OS === 'web' ? 360 : '100%',
    maxWidth: Platform.OS === 'web' ? 'calc(33.333% - 16px)' : '100%',
    minWidth: 320,
    borderRadius: 20,
    padding: 28,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 24,
    ...Platform.select({
      web: {
        backdropFilter: 'blur(20px)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      },
    }),
  },
  clientHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  clientInfo: {
    flex: 1,
  },
  clientName: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 6,
    letterSpacing: 0.3,
  },
  clientContact: {
    fontSize: 14,
    color: COLORS.muted,
    marginBottom: 4,
    fontWeight: '500',
  },
  clientEmail: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '400',
  },
  clientActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(96,165,250,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(96,165,250,0.2)',
    ...Platform.select({
      web: {
        transition: 'all 0.2s ease',
      },
    }),
  },
  actionBtnDanger: {
    backgroundColor: 'rgba(239,68,68,0.15)',
    borderColor: 'rgba(239,68,68,0.2)',
  },
  actionIcon: {
    fontSize: 16,
  },
  healthSection: {
    marginBottom: 20,
  },
  healthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  healthLabel: {
    fontSize: 14,
    color: COLORS.muted,
  },
  healthScore: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.white,
  },
  healthBar: {
    height: 14,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 7,
    overflow: 'hidden',
    marginBottom: 10,
    ...Platform.select({
      web: {
        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.2)',
      },
    }),
  },
  healthBarFill: {
    height: '100%',
    borderRadius: 7,
    ...Platform.select({
      web: {
        boxShadow: '0 0 12px var(--from)',
        transition: 'width 0.5s ease',
      },
    }),
  },
  healthBadge: {
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(96,165,250,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(96,165,250,0.2)',
  },
  healthBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  clientDetails: {
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
  },
  detailValueDanger: {
    color: '#fca5a5',
  },
  detailValueWarn: {
    color: '#fde047',
  },
  paymentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  paymentBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    ...Platform.select({
      web: {
        backdropFilter: 'blur(8px)',
      },
    }),
  },
  modalContent: {
    width: '100%',
    maxWidth: 700,
    maxHeight: '90%',
    borderRadius: 24,
    padding: 40,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    backgroundColor: 'rgba(7,16,40,0.95)',
    ...Platform.select({
      web: {
        backdropFilter: 'blur(30px)',
        boxShadow: '0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
      },
    }),
  },
  modalTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 32,
    letterSpacing: 0.5,
    ...Platform.select({
      web: {
        background: 'linear-gradient(135deg, #ffffff 0%, #60a5fa 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
      },
    }),
  },
  formScroll: {
    maxHeight: 400,
  },
  formGroup: {
    marginBottom: 20,
  },
  formGroupHalf: {
    flex: 1,
  },
  formRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.white,
    marginBottom: 8,
  },
  formInput: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.glass,
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '500',
    ...Platform.select({
      web: {
        backdropFilter: 'blur(10px)',
        transition: 'all 0.3s ease',
      },
    }),
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  sliderValue: {
    fontSize: 12,
    color: COLORS.muted,
    minWidth: 30,
  },
  sliderTrack: {
    flex: 1,
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 5,
    overflow: 'hidden',
    ...Platform.select({
      web: {
        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.2)',
      },
    }),
  },
  sliderFill: {
    height: '100%',
    backgroundColor: COLORS.blue,
    borderRadius: 5,
    ...Platform.select({
      web: {
        boxShadow: '0 0 8px rgba(96,165,250,0.5)',
      },
    }),
  },
  sliderButtons: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
    marginTop: 8,
  },
  sliderBtn: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    ...Platform.select({
      web: {
        transition: 'all 0.2s ease',
      },
    }),
  },
  sliderBtnText: {
    fontSize: 13,
    color: COLORS.white,
    fontWeight: '600',
  },
  selectContainer: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  selectOption: {
    flex: 1,
    minWidth: 80,
    padding: 12,
    borderRadius: 10,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    ...Platform.select({
      web: {
        transition: 'all 0.2s ease',
      },
    }),
  },
  selectOptionActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.borderLight,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 12px rgba(96,165,250,0.2)',
      },
    }),
  },
  selectOptionText: {
    fontSize: 13,
    color: COLORS.muted,
    fontWeight: '500',
  },
  selectOptionTextActive: {
    color: COLORS.white,
    fontWeight: '600',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  modalBtnPrimary: {
    flex: 1,
    padding: 16,
    borderRadius: 14,
    backgroundColor: COLORS.blue,
    alignItems: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(96,165,250,0.3)',
        transition: 'all 0.3s ease',
      },
    }),
  },
  modalBtnPrimaryText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  modalBtnSecondary: {
    paddingHorizontal: 28,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    ...Platform.select({
      web: {
        transition: 'all 0.3s ease',
      },
    }),
  },
  modalBtnSecondaryText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  // Adoption Tracker Styles
  adoptionContainer: {
    flex: 1,
    width: '100%',
    minWidth: 0,
    ...Platform.select({
      web: {
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      },
    }),
  },
  adoptionContainerContent: {
    width: '100%',
    ...Platform.select({
      web: {
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
      },
    }),
  },
  adoptionDashboard: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 32,
    flexWrap: 'wrap',
  },
  // ENTERPRISE METRIC CARD - Solid dark background, stronger borders
  adoptionCard: {
    flex: 1,
    minWidth: 180,
    padding: 24,
    borderRadius: 12,
    backgroundColor: COLORS.bg2, // Solid dark surface
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
        transition: 'all 0.3s ease',
      },
    }),
  },
  // ENTERPRISE COLORED CARDS - Very bright left border accent
  adoptionCardGreen: {
    borderLeftWidth: 4,
    borderLeftColor: 'rgba(16,185,129,1)', // Very bright green left border
    backgroundColor: COLORS.bg2, // Solid dark
  },
  adoptionCardYellow: {
    borderLeftWidth: 4,
    borderLeftColor: 'rgba(251,191,36,1)', // Very bright yellow left border
    backgroundColor: COLORS.bg2, // Solid dark
  },
  adoptionCardRed: {
    borderLeftWidth: 4,
    borderLeftColor: 'rgba(248,113,113,1)', // Very bright red left border
    backgroundColor: COLORS.bg2, // Solid dark
  },
  adoptionCardLabel: {
    fontSize: 14,
    color: COLORS.muted,
    fontWeight: '500',
    marginBottom: 8,
  },
  adoptionCardValue: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 1,
  },
  // ENTERPRISE TABLE STYLING - Solid backgrounds, better contrast
  adoptionTableWrapper: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#374151',
    backgroundColor: 'rgba(17,24,39,0.4)', // Transparent table wrapper
    width: '100%',
    flex: 1,
    ...Platform.select({
      web: {
        borderCollapse: 'collapse',
        backgroundColor: 'rgba(17,24,39,0.4)',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
      },
    }),
  },
  adoptionTableScrollView: {
    flex: 1,
    width: '100%',
    minWidth: 0,
    ...Platform.select({
      web: {
        overflowX: 'auto',
        overflowY: 'hidden',
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgba(96,165,250,0.7) rgba(17,24,39,0.5)',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        display: 'flex',
      },
    }),
  },
  adoptionTableHeader: {
    flexDirection: 'row',
    backgroundColor: 'rgba(31,41,55,0.45)', // Transparent table header
    borderBottomWidth: 2,
    borderBottomColor: '#4b5563',
  },
  adoptionTableHeaderCell: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRightWidth: 1,
    borderRightColor: '#4b5563',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'column',
    ...Platform.select({
      web: {
        whiteSpace: 'nowrap',
        borderRight: '1px solid #4b5563',
      },
    }),
  },
  adoptionTableHeaderText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    textAlign: 'center',
    ...Platform.select({
      web: {
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
        whiteSpace: 'nowrap',
      },
    }),
  },
  // Search and button row - parallel layout
  tableSearchAndButtonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8, // Very little space before table
    marginTop: 0,
  },
  // Search container above table
  tableSearchContainer: {
    flex: 1,
    marginBottom: 0,
    marginTop: 0,
  },
  // Search input above table - Full width
  tableSearchInputAbove: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: COLORS.border,
    fontSize: 14,
    color: COLORS.white,
    flex: 1,
    ...Platform.select({
      web: {
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
        width: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
      },
    }),
  },
  // Search input in table header (deprecated - keeping for compatibility)
  tableSearchInput: {
    marginTop: 6,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: COLORS.border,
    fontSize: 12,
    color: COLORS.white,
    alignSelf: 'stretch',
    ...Platform.select({
      web: {
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
        width: '100%',
        boxSizing: 'border-box',
      },
    }),
  },
  adoptionTableRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(17,24,39,0.35)', // Transparent table row
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
    alignItems: 'center',
    minHeight: 32, // Reduced for density - 10-12 rows visible
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(17,24,39,0.35)',
      },
    }),
  },
  // ENTERPRISE ROW COLORS - Very subtle monitoring colors (not alarming)
  adoptionTableRowGreen: {
    backgroundColor: 'rgba(16,185,129,0.15)', // Subtle confidence
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(16,185,129,0.15)',
      },
    }),
  },
  adoptionTableRowYellow: {
    backgroundColor: 'rgba(251,191,36,0.12)', // Warning, not danger
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(251,191,36,0.12)',
      },
    }),
  },
  adoptionTableRowRed: {
    backgroundColor: 'rgba(248,113,113,0.15)', // Visible but not alarming
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(248,113,113,0.15)',
      },
    }),
  },
  adoptionTableRowLast: {
    borderBottomWidth: 0,
  },
  adoptionTableCell: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRightWidth: 0, // No cell borders - only row bottom border
    alignItems: 'center',
    justifyContent: 'center', // Center-align all columns
    minHeight: 32, // Reduced for density
    backgroundColor: 'transparent', // No cell background - let row color show through
    ...Platform.select({
      web: {
        whiteSpace: 'nowrap',
        fontSize: '13px',
        backgroundColor: 'transparent',
      },
    }),
  },
  // Numeric cell alignment (center-align for numbers)
  adoptionTableCellNumeric: {
    justifyContent: 'center', // Center-align numeric columns
  },
  adoptionTableInput: {
    width: '100%',
    padding: 6,
    borderRadius: 0,
    borderWidth: 0, // No border - clean cell appearance
    backgroundColor: 'transparent',
    color: COLORS.white,
    fontSize: 13,
    textAlign: 'center', // Center-align all columns
    fontWeight: '400',
    ...Platform.select({
      web: {
        border: 'none',
      },
    }),
  },
  // Text column alignment (Customer Name, etc.)
  adoptionTableCellText: {
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  adoptionTableValue: {
    fontSize: 13,
    fontWeight: '400',
    color: COLORS.white,
    textAlign: 'center', // Center-align all values
  },
  adoptionSelectContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  adoptionSelectOption: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: COLORS.border,
    minWidth: 40,
    alignItems: 'center',
    ...Platform.select({
      web: {
        transition: 'all 0.2s ease',
      },
    }),
  },
  adoptionSelectOptionActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.borderLight,
  },
  adoptionSelectText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.muted,
  },
  adoptionSelectTextActive: {
    color: COLORS.white,
  },
  adoptionColorBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  // ENTERPRISE STATUS COLORS - Very bright and vibrant
  adoptionGreen: {
    backgroundColor: 'rgba(16,185,129,0.4)', // Very bright emerald green
    borderColor: 'rgba(16,185,129,0.7)',
  },
  adoptionYellow: {
    backgroundColor: 'rgba(251,191,36,0.4)', // Very bright amber/yellow
    borderColor: 'rgba(251,191,36,0.7)',
  },
  adoptionRed: {
    backgroundColor: 'rgba(248,113,113,0.4)', // Very bright red
    borderColor: 'rgba(248,113,113,0.7)',
  },
  adoptionColorText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  adoptionActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: 'rgba(239,68,68,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        transition: 'all 0.2s ease',
      },
    }),
  },
  adoptionActionIcon: {
    fontSize: 16,
  },
  adoptionButtonContainer: {
    alignItems: 'flex-end',
    marginBottom: 20,
    marginTop: 0,
  },
  adoptionAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.blue,
    marginTop: 0,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(96,165,250,0.3)',
        transition: 'all 0.3s ease',
      },
    }),
  },
  adoptionAddBtnText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
  adoptionAddBtnLabel: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  // Usage Tracker Styles
  usageContainer: {
    flex: 1,
    width: '100%',
    minWidth: 0,
    ...Platform.select({
      web: {
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      },
    }),
  },
  usageContainerContent: {
    width: '100%',
    ...Platform.select({
      web: {
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
      },
    }),
  },
  usageDashboard: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 32,
    flexWrap: 'wrap',
  },
  usageCard: {
    flex: 1,
    minWidth: 180,
    padding: 24,
    borderRadius: 12,
    backgroundColor: COLORS.bg2, // Solid dark surface - consistent with other cards
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
        transition: 'all 0.3s ease',
      },
    }),
  },
  // ENTERPRISE COLORED CARDS - Very bright left border accent
  usageCardGreen: {
    borderLeftWidth: 4,
    borderLeftColor: 'rgba(16,185,129,1)', // Very bright green left border
    backgroundColor: COLORS.bg2, // Solid dark
  },
  usageCardYellow: {
    borderLeftWidth: 4,
    borderLeftColor: 'rgba(251,191,36,1)', // Very bright yellow left border
    backgroundColor: COLORS.bg2, // Solid dark
  },
  usageCardRed: {
    borderLeftWidth: 4,
    borderLeftColor: 'rgba(248,113,113,1)', // Very bright red left border
    backgroundColor: COLORS.bg2, // Solid dark
  },
  usageCardLabel: {
    fontSize: 14,
    color: COLORS.muted,
    fontWeight: '500',
    marginBottom: 8,
  },
  usageCardValue: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 1,
  },
  usageTableWrapper: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#374151',
    backgroundColor: COLORS.bg2, // Solid dark surface
    width: '100%',
    flex: 1,
    minWidth: 0,
    ...Platform.select({
      web: {
        borderCollapse: 'collapse',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
      },
    }),
  },
  usageTableScrollView: {
    flex: 1,
    width: '100%',
    minWidth: 0,
    ...Platform.select({
      web: {
        overflowX: 'auto',
        overflowY: 'hidden',
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgba(96,165,250,0.5) rgba(17,24,39,0.3)',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        display: 'flex',
      },
    }),
  },
  usageTableHeader: {
    flexDirection: 'row',
    backgroundColor: 'rgba(31,41,55,0.45)', // Transparent table header
    borderBottomWidth: 2,
    borderBottomColor: '#4b5563',
  },
  usageTableHeaderCell: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRightWidth: 1,
    borderRightColor: '#4b5563',
    alignItems: 'stretch',
    justifyContent: 'center',
    flexDirection: 'column',
    ...Platform.select({
      web: {
        whiteSpace: 'nowrap',
        borderRight: '1px solid #4b5563',
      },
    }),
  },
  usageTableHeaderText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    textAlign: 'center',
    ...Platform.select({
      web: {
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
      },
    }),
  },
  usageTableRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(17,24,39,0.35)', // Transparent table row
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
    alignItems: 'center',
    minHeight: 32, // Reduced for density - 10-12 rows visible
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(17,24,39,0.35)',
      },
    }),
  },
  // ENTERPRISE ROW COLORS - Very bright and less transparent
  usageTableRowGreen: {
    backgroundColor: 'rgba(16,185,129,0.15)', // Subtle confidence
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(16,185,129,0.15)',
      },
    }),
  },
  usageTableRowYellow: {
    backgroundColor: 'rgba(251,191,36,0.12)', // Warning, not danger
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(251,191,36,0.12)',
      },
    }),
  },
  usageTableRowRed: {
    backgroundColor: 'rgba(248,113,113,0.15)', // Visible but not alarming
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(248,113,113,0.15)',
      },
    }),
  },
  usageTableRowLast: {
    borderBottomWidth: 0,
  },
  usageTableCell: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRightWidth: 0, // No cell borders - only row bottom border
    alignItems: 'center',
    justifyContent: 'center', // Center-align all columns
    minHeight: 32, // Reduced for density
    backgroundColor: 'transparent', // No cell background - let row color show through
    ...Platform.select({
      web: {
        whiteSpace: 'nowrap',
        fontSize: '13px',
        backgroundColor: 'transparent',
      },
    }),
  },
  // Numeric cell alignment (center-align for numbers)
  usageTableCellNumeric: {
    justifyContent: 'center', // Center-align numeric columns
  },
  // Text column alignment (Customer Name, etc.)
  usageTableCellText: {
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  usageTableInput: {
    width: '100%',
    padding: 6,
    borderRadius: 0,
    borderWidth: 0, // No border - clean cell appearance
    backgroundColor: 'transparent',
    color: COLORS.white,
    fontSize: 13,
    textAlign: 'center', // Center-align all columns
    fontWeight: '400',
    ...Platform.select({
      web: {
        border: 'none',
      },
    }),
  },
  usageTableValue: {
    fontSize: 13,
    fontWeight: '400',
    color: COLORS.white,
    textAlign: 'center', // Center-align all values
  },
  usageSelectContainer: {
    flexDirection: 'row',
    gap: 4,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  usageSelectOption: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: COLORS.border,
    minWidth: 60,
    alignItems: 'center',
    ...Platform.select({
      web: {
        transition: 'all 0.2s ease',
      },
    }),
  },
  usageSelectOptionActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.borderLight,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 12px rgba(96,165,250,0.2)',
      },
    }),
  },
  usageSelect: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: COLORS.border,
    width: '100%',
    ...Platform.select({
      web: {
        cursor: 'pointer',
      },
    }),
  },
  usageSelectText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  usageSelectIcon: {
    color: COLORS.white,
    fontSize: 10,
    marginLeft: 8,
  },
  usageSelectTextOld: {
    fontSize: 11,
    color: COLORS.muted,
    fontWeight: '500',
  },
  usageSelectTextActive: {
    color: COLORS.white,
    fontWeight: '600',
  },
  usageStatusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  // ENTERPRISE STATUS COLORS - Very bright and vibrant
  usageGreen: {
    backgroundColor: 'rgba(16,185,129,0.4)', // Very bright emerald green
    borderColor: 'rgba(16,185,129,0.7)',
  },
  usageYellow: {
    backgroundColor: 'rgba(251,191,36,0.4)', // Very bright amber/yellow
    borderColor: 'rgba(251,191,36,0.7)',
  },
  usageRed: {
    backgroundColor: 'rgba(248,113,113,0.4)', // Very bright red
    borderColor: 'rgba(248,113,113,0.7)',
  },
  usageStatusText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  usageModalContent: {
    backgroundColor: COLORS.bg3,
    borderRadius: 16,
    padding: 24,
    width: 280,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...Platform.select({
      web: {
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
      },
    }),
  },
  usageModalTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
  },
  usageModalOption: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: 'rgba(96,165,250,0.1)',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      },
    }),
  },
  usageModalOptionText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  usageModalCancel: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: 'rgba(239,68,68,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.3)',
    marginTop: 10,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      },
    }),
  },
  usageModalCancelText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  usageActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: 'rgba(239,68,68,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        transition: 'all 0.2s ease',
      },
    }),
  },
  usageActionIcon: {
    fontSize: 16,
  },
  usageButtonContainer: {
    alignItems: 'flex-end',
    marginBottom: 20,
    marginTop: 0,
  },
  usageAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.blue,
    marginTop: 0,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(96,165,250,0.3)',
        transition: 'all 0.3s ease',
      },
    }),
  },
  usageAddBtnText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
  usageAddBtnLabel: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  // Issue Tracker Styles
  issueContainer: {
    flex: 1,
    width: '100%',
    ...Platform.select({
      web: {
        width: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
      },
    }),
  },
  issueTableWrapper: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#374151',
    backgroundColor: 'rgba(17,24,39,0.4)', // Transparent table wrapper
    width: '100%',
    flex: 1,
    ...Platform.select({
      web: {
        borderCollapse: 'collapse',
        backgroundColor: 'rgba(17,24,39,0.4)',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
      },
    }),
  },
  issueTableScrollView: {
    flex: 1,
    width: '100%',
    minWidth: 0,
    ...Platform.select({
      web: {
        overflowX: 'auto',
        overflowY: 'hidden',
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgba(96,165,250,0.7) rgba(17,24,39,0.5)',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        display: 'flex',
      },
    }),
  },
  issueTableHeader: {
    flexDirection: 'row',
    backgroundColor: 'rgba(31,41,55,0.45)', // Transparent table header
    borderBottomWidth: 2,
    borderBottomColor: '#4b5563',
  },
  issueTableHeaderCell: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRightWidth: 1,
    borderRightColor: '#4b5563',
    alignItems: 'stretch',
    justifyContent: 'center',
    flexDirection: 'column',
    ...Platform.select({
      web: {
        whiteSpace: 'nowrap',
        borderRight: '1px solid #4b5563',
      },
    }),
  },
  issueTableHeaderText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    textAlign: 'center',
    ...Platform.select({
      web: {
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
        whiteSpace: 'nowrap',
      },
    }),
  },
  issueTableRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(17,24,39,0.35)', // Transparent table row
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
    alignItems: 'center',
    minHeight: 32, // Reduced for density - 10-12 rows visible
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(17,24,39,0.35)',
      },
    }),
  },
  // ENTERPRISE ROW COLORS - Very bright and less transparent
  issueTableRowGreen: {
    backgroundColor: 'rgba(16,185,129,0.15)', // Subtle confidence
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(16,185,129,0.15)',
      },
    }),
  },
  issueTableRowYellow: {
    backgroundColor: 'rgba(251,191,36,0.12)', // Warning, not danger
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(251,191,36,0.12)',
      },
    }),
  },
  issueTableRowRed: {
    backgroundColor: 'rgba(248,113,113,0.15)', // Visible but not alarming
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(248,113,113,0.15)',
      },
    }),
  },
  issueTableRowLast: {
    borderBottomWidth: 0,
  },
  issueTableCell: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRightWidth: 0, // No cell borders - only row bottom border
    alignItems: 'center',
    justifyContent: 'center', // Center-align all columns
    minHeight: 32, // Reduced for density
    backgroundColor: 'transparent', // No cell background - let row color show through
    ...Platform.select({
      web: {
        whiteSpace: 'nowrap',
        fontSize: '13px',
        backgroundColor: 'transparent',
      },
    }),
  },
  // Numeric cell alignment (center-align for numbers)
  issueTableCellNumeric: {
    justifyContent: 'center', // Center-align numeric columns
  },
  // Text column alignment (Customer Name, etc.)
  issueTableCellText: {
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  issueTableInput: {
    width: '100%',
    padding: 6,
    borderRadius: 0,
    borderWidth: 0, // No border - clean cell appearance
    backgroundColor: 'transparent',
    color: COLORS.white,
    fontSize: 13,
    textAlign: 'center', // Center-align all columns
    fontWeight: '400',
    ...Platform.select({
      web: {
        border: 'none',
      },
    }),
  },
  issueTableValue: {
    fontSize: 13,
    fontWeight: '400',
    color: COLORS.white,
    textAlign: 'center', // Center-align all values
  },
  issueScoreBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    minWidth: 80,
    alignItems: 'center',
  },
  // ENTERPRISE STATUS COLORS - Darker, richer, more confident
  issueGreen: {
    backgroundColor: 'rgba(22,163,74,0.25)', // Deeper emerald/forest green
    borderColor: 'rgba(22,163,74,0.5)',
  },
  issueYellow: {
    backgroundColor: 'rgba(202,138,4,0.25)', // Darker amber/mustard
    borderColor: 'rgba(202,138,4,0.5)',
  },
  issueRed: {
    backgroundColor: 'rgba(185,28,28,0.25)', // Deep crimson/maroon
    borderColor: 'rgba(185,28,28,0.5)',
  },
  issueScoreText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  issueActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: 'rgba(239,68,68,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        transition: 'all 0.2s ease',
      },
    }),
  },
  issueActionIcon: {
    fontSize: 16,
  },
  issueViewTicketsBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(96,165,250,0.2)',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      },
    }),
  },
  issueViewTicketsBtnText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  issueActionButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 0,
    marginTop: 0,
  },
  issueTicketToolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(96,165,250,0.2)',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        boxShadow: '0 4px 16px rgba(96,165,250,0.3)',
      },
    }),
  },
  issueTicketToolIcon: {
    fontSize: 18,
  },
  issueTicketToolText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  issueAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.blue,
    marginTop: 0,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(96,165,250,0.3)',
        transition: 'all 0.3s ease',
      },
    }),
  },
  issueAddBtnText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
  issueAddBtnLabel: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  issueEmptyState: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  issueEmptyText: {
    color: COLORS.muted,
    fontSize: 16,
    fontWeight: '500',
  },
  // CR Tracker Styles
  crContainer: {
    flex: 1,
    width: '100%',
    minWidth: 0,
    ...Platform.select({
      web: {
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      },
    }),
  },
  crContainerContent: {
    width: '100%',
    ...Platform.select({
      web: {
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
      },
    }),
  },
  crTableWrapper: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: 'rgba(15,23,42,0.4)', // Very transparent to show watermark
    width: '100%',
    flex: 1,
    ...Platform.select({
      web: {
        borderCollapse: 'collapse',
        backgroundColor: 'rgba(15,23,42,0.4)',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
      },
    }),
  },
  crTableScrollView: {
    flex: 1,
    width: '100%',
    minWidth: 0,
    ...Platform.select({
      web: {
        overflowX: 'auto',
        overflowY: 'hidden',
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgba(96,165,250,0.7) rgba(17,24,39,0.5)',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        display: 'flex',
      },
    }),
  },
  crTableHeader: {
    flexDirection: 'row',
    backgroundColor: 'rgba(31,41,55,0.45)', // Transparent table header
    borderBottomWidth: 2,
    borderBottomColor: '#4b5563',
  },
  crTableHeaderCell: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRightWidth: 1,
    borderRightColor: '#4b5563',
    alignItems: 'stretch',
    justifyContent: 'center',
    flexDirection: 'column',
    ...Platform.select({
      web: {
        whiteSpace: 'nowrap',
        borderRight: '1px solid #4b5563',
      },
    }),
  },
  crTableHeaderText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    textAlign: 'center',
    ...Platform.select({
      web: {
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
        whiteSpace: 'nowrap',
      },
    }),
  },
  crTableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
    backgroundColor: 'rgba(15,23,42,0.35)', // Transparent table row
    alignItems: 'center',
    minHeight: 32, // Reduced for density - 10-12 rows visible
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(15,23,42,0.35)',
      },
    }),
  },
  // ENTERPRISE ROW COLORS - Very bright and less transparent
  crTableRowGreen: {
    backgroundColor: 'rgba(16,185,129,0.15)', // Subtle confidence
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(16,185,129,0.15)',
      },
    }),
  },
  crTableRowYellow: {
    backgroundColor: 'rgba(251,191,36,0.12)', // Warning, not danger
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(251,191,36,0.12)',
      },
    }),
  },
  crTableRowRed: {
    backgroundColor: 'rgba(248,113,113,0.15)', // Visible but not alarming
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(248,113,113,0.15)',
      },
    }),
  },
  crTableRowLast: {
    borderBottomWidth: 0,
  },
  crTableCell: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRightWidth: 0, // No cell borders - only row bottom border
    alignItems: 'center',
    justifyContent: 'center', // Center-align all columns
    minHeight: 32, // Reduced for density
    backgroundColor: 'transparent', // No cell background - let row color show through
    ...Platform.select({
      web: {
        whiteSpace: 'nowrap',
        fontSize: '13px',
        backgroundColor: 'transparent',
      },
    }),
  },
  // Numeric cell alignment (center-align for numbers)
  crTableCellNumeric: {
    justifyContent: 'center', // Center-align numeric columns
  },
  // Text column alignment (Customer Name, etc.)
  crTableCellText: {
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  crTableInput: {
    width: '100%',
    padding: 6,
    borderRadius: 0,
    borderWidth: 0, // No border - clean cell appearance
    backgroundColor: 'transparent',
    color: COLORS.white,
    fontSize: 13,
    textAlign: 'center', // Center-align all columns
    fontWeight: '400',
    ...Platform.select({
      web: {
        border: 'none',
      },
    }),
  },
  crTableValue: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '400',
    textAlign: 'center', // Center-align all values
  },
  crScoreBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    minWidth: 80,
    alignItems: 'center',
  },
  crScoreText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  // ENTERPRISE STATUS COLORS - Very bright and vibrant
  crGreen: {
    backgroundColor: 'rgba(16,185,129,0.4)', // Very bright emerald green
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.7)',
  },
  crYellow: {
    backgroundColor: 'rgba(251,191,36,0.4)', // Very bright amber/yellow
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.7)',
  },
  crRed: {
    backgroundColor: 'rgba(248,113,113,0.4)', // Very bright red
    borderWidth: 1,
    borderColor: 'rgba(248,113,113,0.7)',
  },
  crActionBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(239,68,68,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        transition: 'all 0.2s ease',
      },
    }),
  },
  crActionIcon: {
    fontSize: 16,
  },
  crButtonContainer: {
    alignItems: 'flex-end',
    marginBottom: 20,
    marginTop: 0,
  },
  crAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.blue,
    marginTop: 0,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(96,165,250,0.3)',
        transition: 'all 0.3s ease',
      },
    }),
  },
  crAddBtnText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
  crAddBtnLabel: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  crEmptyState: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  crEmptyText: {
    color: COLORS.muted,
    fontSize: 16,
    fontWeight: '500',
  },
  // Payment Tracker Styles
  paymentContainer: {
    flex: 1,
    width: '100%',
    minWidth: 0,
    ...Platform.select({
      web: {
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      },
    }),
  },
  paymentContainerContent: {
    width: '100%',
    ...Platform.select({
      web: {
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
      },
    }),
  },
  paymentTableWrapper: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#374151',
    backgroundColor: 'rgba(17,24,39,0.4)', // Transparent table wrapper
    width: '100%',
    flex: 1,
    minWidth: 0,
    ...Platform.select({
      web: {
        borderCollapse: 'collapse',
        backgroundColor: 'rgba(17,24,39,0.4)',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
      },
    }),
  },
  paymentTableScrollView: {
    flex: 1,
    ...Platform.select({
      web: {
        overflowX: 'scroll', // Force horizontal scrollbar to always show
        overflowY: 'hidden',
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgba(96,165,250,0.7) rgba(17,24,39,0.5)',
      },
    }),
  },
  paymentTableHeader: {
    flexDirection: 'row',
    backgroundColor: 'rgba(31,41,55,0.45)', // Transparent table header
    borderBottomWidth: 2,
    borderBottomColor: '#4b5563',
  },
  paymentTableHeaderCell: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRightWidth: 1,
    borderRightColor: '#4b5563',
    alignItems: 'stretch',
    justifyContent: 'center',
    flexDirection: 'column',
    ...Platform.select({
      web: {
        whiteSpace: 'nowrap',
        borderRight: '1px solid #4b5563',
      },
    }),
  },
  paymentTableHeaderText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    textAlign: 'center',
    ...Platform.select({
      web: {
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
        whiteSpace: 'nowrap',
      },
    }),
  },
  paymentTableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
    backgroundColor: COLORS.bg2, // Solid dark surface - reduced transparency
    alignItems: 'center',
    minHeight: 44,
    ...Platform.select({
      web: {
        backgroundColor: COLORS.bg2,
      },
    }),
  },
  // ENTERPRISE ROW COLORS - Very bright and less transparent
  paymentTableRowGreen: {
    backgroundColor: 'rgba(16,185,129,0.15)', // Subtle confidence
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(16,185,129,0.15)',
      },
    }),
  },
  paymentTableRowYellow: {
    backgroundColor: 'rgba(251,191,36,0.12)', // Warning, not danger
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(251,191,36,0.12)',
      },
    }),
  },
  paymentTableRowRed: {
    backgroundColor: 'rgba(248,113,113,0.15)', // Visible but not alarming
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(248,113,113,0.15)',
      },
    }),
  },
  paymentTableRowLast: {
    borderBottomWidth: 0,
  },
  paymentTableCell: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRightWidth: 0, // No cell borders - only row bottom border
    alignItems: 'center',
    justifyContent: 'center', // Center-align all columns
    minHeight: 32, // Reduced for density
    backgroundColor: 'transparent', // No cell background - let row color show through
    ...Platform.select({
      web: {
        whiteSpace: 'nowrap',
        fontSize: '13px',
        backgroundColor: 'transparent',
      },
    }),
  },
  // Numeric cell alignment (center-align for numbers)
  paymentTableCellNumeric: {
    justifyContent: 'center', // Center-align numeric columns
  },
  // Text column alignment (Customer Name, etc.)
  paymentTableCellText: {
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  paymentTableInput: {
    width: '100%',
    padding: 6,
    borderRadius: 0,
    borderWidth: 0, // No border - clean cell appearance
    backgroundColor: 'transparent',
    color: COLORS.white,
    fontSize: 13,
    textAlign: 'center', // Center-align all columns
    fontWeight: '400',
    ...Platform.select({
      web: {
        border: 'none',
      },
    }),
  },
  paymentTableValue: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '400',
    textAlign: 'center', // Center-align all values
  },
  paymentSelect: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: COLORS.border,
    width: '100%',
    ...Platform.select({
      web: {
        cursor: 'pointer',
      },
    }),
  },
  paymentSelectText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  paymentSelectIcon: {
    color: COLORS.white,
    fontSize: 10,
    marginLeft: 8,
  },
  paymentModalContent: {
    backgroundColor: COLORS.bg3,
    borderRadius: 16,
    padding: 24,
    width: 280,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...Platform.select({
      web: {
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
      },
    }),
  },
  paymentModalTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
  },
  paymentModalOption: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: 'rgba(96,165,250,0.1)',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      },
    }),
  },
  paymentModalOptionText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  paymentModalCancel: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: 'rgba(239,68,68,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.3)',
    marginTop: 10,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      },
    }),
  },
  paymentModalCancelText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  deleteModalContent: {
    backgroundColor: COLORS.bg3,
    borderRadius: 16,
    padding: 24,
    width: 320,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...Platform.select({
      web: {
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
      },
    }),
  },
  deleteModalTitle: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  deleteModalMessage: {
    color: COLORS.muted,
    fontSize: 15,
    marginBottom: 24,
    textAlign: 'center',
  },
  deleteModalActions: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
  },
  deleteModalNoBtn: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      },
    }),
  },
  deleteModalNoText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '600',
  },
  deleteModalYesBtn: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(239,68,68,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.4)',
    alignItems: 'center',
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      },
    }),
  },
  deleteModalYesText: {
    color: '#ef4444',
    fontSize: 15,
    fontWeight: '700',
  },
  ticketsModalContent: {
    backgroundColor: COLORS.bg3,
    borderRadius: 16,
    padding: 24,
    width: '95%',
    maxWidth: 1500, // Fits all columns (total width ~1400px + padding)
    maxHeight: '90%',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...Platform.select({
      web: {
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        overflowY: 'auto',
        overflowX: 'hidden',
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgba(96,165,250,0.5) rgba(17,24,39,0.3)',
      },
    }),
  },
  ticketsModalTitle: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
  },
  ticketsTableVerticalScroll: {
    maxHeight: 500,
    marginBottom: 20,
    ...Platform.select({
      web: {
        overflowY: 'scroll', // Always show vertical scrollbar
        overflowX: 'hidden',
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgba(96,165,250,0.7) rgba(17,24,39,0.5)',
      },
    }),
  },
  ticketsTableWrapper: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.glass,
    ...Platform.select({
      web: {
        overflowX: 'visible',
        overflowY: 'hidden',
      },
    }),
  },
  ticketsTableContainer: {
    width: '100%',
    ...Platform.select({
      web: {
        overflowX: 'visible',
        overflowY: 'visible',
      },
    }),
  },
  ticketsTableHeader: {
    flexDirection: 'row',
    backgroundColor: 'rgba(96,165,250,0.15)',
    borderBottomWidth: 2,
    borderBottomColor: COLORS.borderLight,
  },
  ticketsTableHeaderCell: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRightWidth: 1,
    borderRightColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ticketsTableHeaderText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  ticketsTableRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    alignItems: 'center',
    minHeight: 50,
  },
  ticketsTableCell: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRightWidth: 1,
    borderRightColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  ticketsTableInput: {
    width: '100%',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.white,
    fontSize: 11,
    textAlign: 'center', // Center-align all columns
    ...Platform.select({
      web: {
        outline: 'none',
      },
    }),
  },
  ticketsDeleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: 'rgba(239,68,68,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      },
    }),
  },
  ticketsDeleteBtnText: {
    fontSize: 14,
  },
  ticketsAddBtnContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 12,
    marginTop: 12,
  },
  ticketsAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.blue,
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        boxShadow: '0 4px 16px rgba(96,165,250,0.3)',
      },
    }),
  },
  ticketsAddBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  ticketsAddBtnLabel: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  ticketsCloseBtn: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      },
    }),
  },
  ticketsCloseBtnText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
  },
  paymentColorBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    minWidth: 80,
    alignItems: 'center',
  },
  paymentColorText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  // ENTERPRISE STATUS COLORS - Very bright and vibrant
  paymentGreen: {
    backgroundColor: 'rgba(16,185,129,0.4)', // Very bright emerald green
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.7)',
  },
  paymentYellow: {
    backgroundColor: 'rgba(251,191,36,0.4)', // Very bright amber/yellow
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.7)',
  },
  paymentRed: {
    backgroundColor: 'rgba(248,113,113,0.4)', // Very bright red
    borderWidth: 1,
    borderColor: 'rgba(248,113,113,0.7)',
  },
  paymentActionBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(239,68,68,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        transition: 'all 0.2s ease',
      },
    }),
  },
  paymentActionIcon: {
    fontSize: 16,
  },
  paymentButtonContainer: {
    alignItems: 'flex-end',
    marginBottom: 20,
    marginTop: 0,
  },
  paymentAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: COLORS.blue,
    marginTop: 0,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(96,165,250,0.3)',
        transition: 'all 0.3s ease',
      },
    }),
  },
  paymentAddBtnText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
  paymentAddBtnLabel: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  paymentEmptyState: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paymentEmptyText: {
    color: COLORS.muted,
    fontSize: 16,
    fontWeight: '500',
  },
  // Dashboard Styles
  dashboardContainer: {
    flex: 1,
    width: '100%',
    minWidth: 0,
    ...Platform.select({
      web: {
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      },
    }),
  },
  dashboardContainerContent: {
    width: '100%',
    ...Platform.select({
      web: {
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
      },
    }),
  },
  dashboardTableWrapper: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#374151',
    backgroundColor: 'rgba(17,24,39,0.4)', // Transparent table wrapper
    width: '100%',
    flex: 1,
    ...Platform.select({
      web: {
        borderCollapse: 'collapse',
        backgroundColor: 'rgba(17,24,39,0.4)',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
      },
    }),
  },
  dashboardTableScrollView: {
    flex: 1,
    width: '100%',
    minWidth: 0,
    ...Platform.select({
      web: {
        overflowX: 'auto',
        overflowY: 'hidden',
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgba(96,165,250,0.7) rgba(17,24,39,0.5)',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        display: 'flex',
      },
    }),
  },
  dashboardTableHeader: {
    flexDirection: 'row',
    backgroundColor: 'rgba(31,41,55,0.45)', // Transparent table header
    borderBottomWidth: 2,
    borderBottomColor: '#4b5563',
  },
  dashboardTableHeaderCell: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRightWidth: 1,
    borderRightColor: '#4b5563',
    alignItems: 'stretch',
    justifyContent: 'center',
    flexDirection: 'column',
    ...Platform.select({
      web: {
        whiteSpace: 'nowrap',
        borderRight: '1px solid #4b5563',
      },
    }),
  },
  dashboardTableHeaderText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    textAlign: 'center',
    ...Platform.select({
      web: {
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
        whiteSpace: 'nowrap',
      },
    }),
  },
  dashboardTableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
    backgroundColor: 'rgba(17,24,39,0.35)', // Transparent table row
    alignItems: 'center',
    minHeight: 32, // Reduced for density - 10-12 rows visible
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(17,24,39,0.35)',
      },
    }),
  },
  // ENTERPRISE ROW COLORS - Very bright and less transparent
  dashboardTableRowGreen: {
    backgroundColor: 'rgba(16,185,129,0.15)', // Subtle confidence
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(16,185,129,0.15)',
      },
    }),
  },
  dashboardTableRowYellow: {
    backgroundColor: 'rgba(251,191,36,0.12)', // Warning, not danger
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(251,191,36,0.12)',
      },
    }),
  },
  dashboardTableRowRed: {
    backgroundColor: 'rgba(248,113,113,0.15)', // Visible but not alarming
    ...Platform.select({
      web: {
        backgroundColor: 'rgba(248,113,113,0.15)',
      },
    }),
  },
  dashboardTableRowLast: {
    borderBottomWidth: 0,
  },
  dashboardTableCell: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRightWidth: 0, // No cell borders - only row bottom border
    alignItems: 'center',
    justifyContent: 'center', // Center-align all columns
    minHeight: 32, // Reduced for density
    backgroundColor: 'transparent', // No cell background - let row color show through
    ...Platform.select({
      web: {
        whiteSpace: 'nowrap',
        fontSize: '13px',
        backgroundColor: 'transparent',
      },
    }),
  },
  // Numeric cell alignment (center-align for numbers)
  dashboardTableCellNumeric: {
    justifyContent: 'center', // Center-align numeric columns
  },
  // Text column alignment (Customer Name, etc.)
  dashboardTableCellText: {
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  dashboardTableInput: {
    width: '100%',
    padding: 6,
    borderRadius: 0,
    borderWidth: 0, // No border - clean cell appearance
    backgroundColor: 'transparent',
    color: COLORS.white,
    fontSize: 13,
    textAlign: 'center', // Center-align all columns
    fontWeight: '400',
    ...Platform.select({
      web: {
        border: 'none',
      },
    }),
  },
  dashboardScoreBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    minWidth: 80,
    alignItems: 'center',
  },
  dashboardScoreText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
  dashboardActionBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    minWidth: 140,
    alignItems: 'center',
  },
  dashboardActionText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '600',
  },
  // ENTERPRISE STATUS COLORS - Very bright and vibrant
  dashboardGreen: {
    backgroundColor: 'rgba(16,185,129,0.4)', // Very bright emerald green
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.7)',
  },
  dashboardYellow: {
    backgroundColor: 'rgba(251,191,36,0.4)', // Very bright amber/yellow
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.7)',
  },
  dashboardRed: {
    backgroundColor: 'rgba(248,113,113,0.4)', // Very bright red
    borderWidth: 1,
    borderColor: 'rgba(248,113,113,0.7)',
  },
  dashboardActionBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(239,68,68,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        transition: 'all 0.2s ease',
      },
    }),
  },
  dashboardActionIcon: {
    fontSize: 16,
  },
  dashboardButtonContainer: {
    alignItems: 'flex-end',
    marginBottom: 20,
    marginTop: 0,
  },
  dashboardAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.blue,
    marginTop: 0,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(96,165,250,0.3)',
        transition: 'all 0.3s ease',
      },
    }),
  },
  dashboardAddBtnText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
  dashboardAddBtnLabel: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  dashboardEmptyState: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dashboardEmptyText: {
    color: COLORS.muted,
    fontSize: 16,
    fontWeight: '500',
  },
  // Dashboard Dashboard Cards
  dashboardDashboard: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 32,
    flexWrap: 'wrap',
  },
  // ENTERPRISE METRIC CARD - Solid dark background, stronger borders
  dashboardCard: {
    flex: 1,
    minWidth: 180,
    padding: 24,
    borderRadius: 12,
    backgroundColor: COLORS.bg2, // Solid dark surface
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
        transition: 'all 0.3s ease',
      },
    }),
  },
  // ENTERPRISE COLORED CARDS - Very bright left border accent
  dashboardCardGreen: {
    borderLeftWidth: 4,
    borderLeftColor: 'rgba(16,185,129,1)', // Very bright green left border
    backgroundColor: COLORS.bg2, // Solid dark
  },
  dashboardCardYellow: {
    borderLeftWidth: 4,
    borderLeftColor: 'rgba(251,191,36,1)', // Very bright yellow left border
    backgroundColor: COLORS.bg2, // Solid dark
  },
  dashboardCardRed: {
    borderLeftWidth: 4,
    borderLeftColor: 'rgba(248,113,113,1)', // Very bright red left border
    backgroundColor: COLORS.bg2, // Solid dark
  },
  dashboardCardLabel: {
    fontSize: 14,
    color: COLORS.muted,
    fontWeight: '500',
    marginBottom: 8,
  },
  dashboardCardValue: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 1,
  },
  // Issue Dashboard Cards
  issueDashboard: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 32,
    flexWrap: 'wrap',
  },
  // ENTERPRISE METRIC CARD - Solid dark background, stronger borders
  issueCard: {
    flex: 1,
    minWidth: 180,
    padding: 24,
    borderRadius: 12,
    backgroundColor: COLORS.bg2, // Solid dark surface
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
        transition: 'all 0.3s ease',
      },
    }),
  },
  // ENTERPRISE COLORED CARDS - Bright left border accent
  issueCardGreen: {
    borderLeftWidth: 4,
    borderLeftColor: 'rgba(16,185,129,1)', // Very bright green left border
    backgroundColor: COLORS.bg2, // Solid dark
  },
  issueCardYellow: {
    borderLeftWidth: 4,
    borderLeftColor: 'rgba(251,191,36,1)', // Very bright yellow left border
    backgroundColor: COLORS.bg2, // Solid dark
  },
  issueCardRed: {
    borderLeftWidth: 4,
    borderLeftColor: 'rgba(248,113,113,1)', // Very bright red left border
    backgroundColor: COLORS.bg2, // Solid dark
  },
  issueCardLabel: {
    fontSize: 14,
    color: COLORS.muted,
    fontWeight: '500',
    marginBottom: 8,
  },
  issueCardValue: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 1,
  },
  // CR Dashboard Cards
  crDashboard: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 32,
    flexWrap: 'wrap',
  },
  // ENTERPRISE METRIC CARD - Solid dark background, stronger borders
  crCard: {
    flex: 1,
    minWidth: 180,
    padding: 24,
    borderRadius: 12,
    backgroundColor: COLORS.bg2, // Solid dark surface
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
        transition: 'all 0.3s ease',
      },
    }),
  },
  // ENTERPRISE COLORED CARDS - Very bright left border accent
  crCardGreen: {
    borderLeftWidth: 4,
    borderLeftColor: 'rgba(16,185,129,1)', // Very bright green left border
    backgroundColor: COLORS.bg2, // Solid dark
  },
  crCardYellow: {
    borderLeftWidth: 4,
    borderLeftColor: 'rgba(251,191,36,1)', // Very bright yellow left border
    backgroundColor: COLORS.bg2, // Solid dark
  },
  crCardRed: {
    borderLeftWidth: 4,
    borderLeftColor: 'rgba(248,113,113,1)', // Very bright red left border
    backgroundColor: COLORS.bg2, // Solid dark
  },
  crCardLabel: {
    fontSize: 14,
    color: COLORS.muted,
    fontWeight: '500',
    marginBottom: 8,
  },
  crCardValue: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 1,
  },
  // Payment Dashboard Cards
  paymentDashboard: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 32,
    flexWrap: 'wrap',
  },
  // ENTERPRISE METRIC CARD - Solid dark background, stronger borders
  paymentCard: {
    flex: 1,
    minWidth: 180,
    padding: 24,
    borderRadius: 12,
    backgroundColor: COLORS.bg2, // Solid dark surface
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
        transition: 'all 0.3s ease',
      },
    }),
  },
  // ENTERPRISE COLORED CARDS - Very bright left border accent
  paymentCardGreen: {
    borderLeftWidth: 4,
    borderLeftColor: 'rgba(16,185,129,1)', // Very bright green left border
    backgroundColor: COLORS.bg2, // Solid dark
  },
  paymentCardYellow: {
    borderLeftWidth: 4,
    borderLeftColor: 'rgba(251,191,36,1)', // Very bright yellow left border
    backgroundColor: COLORS.bg2, // Solid dark
  },
  paymentCardRed: {
    borderLeftWidth: 4,
    borderLeftColor: 'rgba(248,113,113,1)', // Very bright red left border
    backgroundColor: COLORS.bg2, // Solid dark
  },
  paymentCardLabel: {
    fontSize: 14,
    color: COLORS.muted,
    fontWeight: '500',
    marginBottom: 8,
  },
  paymentCardValue: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 1,
  },
});

export default Home;
