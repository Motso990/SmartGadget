import React, { useState, useMemo } from 'react';
import { MOCK_PRODUCTS, MOCK_REVIEWS } from './constants';
import { Product, Review, Sentiment } from './types';
import { 
  LayoutDashboard, 
  Package, 
  MessageSquare, 
  Plus, 
  TrendingUp, 
  TrendingDown, 
  Search,
  Battery,
  Speaker,
  Cable,
  ScanEye
} from 'lucide-react';
import { Button } from './components/Button';
import { ReviewModal } from './components/ReviewModal';
import { AIChat } from './components/AIChat';
import { DashboardCalendar } from './components/DashboardCalendar';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';

function App() {
  const [reviews, setReviews] = useState<Review[]>(MOCK_REVIEWS);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'reviews'>('dashboard');

  const handleAddReview = (newReview: Review) => {
    setReviews(prev => [newReview, ...prev]);
  };

  // Derived Statistics
  const stats = useMemo(() => {
    const total = reviews.length;
    const avgScore = total > 0 ? (reviews.reduce((acc, r) => acc + r.sentimentScore, 0) / total).toFixed(1) : '0';
    const positiveCount = reviews.filter(r => r.sentiment === Sentiment.POSITIVE).length;
    const negativeCount = reviews.filter(r => r.sentiment === Sentiment.NEGATIVE).length;
    const sentimentPercentage = total > 0 ? Math.round((positiveCount / total) * 100) : 0;
    return { total, avgScore, positiveCount, negativeCount, sentimentPercentage };
  }, [reviews]);

  // Keyword Analysis
  const keywords = useMemo(() => {
    const allKeywords = reviews.flatMap(r => r.keywords.map(k => ({ word: k.toLowerCase(), sentiment: r.sentiment })));
    const counts: Record<string, { count: number, sentiment: Sentiment }> = {};
    
    allKeywords.forEach(({ word, sentiment }) => {
      if (!counts[word]) counts[word] = { count: 0, sentiment };
      counts[word].count += 1;
    });

    return Object.entries(counts)
      .sort(([, a], [, b]) => b.count - a.count)
      .slice(0, 8)
      .map(([word, data]) => ({ name: word, value: data.count, sentiment: data.sentiment }));
  }, [reviews]);

  // Chart Data
  const chartData = useMemo(() => {
    // Group by date (simplified to last few entries for demo visualization)
    return reviews.slice().reverse().map((r, i) => ({
      name: `R${i+1}`,
      score: r.sentimentScore,
      product: r.productName.split(' ')[0]
    }));
  }, [reviews]);

  const filteredReviews = reviews.filter(r => 
    r.productName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.keywords.some(k => k.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans">
      
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800 bg-slate-900 hidden md:flex flex-col fixed h-full z-10">
        <div className="p-6 border-b border-slate-800 flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-pink-500 to-orange-500 rounded-lg flex items-center justify-center">
            <LayoutDashboard className="text-white" size={18} />
          </div>
          <span className="text-lg font-bold text-white tracking-tight">SmartGadget</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-pink-500/10 text-pink-400' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </button>
          <button 
            onClick={() => setActiveTab('reviews')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'reviews' ? 'bg-pink-500/10 text-pink-400' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
          >
            <MessageSquare size={20} />
            <span>All Reviews</span>
          </button>
        </nav>

        <div className="p-6 border-t border-slate-800">
          <div className="bg-slate-800/50 rounded-xl p-4">
            <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">Support Stats</h4>
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm text-slate-300">Open Tickets</span>
              <span className="text-sm font-bold text-white">12</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-300">Avg Response</span>
              <span className="text-sm font-bold text-pink-400">2h</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 overflow-y-auto">
        
        {/* Top Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">
              {activeTab === 'dashboard' ? 'Executive Dashboard' : 'Customer Reviews'}
            </h1>
            <p className="text-slate-400 mt-1">Real-time analysis of customer sentiment across product lines.</p>
          </div>
          <Button onClick={() => setIsReviewModalOpen(true)} className="shadow-lg shadow-pink-500/20">
            <Plus size={18} className="mr-2" />
            Add Review
          </Button>
        </header>

        {/* Dashboard View */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-pink-500/10 rounded-lg text-pink-500"><MessageSquare size={20} /></div>
                  <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded">+5%</span>
                </div>
                <div className="text-2xl font-bold text-white">{stats.total}</div>
                <div className="text-sm text-slate-400">Total Reviews</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-orange-500/10 rounded-lg text-orange-500"><TrendingUp size={20} /></div>
                  <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded">Avg</span>
                </div>
                <div className="text-2xl font-bold text-white">{stats.avgScore} <span className="text-sm text-slate-500 font-normal">/ 10</span></div>
                <div className="text-sm text-slate-400">Sentiment Score</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-pink-500/10 rounded-lg text-pink-500"><TrendingUp size={20} /></div>
                  <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded">{stats.sentimentPercentage}%</span>
                </div>
                <div className="text-2xl font-bold text-white">{stats.positiveCount}</div>
                <div className="text-sm text-slate-400">Positive Feedback</div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-slate-700 rounded-lg text-slate-300"><TrendingDown size={20} /></div>
                  <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded">Action Req</span>
                </div>
                <div className="text-2xl font-bold text-white">{stats.negativeCount}</div>
                <div className="text-sm text-slate-400">Negative & Complaints</div>
              </div>
            </div>

            {/* Main Charts Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Sentiment Trend */}
              <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-xl">
                <h3 className="text-lg font-semibold text-white mb-6">Sentiment Analysis Trend</h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="name" stroke="#64748b" tick={{fill: '#64748b'}} />
                      <YAxis stroke="#64748b" tick={{fill: '#64748b'}} domain={[0, 10]} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                        itemStyle={{ color: '#e2e8f0' }}
                      />
                      <Line type="monotone" dataKey="score" stroke="#ec4899" strokeWidth={3} dot={{ r: 4, fill: '#ec4899' }} activeDot={{ r: 8 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Keyword Cloud */}
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
                <h3 className="text-lg font-semibold text-white mb-6">Top Keywords</h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart layout="vertical" data={keywords} margin={{ left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" />
                      <XAxis type="number" stroke="#64748b" hide />
                      <YAxis type="category" dataKey="name" stroke="#94a3b8" width={100} tick={{ fontSize: 12 }} />
                      <Tooltip 
                        cursor={{fill: 'transparent'}}
                        contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                      />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                        {keywords.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={
                              entry.sentiment === Sentiment.NEGATIVE ? '#475569' : // slate-600 for negative
                              entry.sentiment === Sentiment.POSITIVE ? '#ec4899' : // pink-500 for positive
                              '#f97316' // orange-500 for neutral
                            } 
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Calendar */}
            <DashboardCalendar reviews={reviews} />

          </div>
        )}

        {/* Reviews List View */}
        {activeTab === 'reviews' && (
          <div className="space-y-6">
            <div className="flex gap-4 mb-6">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500" size={18} />
                <input 
                  type="text" 
                  placeholder="Search reviews..." 
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-white focus:ring-2 focus:ring-pink-500 focus:outline-none"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {filteredReviews.length === 0 ? (
                <div className="text-center py-20 text-slate-500">No reviews found matching your search.</div>
              ) : (
                filteredReviews.map(review => (
                  <div key={review.id} className="bg-slate-900 border border-slate-800 p-6 rounded-xl flex flex-col md:flex-row gap-6 hover:border-slate-700 transition-colors">
                    <div className="flex-shrink-0">
                      <div className={`w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold ${
                        review.sentimentScore >= 8 ? 'bg-pink-500/20 text-pink-500' :
                        review.sentimentScore <= 4 ? 'bg-slate-700/50 text-slate-400' :
                        'bg-orange-500/20 text-orange-500'
                      }`}>
                        {review.sentimentScore}
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold text-white text-lg">{review.productName}</h3>
                          <div className="text-sm text-slate-400 flex items-center gap-2">
                            <span>{review.customerName}</span>
                            <span>•</span>
                            <span>{new Date(review.date).toLocaleDateString()}</span>
                            <span>•</span>
                            <span className={`px-2 py-0.5 rounded text-xs font-medium border ${
                              review.sentiment === Sentiment.POSITIVE ? 'bg-pink-500/10 text-pink-400 border-pink-500/20' :
                              review.sentiment === Sentiment.NEGATIVE ? 'bg-slate-700 text-slate-300 border-slate-600' :
                              'bg-orange-500/10 text-orange-400 border-orange-500/20'
                            }`}>{review.sentiment}</span>
                          </div>
                        </div>
                      </div>
                      <p className="text-slate-300 mb-3 leading-relaxed">{review.text}</p>
                      
                      {/* Image Analysis Section */}
                      {review.image && (
                        <div className="mb-4 flex gap-4 items-start bg-slate-800/30 p-3 rounded-lg border border-slate-700/50">
                          <img 
                            src={review.image} 
                            alt="Review attachment" 
                            className="w-24 h-24 object-cover rounded-lg border border-slate-700 flex-shrink-0" 
                          />
                          {review.imageAnalysis && (
                            <div className="flex-1">
                               <div className="flex items-center gap-2 mb-1">
                                 <ScanEye size={14} className="text-pink-400" />
                                 <span className="text-xs font-bold text-pink-400 uppercase tracking-wider">AI Analysis</span>
                               </div>
                               <p className="text-sm text-slate-400 italic">{review.imageAnalysis}</p>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2">
                        {review.keywords.map((k, i) => (
                          <span key={i} className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded-md border border-slate-700">#{k}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>

      {/* Modals & Overlays */}
      <ReviewModal 
        products={MOCK_PRODUCTS} 
        isOpen={isReviewModalOpen} 
        onClose={() => setIsReviewModalOpen(false)} 
        onReviewSubmit={handleAddReview}
      />

      <AIChat />

    </div>
  );
}

export default App;