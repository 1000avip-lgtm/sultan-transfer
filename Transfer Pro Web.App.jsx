<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sultan Transfer Pro - Web</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        body { background-color: #1a202c; color: white; font-family: 'Segoe UI', sans-serif; }
        .glass { background: rgba(45, 55, 72, 0.9); backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,0.1); }
        .btn-blue { background-color: #3182ce; transition: 0.3s; }
        .btn-blue:hover { background-color: #2b6cb0; }
        input, select { background-color: #2d3748 !important; color: white !important; border: 1px solid #4a5568 !important; }
    </style>
</head>
<body class="min-h-screen flex items-center justify-center p-2 md:p-10">

    <!-- GİRİŞ EKRANI -->
    <div id="login-screen" class="glass p-8 rounded-3xl shadow-2xl w-full max-w-md text-center">
        <div class="mb-6">
            <div class="bg-blue-500 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
            </div>
            <h1 class="text-3xl font-black tracking-tighter text-white">SULTAN TRANSFER</h1>
            <p class="text-blue-400 text-sm font-bold uppercase tracking-widest mt-1">Yönetim Paneli</p>
        </div>
        
        <input type="password" id="password" placeholder="Sistem Şifresi" 
               class="w-full p-4 rounded-xl text-center mb-4 focus:ring-2 focus:ring-blue-500 outline-none text-lg">
        
        <button onclick="checkLogin()" 
                class="w-full btn-blue text-white font-bold py-4 rounded-xl shadow-lg transform active:scale-95 transition">
            SİSTEME GİRİŞ
        </button>
        <p id="error-msg" class="text-red-400 mt-4 font-semibold hidden">Hatalı Şifre! Tekrar Deneyin.</p>
    </div>

    <!-- ANA PANEL -->
    <div id="main-panel" class="hidden w-full max-w-6xl glass p-4 md:p-8 rounded-3xl shadow-2xl">
        <div class="flex flex-col md:flex-row justify-between items-center mb-8 border-b border-gray-600 pb-6 gap-4">
            <div>
                <h2 class="text-3xl font-bold text-white">Transfer Kayıt Paneli</h2>
                <p class="text-green-400 font-medium">● Sistem Aktif: Bulut Bağlantısı Hazır</p>
            </div>
            <button onclick="location.reload()" class="bg-red-500/20 hover:bg-red-500 text-red-500 hover:text-white px-6 py-2 rounded-full font-bold transition">Güvenli Çıkış</button>
        </div>

        <!-- Kayıt Formu -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div class="space-y-2">
                <label class="text-xs font-bold text-gray-400 uppercase">Müşteri Adı</label>
                <input type="text" id="cust-name" class="w-full p-3 rounded-lg outline-none" placeholder="Örn: Ahmet Yılmaz">
            </div>
            <div class="space-y-2">
                <label class="text-xs font-bold text-gray-400 uppercase">Havalimanı</label>
                <select id="airport" class="w-full p-3 rounded-lg outline-none">
                    <option value="İstanbul Airport">İstanbul Airport (İST)</option>
                    <option value="Sabiha Gökçen">Sabiha Gökçen (SAW)</option>
                    <option value="Diğer">Diğer</option>
                </select>
            </div>
            <div class="space-y-2">
                <label class="text-xs font-bold text-gray-400 uppercase">Uçuş Kodu</label>
                <input type="text" id="flight-code" class="w-full p-3 rounded-lg outline-none" placeholder="TK1822">
            </div>
            <div class="space-y-2">
                <label class="text-xs font-bold text-gray-400 uppercase">Tarih</label>
                <input type="date" id="date" class="w-full p-3 rounded-lg outline-none">
            </div>
            <div class="space-y-2">
                <label class="text-xs font-bold text-gray-400 uppercase">Saat</label>
                <input type="time" id="time" class="w-full p-3 rounded-lg outline-none">
            </div>
            <div class="flex items-end">
                <button onclick="addRecord()" class="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition shadow-lg">KAYDI EKLE</button>
            </div>
        </div>

        <!-- Kayıt Tablosu -->
        <div class="overflow-x-auto rounded-xl border border-gray-700">
            <table class="w-full text-left border-collapse">
                <thead>
                    <tr class="bg-gray-800 text-gray-300 text-sm uppercase">
                        <th class="p-4">Tarih/Saat</th>
                        <th class="p-4">Müşteri</th>
                        <th class="p-4">Havalimanı</th>
                        <th class="p-4">Uçuş</th>
                        <th class="p-4">İşlem</th>
                    </tr>
                </thead>
                <tbody id="table-body">
                    <!-- Kayıtlar buraya gelecek -->
                </tbody>
            </table>
        </div>
    </div>

    <script>
        function checkLogin() {
            const pass = document.getElementById('password').value;
            if(pass === "2238") {
                document.getElementById('login-screen').classList.add('hidden');
                document.getElementById('main-panel').classList.remove('hidden');
                loadMockData();
            } else {
                const err = document.getElementById('error-msg');
                err.classList.remove('hidden');
                setTimeout(() => err.classList.add('hidden'), 2000);
            }
        }

        function addRecord() {
            const name = document.getElementById('cust-name').value;
            if(!name) return alert("İsim boş olamaz!");
            
            const table = document.getElementById('table-body');
            const row = table.insertRow(0);
            row.className = "border-b border-gray-700 hover:bg-gray-700/50 transition";
            
            const date = document.getElementById('date').value;
            const time = document.getElementById('time').value;
            const air = document.getElementById('airport').value;
            const flight = document.getElementById('flight-code').value;

            row.innerHTML = `
                <td class="p-4 font-mono text-blue-300">${date} <br> ${time}</td>
                <td class="p-4 font-bold text-white">${name}</td>
                <td class="p-4 text-gray-300">${air}</td>
                <td class="p-4 text-orange-400">${flight}</td>
                <td class="p-4"><button onclick="this.parentElement.parentElement.remove()" class="text-red-400 hover:text-red-200 text-sm">Sil</button></td>
            `;
            
            // Formu temizle
            document.getElementById('cust-name').value = "";
            document.getElementById('flight-code').value = "";
        }

        function loadMockData() {
            // Örnek başlangıç verisi
            const table = document.getElementById('table-body');
            const mock = [
                {d: "2024-05-20", t: "14:30", n: "John Doe", a: "İstanbul Airport", f: "TK1903"},
                {d: "2024-05-21", t: "09:15", n: "Maria Garcia", a: "Sabiha Gökçen", f: "PC2022"}
            ];
            mock.forEach(item => {
                const row = table.insertRow();
                row.className = "border-b border-gray-700 hover:bg-gray-700/50";
                row.innerHTML = `
                    <td class="p-4 font-mono text-blue-300">${item.d} <br> ${item.t}</td>
                    <td class="p-4 font-bold text-white">${item.n}</td>
                    <td class="p-4 text-gray-300">${item.a}</td>
                    <td class="p-4 text-orange-400">${item.f}</td>
                    <td class="p-4"><button class="text-gray-500">Sabit</button></td>
                `;
            });
        }

        document.getElementById('password').addEventListener('keypress', (e) => e.key === 'Enter' && checkLogin());
    </script>
</body>
</html>
