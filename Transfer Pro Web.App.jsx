import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  doc, 
  updateDoc, 
  deleteDoc,
  serverTimestamp
} from 'firebase/firestore';
import { 
  getAuth, 
  signInAnonymously, 
  signInWithCustomToken, 
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Search, 
  CreditCard, 
  Clock, 
  LogOut, 
  X,
  Calendar,
  FileText
} from 'lucide-react';

// --- FIREBASE KONFİGÜRASYONU ---
// Bu bilgiler çalışma ortamı tarafından otomatik sağlanır.
const firebaseConfig = JSON.parse(__firebase_config);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'sultan-transfer-v2';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [transfers, setTransfers] = useState([]);
  const [isAuth, setIsAuth] = useState(false);
  const [password, setPassword] = useState('');
  const [search, setSearch] = useState('');
  const [showReport, setShowReport] = useState(false);
  
  const [formData, setFormData] = useState({
    tarih: '',
    havalimani: 'İstanbul Airport',
    yon: 'Karşılama',
    ucusKodu: '',
    saat: '',
    musteriAdi: '',
    fiyat: '1300',
    durum: 'Verilecek',
    notlar: ''
  });
  const [editId, setEditId] = useState(null);

  // Auth Yönetimi
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error("Giriş Hatası:", err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Veri Dinleme
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'artifacts', appId, 'public', 'data', 'transfers'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const sorted = data.sort((a, b) => {
        const dateA = (a.tarih || '').split('.').reverse().join('-') + 'T' + (a.saat || '00:00');
        const dateB = (b.tarih || '').split('.').reverse().join('-') + 'T' + (b.saat || '00:00');
        return new Date(dateA) - new Date(dateB);
      });
      setTransfers(sorted);
    }, (err) => console.error("Veri hatası:", err));
    return () => unsubscribe();
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user || !formData.musteriAdi) return;
    try {
      if (editId) {
        const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'transfers', editId);
        await updateDoc(docRef, { ...formData, updatedAt: serverTimestamp() });
        setEditId(null);
      } else {
        const colRef = collection(db, 'artifacts', appId, 'public', 'data', 'transfers');
        await addDoc(colRef, { ...formData, createdAt: serverTimestamp() });
      }
      setFormData({ tarih: '', havalimani: 'İstanbul Airport', yon: 'Karşılama', ucusKodu: '', saat: '', musteriAdi: '', fiyat: '1300', durum: 'Verilecek', notlar: '' });
    } catch (err) { console.error("Kayıt hatası:", err); }
  };

  const deleteRecord = async (id) => {
    if (!window.confirm("Silmek istediğinize emin misiniz?")) return;
    try { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'transfers', id)); } 
    catch (err) { console.error("Silme hatası:", err); }
  };

  const generateReport = () => {
    const delivered = transfers.filter(t => t.durum === 'Verildi');
    if (delivered.length === 0) { alert("Verildi durumunda kayıt yok!"); return; }
    
    const canvas = document.createElement('canvas');
    canvas.width = 1080; canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, 1080, 1920);
    ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 60px Arial'; ctx.textAlign = 'center';
    ctx.fillText('ÖDEME RAPORU', 540, 150);
    
    let y = 300;
    let total = 0;
    delivered.forEach((item, i) => {
      ctx.fillStyle = i % 2 === 0 ? '#1e293b' : '#0f172a';
      ctx.fillRect(50, y, 980, 100);
      ctx.fillStyle = 'white'; ctx.font = '35px Arial'; ctx.textAlign = 'left';
      ctx.fillText(`${item.tarih} - ${item.musteriAdi}`, 80, y + 60);
      const p = parseFloat(item.fiyat) || 0;
      total += p;
      ctx.textAlign = 'right'; ctx.fillText(`${p} TL`, 1000, y + 60);
      y += 110;
    });

    ctx.fillStyle = '#059669'; ctx.fillRect(50, 1750, 980, 120);
    ctx.fillStyle = 'white'; ctx.font = 'bold 50px Arial'; ctx.textAlign = 'left';
    ctx.fillText('TOPLAM:', 100, 1825);
    ctx.textAlign = 'right'; ctx.fillText(`${total} TL`, 980, 1825);

    const link = document.createElement('a');
    link.download = 'Rapor.png';
    link.href = canvas.toDataURL();
    link.click();
  };

  if (loading) return <div className="h-screen bg-[#0f172a] flex items-center justify-center text-white">Yükleniyor...</div>;

  if (!isAuth) {
    return (
      <div className="h-screen bg-[#0f172a] flex items-center justify-center p-6">
        <div className="bg-[#1e293b] p-8 rounded-[2rem] w-full max-w-sm shadow-2xl border border-blue-500/20">
          <h1 className="text-3xl font-black text-center text-white mb-8 italic">SULTAN PRO</h1>
          <input 
            type="password" 
            placeholder="Şifre" 
            className="w-full p-4 rounded-xl bg-[#0f172a] text-white text-center text-xl mb-4 border border-blue-500/30 focus:border-blue-500 outline-none"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (password === "2238" ? setIsAuth(true) : alert("Hatalı!"))}
          />
          <button onClick={() => password === "2238" ? setIsAuth(true) : alert("Hatalı!")} className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl active:scale-95 transition-transform">GİRİŞ</button>
        </div>
      </div>
    );
  }

  const filtered = transfers.filter(t => (t.musteriAdi || '').toLowerCase().includes(search.toLowerCase()));
  const totalReceived = transfers.filter(t => t.durum === 'Verildi').reduce((acc, curr) => acc + (parseFloat(curr.fiyat) || 0), 0);

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 pb-10">
      <header className="p-4 bg-[#1e293b]/50 backdrop-blur sticky top-0 z-40 border-b border-white/5">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <h1 className="font-black text-blue-400 italic text-xl">SULTAN TRANSFER</h1>
          <div className="flex gap-2">
            <button onClick={() => setShowReport(true)} className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg flex items-center gap-2 px-3 text-sm font-bold">
              <CreditCard size={16}/> <span>FİNANS</span>
            </button>
            <button onClick={() => setIsAuth(false)} className="p-2 bg-red-500/20 text-red-400 rounded-lg"><LogOut size={16}/></button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-6">
        <section className="bg-[#1e293b] p-6 rounded-[2rem] shadow-xl border border-white/5">
          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <input type="text" placeholder="Tarih (GG.AA.YYYY)" value={formData.tarih} onChange={e => setFormData({...formData, tarih: e.target.value})} className="bg-[#0f172a] p-3 rounded-xl outline-none border border-white/10 focus:border-blue-500" />
            <input type="text" placeholder="Saat" value={formData.saat} onChange={e => setFormData({...formData, saat: e.target.value})} className="bg-[#0f172a] p-3 rounded-xl outline-none border border-white/10" />
            <input type="text" placeholder="Müşteri Adı" value={formData.musteriAdi} onChange={e => setFormData({...formData, musteriAdi: e.target.value})} className="bg-[#0f172a] p-3 rounded-xl outline-none border border-white/10" />
            <select value={formData.havalimani} onChange={e => setFormData({...formData, havalimani: e.target.value})} className="bg-[#0f172a] p-3 rounded-xl outline-none border border-white/10">
              <option>İstanbul Airport</option>
              <option>Sabiha Gökçen Airport</option>
            </select>
            <input type="number" placeholder="Fiyat" value={formData.fiyat} onChange={e => setFormData({...formData, fiyat: e.target.value})} className="bg-[#0f172a] p-3 rounded-xl outline-none border border-white/10" />
            <button type="submit" className="bg-blue-600 p-3 rounded-xl font-bold hover:bg-blue-500">{editId ? 'GÜNCELLE' : 'EKLE'}</button>
          </form>
        </section>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18}/>
          <input type="text" placeholder="Müşteri ara..." className="w-full bg-[#1e293b] p-4 pl-12 rounded-2xl outline-none border border-white/5" value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div className="grid gap-3">
          {filtered.map(item => (
            <div key={item.id} className="bg-[#1e293b] p-5 rounded-3xl border border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <div className="font-bold text-lg">{item.musteriAdi}</div>
                <div className="text-xs text-slate-400 flex items-center gap-2 mt-1">
                  <Calendar size={12}/> {item.tarih} <Clock size={12}/> {item.saat}
                </div>
              </div>
              <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                <div className="text-xl font-black">{item.fiyat} TL</div>
                <div className="flex gap-2">
                  <button onClick={() => { setEditId(item.id); setFormData(item); }} className="p-2 bg-blue-500/10 text-blue-400 rounded-lg"><Edit2 size={16}/></button>
                  <button onClick={() => deleteRecord(item.id)} className="p-2 bg-red-500/10 text-red-400 rounded-lg"><Trash2 size={16}/></button>
                  <button 
                    onClick={async () => {
                      const newStatus = item.durum === 'Verildi' ? 'Verilecek' : 'Verildi';
                      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'transfers', item.id), { durum: newStatus });
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-bold ${item.durum === 'Verildi' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-orange-500/20 text-orange-400'}`}
                  >
                    {item.durum}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {showReport && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="bg-[#1e293b] w-full max-w-sm rounded-[2.5rem] p-8 relative border border-white/10">
            <button onClick={() => setShowReport(false)} className="absolute top-6 right-6 text-slate-400"><X/></button>
            <h2 className="text-xl font-bold mb-6 text-center">FİNANSAL ÖZET</h2>
            <div className="bg-[#0f172a] p-6 rounded-3xl text-center mb-6">
              <p className="text-slate-400 text-sm mb-1">Toplam Tahsilat</p>
              <p className="text-4xl font-black text-emerald-400">{totalReceived.toLocaleString()} TL</p>
            </div>
            <button onClick={generateReport} className="w-full bg-emerald-600 py-4 rounded-2xl font-bold flex items-center justify-center gap-2">
              <FileText size={18}/> RAPORU İNDİR (PNG)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}