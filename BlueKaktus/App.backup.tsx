import React, {useState, useEffect} from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  Pressable,
} from 'react-native';

const COLORS = {
  bg1: '#071028',
  bg2: '#071833',
  success: '#22c55e',
  warn: '#f59e0b',
  danger: '#ef4444',
  glass: 'rgba(255,255,255,0.04)',
  muted: 'rgba(255,255,255,0.75)',
  white: '#e6eef8',
  border: 'rgba(255,255,255,0.06)',
  accent: 'rgba(79,70,229,0.12)',
};

type Company = {name: string; status: 'green' | 'yellow' | 'red'};

const companies: Company[] = [
  {name: 'A', status: 'green'},
  {name: 'B', status: 'green'},
  {name: 'C', status: 'yellow'},
  {name: 'D', status: 'red'},
];

const navItems = [
  'Adoption Tracker',
  'Usage Tracker',
  'Issues Tracker',
  'CR Tracker',
  'Payment Tracker',
  'Overall Dashboard',
  'Analytics & Charts',
];

// Bar Chart Component
const BarChart = ({data, labels, colors}: {data: number[]; labels: string[]; colors: string[]}) => {
  const max = Math.max(...data, 1);

  return (
    <View style={styles.chartContainer}>
      {data.map((value, index) => {
        const percentage = Math.min((value / max) * 70, 70);
        return (
          <View key={index} style={styles.barRow}>
            <Text style={styles.barLabel}>{labels[index]}</Text>
            <View style={styles.barWrapper}>
              <View 
                style={[
                  styles.bar, 
                  {width: `${percentage}%`, backgroundColor: colors[index]}
                ]}
              />
              <Text style={styles.barValue}>{value}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
};

// Line Chart Component (simplified)
const LineChart = ({data, labels}: {data: number[]; labels: string[]}) => {
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const height = 200;

  return (
    <View style={styles.lineChartContainer}>
      <View style={[styles.lineChart, {height}]}>
        <View style={styles.lineChartBars}>
          {data.map((value, index) => {
            const barHeight = Math.max(((value - min) / range) * height, 8);
            return (
              <View key={index} style={styles.lineChartBarContainer}>
                <View 
                  style={[
                    styles.lineChartBar, 
                    {
                      height: barHeight,
                      backgroundColor: COLORS.success,
                    }
                  ]}
                />
                <Text style={styles.lineChartValue}>{value}</Text>
              </View>
            );
          })}
        </View>
        <View style={styles.lineChartLabels}>
          {labels.map((label, index) => (
            <Text key={index} style={styles.lineChartLabel}>{label}</Text>
          ))}
        </View>
      </View>
    </View>
  );
};

// Pie Chart Component (simplified)
const PieChart = ({data, labels, colors}: {data: number[]; labels: string[]; colors: string[]}) => {
  const total = data.reduce((sum, val) => sum + val, 0) || 1;
  const max = Math.max(...data, 1);

  return (
    <View style={styles.pieContainer}>
      {labels.map((label, index) => {
        const percentage = ((data[index] / total) * 100).toFixed(1);
        const barPercentage = (data[index] / max) * 70;
        return (
          <View key={index} style={styles.pieLegendItem}>
            <View style={styles.pieRow}>
              <View style={[styles.pieLegendColor, {backgroundColor: colors[index]}]} />
              <Text style={styles.pieLegendLabel}>{label}</Text>
            </View>
            <View style={styles.pieBarWrapper}>
              <View 
                style={[
                  styles.pieBar, 
                  {width: `${barPercentage}%`, backgroundColor: colors[index]}
                ]} 
              />
              <Text style={styles.pieLegendText}>{data[index]} ({percentage}%)</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
};

// Ring Chart Component
const RingChart = ({green, yellow, red}: {green: number; yellow: number; red: number}) => {
  const total = green + yellow + red || 1;
  const greenPct = (green / total) * 100;
  const yellowPct = (yellow / total) * 100;
  const redPct = (red / total) * 100;

  let overall = 'STABLE';
  if (red > green && red >= yellow) overall = 'AT RISK';
  else if (yellow > green && yellow >= red) overall = 'WATCH';

  return (
    <View style={styles.ringWrap}>
      <View style={styles.ringOuter}>
        <View style={styles.ringSegments}>
          <View style={[styles.segment, {flex: greenPct, backgroundColor: COLORS.success}]} />
          <View style={[styles.segment, {flex: yellowPct, backgroundColor: COLORS.warn}]} />
          <View style={[styles.segment, {flex: redPct, backgroundColor: COLORS.danger}]} />
        </View>
        <View style={styles.ringInnerCircle}>
          <Text style={styles.ringBig}>{overall}</Text>
          <Text style={styles.ringSub}>Overall Health</Text>
        </View>
      </View>
    </View>
  );
};

// Dashboard Component
const Dashboard = ({companies, time}: {companies: Company[]; time: string}) => {
  const g = companies.filter(c => c.status === 'green').length;
  const y = companies.filter(c => c.status === 'yellow').length;
  const r = companies.filter(c => c.status === 'red').length;

  return (
    <View style={styles.dashboard}>
      <View style={styles.summary}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search company"
          placeholderTextColor={COLORS.muted}
        />
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statNum}>{companies.length}</Text>
          <Text style={styles.statLbl}>Total</Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.statNum, {color: COLORS.success}]}>{g}</Text>
          <Text style={styles.statLbl}>Green</Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.statNum, {color: COLORS.warn}]}>{y}</Text>
          <Text style={styles.statLbl}>Yellow</Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.statNum, {color: COLORS.danger}]}>{r}</Text>
          <Text style={styles.statLbl}>Red</Text>
        </View>
      </View>

      <RingChart green={g} yellow={y} red={r} />

      <Text style={styles.footer}>Last updated: {time}</Text>
    </View>
  );
};

// Charts Page Component
const ChartsPage = () => {
  const [lastUpdate] = useState(new Date().toLocaleString());
  
  const adoptionData = [85, 92, 78, 95, 88, 90];
  const adoptionLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  
  const usageData = [1200, 1450, 1320, 1680, 1550, 1720];
  const usageLabels = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'];
  
  const issueData = [15, 8, 12, 5, 9, 7];
  const issueLabels = ['Critical', 'High', 'Medium', 'Low', 'Info', 'Resolved'];
  const issueColors = [COLORS.danger, COLORS.warn, '#fbbf24', '#3b82f6', '#60a5fa', COLORS.success];
  
  const statusData = [
    companies.filter(c => c.status === 'green').length,
    companies.filter(c => c.status === 'yellow').length,
    companies.filter(c => c.status === 'red').length,
  ];
  const statusLabels = ['Green', 'Yellow', 'Red'];
  const statusColors = [COLORS.success, COLORS.warn, COLORS.danger];

  return (
    <ScrollView style={styles.chartsPage} contentContainerStyle={styles.chartsContent}>
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Adoption Rate Over Time</Text>
        <LineChart data={adoptionData} labels={adoptionLabels} />
      </View>

      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Usage Metrics</Text>
        <BarChart data={usageData} labels={usageLabels} colors={['#4f46e5', '#06b6d4', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6']} />
      </View>

      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Issue Distribution</Text>
        <PieChart data={issueData} labels={issueLabels} colors={issueColors} />
      </View>

      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Company Status Breakdown</Text>
        <PieChart data={statusData} labels={statusLabels} colors={statusColors} />
      </View>

      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Monthly Trends</Text>
        <BarChart data={adoptionData} labels={adoptionLabels} colors={['#06b6d4', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']} />
      </View>

      <Text style={styles.footer}>Last updated: {lastUpdate}</Text>
    </ScrollView>
  );
};

export default function App() {
  const [time, setTime] = useState(new Date().toLocaleString());
  const [activeNav, setActiveNav] = useState('Overall Dashboard');

  useEffect(() => {
    setTime(new Date().toLocaleString());
    const interval = setInterval(() => {
      setTime(new Date().toLocaleString());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg1} />
      <View style={styles.shell}>
        <View style={styles.panel}>
          <View style={styles.brand}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>BK</Text>
            </View>
            <View>
              <Text style={styles.brandTitle}>Blue Kaktus</Text>
              <Text style={styles.brandSub}>Customer Success Console</Text>
            </View>
          </View>

          <View style={styles.nav}>
            {navItems.map(item => (
              <Pressable
                key={item}
                style={({pressed}) => [
                  styles.navBtn,
                  activeNav === item && styles.navActive,
                ]}
                onPress={() => setActiveNav(item)}>
                <Text style={[styles.navText, activeNav === item && styles.navTextActive]}>
                  {item}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.small}>
            Signed in as <Text style={styles.bold}>Admin</Text>
          </Text>
          <Text style={styles.small}>Environment: Staging</Text>
        </View>

        <View style={styles.content}>
          {activeNav === 'Analytics & Charts' ? (
            <ChartsPage />
          ) : (
            <ScrollView style={styles.contentScroll} contentContainerStyle={styles.contentScrollInner}>
              <Dashboard companies={companies} time={time} />
            </ScrollView>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg1,
    width: '100%',
    height: '100%',
  },
  shell: {
    flex: 1,
    flexDirection: 'row',
    padding: 20,
    width: '100%',
    minHeight: '100vh',
  },
  panel: {
    width: 300,
    backgroundColor: COLORS.glass,
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 20,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  logo: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#4f46e5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  logoText: {
    fontWeight: '700',
    fontSize: 20,
    color: '#fff',
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
  brandSub: {
    fontSize: 12,
    color: COLORS.muted,
  },
  nav: {
    marginTop: 10,
  },
  navBtn: {
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
  },
  navActive: {
    backgroundColor: COLORS.accent,
    borderWidth: 1,
    borderColor: 'rgba(79,70,229,0.28)',
  },
  navText: {
    color: COLORS.muted,
    fontWeight: '600',
    fontSize: 14,
  },
  navTextActive: {
    color: '#fff',
  },
  small: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 10,
  },
  bold: {
    fontWeight: '700',
    color: COLORS.white,
  },
  content: {
    flex: 1,
  },
  contentScroll: {
    flex: 1,
  },
  contentScrollInner: {
    paddingBottom: 20,
  },
  dashboard: {
    backgroundColor: COLORS.accent,
    borderRadius: 14,
    padding: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  summary: {
    marginBottom: 16,
  },
  searchInput: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: '#fff',
    fontSize: 14,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
    marginTop: 10,
  },
  stat: {
    alignItems: 'center',
  },
  statNum: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.white,
  },
  statLbl: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 4,
  },
  ringWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
    height: 220,
  },
  ringOuter: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: COLORS.glass,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  ringSegments: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
  },
  segment: {
    height: '100%',
  },
  ringInnerCircle: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: COLORS.bg1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
  },
  ringBig: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.white,
  },
  ringSub: {
    fontSize: 11,
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 4,
  },
  footer: {
    textAlign: 'right',
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 16,
  },
  chartsPage: {
    flex: 1,
  },
  chartsContent: {
    paddingBottom: 20,
  },
  chartCard: {
    backgroundColor: COLORS.accent,
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 20,
  },
  chartContainer: {
    marginTop: 10,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    height: 30,
  },
  barLabel: {
    width: 80,
    fontSize: 12,
    color: COLORS.white,
  },
  barWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 24,
  },
  bar: {
    height: 24,
    borderRadius: 4,
    marginRight: 10,
  },
  barValue: {
    fontSize: 12,
    color: COLORS.white,
    fontWeight: '600',
    minWidth: 40,
  },
  lineChartContainer: {
    marginTop: 10,
  },
  lineChart: {
    marginTop: 10,
  },
  lineChartBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    marginBottom: 10,
    paddingHorizontal: 10,
  },
  lineChartBarContainer: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 2,
  },
  lineChartBar: {
    width: '80%',
    borderRadius: 4,
    marginBottom: 4,
  },
  lineChartValue: {
    fontSize: 10,
    color: COLORS.white,
    fontWeight: '600',
  },
  lineChartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
    paddingHorizontal: 10,
  },
  lineChartLabel: {
    fontSize: 10,
    color: COLORS.muted,
    flex: 1,
    textAlign: 'center',
  },
  pieContainer: {
    marginTop: 10,
  },
  pieLegendItem: {
    marginBottom: 16,
  },
  pieRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  pieLegendColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 8,
  },
  pieLegendLabel: {
    fontSize: 14,
    color: COLORS.white,
    fontWeight: '600',
  },
  pieBarWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 24,
  },
  pieBar: {
    height: 20,
    borderRadius: 4,
    marginRight: 10,
  },
  pieLegendText: {
    fontSize: 12,
    color: COLORS.white,
    fontWeight: '600',
    minWidth: 60,
  },
});
