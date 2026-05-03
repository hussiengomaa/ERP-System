// === 1. Mock Database (قاعدة البيانات الوهمية) ===
const db = {
    users: [
        { username: 'admin', pass: '123', role: 'admin', name: 'المدير العام' },
        { username: 'hr', pass: '123', role: 'hr', name: 'مسؤول التوظيف' },
        { username: 'sales', pass: '123', role: 'sales', name: 'مسؤول المبيعات' }
    ],
    employees: JSON.parse(localStorage.getItem('erp_employees')) || [
        { id: 1, name: 'أحمد علي', salary: 5000, position: 'Developer' },
        { id: 2, name: 'سارة محمد', salary: 4500, position: 'Designer' }
    ],
    sales: JSON.parse(localStorage.getItem('erp_sales')) || [
        { id: 101, item: 'لابتوب', amount: 15000, date: '2023-10-01' },
        { id: 102, item: 'ماوس', amount: 500, date: '2023-10-02' }
    ]
};

let currentUser = null;

// === 2. Auth System (نظام الدخول والصلاحيات) ===
function handleLogin(e) {
    e.preventDefault();
    const userIn = document.getElementById('username').value;
    const passIn = document.getElementById('password').value;

    const user = db.users.find(u => u.username === userIn && u.pass === passIn);

    if (user) {
        currentUser = user;
        document.getElementById('login-screen').style.display = 'none';
        document.getElementById('app-container').style.display = 'flex';
        
        // تحديث بيانات المستخدم
        document.getElementById('current-user').innerText = user.name;
        document.getElementById('current-role').innerText = user.role.toUpperCase();

        // تطبيق الصلاحيات (إخفاء/إظهار القوائم)
        applyPermissions();
        
        // تحميل الداشبورد
        loadModule('dashboard');
    } else {
        alert('بيانات الدخول غير صحيحة!');
    }
}

function applyPermissions() {
    const items = document.querySelectorAll('.role-protected');
    items.forEach(item => {
        const allowedRoles = item.getAttribute('data-roles').split(',');
        if (allowedRoles.includes(currentUser.role)) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

function logout() {
    location.reload();
}

// === 3. Module Loader (محرك التنقل) ===
function loadModule(moduleName) {
    const main = document.getElementById('main-content');
    
    // تحديث القائمة النشطة
    document.querySelectorAll('nav li').forEach(li => li.classList.remove('active'));
    // (يمكن إضافة كود هنا لتحديد العنصر النشط بناءً على الاسم)

    if (moduleName === 'dashboard') renderDashboard(main);
    else if (moduleName === 'hr') renderHR(main);
    else if (moduleName === 'inventory') renderInventory(main);
    else if (moduleName === 'finance') renderFinance(main);
}

// === 4. Modules Logic (منطق الوحدات) ===

// --- Dashboard ---
function renderDashboard(container) {
    // حسابات حية
    const totalSales = db.sales.reduce((sum, s) => sum + s.amount, 0);
    const totalSalaries = db.employees.reduce((sum, e) => sum + e.salary, 0);
    const netProfit = totalSales - totalSalaries;

    container.innerHTML = `
        <h2 class="module-header">نظرة عامة على المؤسسة</h2>
        <div class="stats-grid">
            <div class="stat-card">
                <h3>إجمالي المبيعات</h3>
                <div class="val" style="color:var(--success)">$${totalSales.toLocaleString()}</div>
            </div>
            <div class="stat-card">
                <h3>رواتب الموظفين</h3>
                <div class="val" style="color:var(--danger)">$${totalSalaries.toLocaleString()}</div>
            </div>
            <div class="stat-card">
                <h3>صافي الربح التقديري</h3>
                <div class="val" style="color:var(--primary)">$${netProfit.toLocaleString()}</div>
            </div>
            <div class="stat-card">
                <h3>عدد الموظفين</h3>
                <div class="val">${db.employees.length}</div>
            </div>
        </div>
        
        <div style="background:white; padding:20px; border-radius:10px;">
            <h3>توزيع الميزانية</h3>
            <div style="display:flex; height:20px; width:100%; background:#eee; border-radius:10px; overflow:hidden; margin-top:10px;">
                <div style="width:70%; background:var(--success)" title="دخل"></div>
                <div style="width:30%; background:var(--danger)" title="مصروفات"></div>
            </div>
            <div style="display:flex; justify-content:space-between; font-size:0.8rem; margin-top:5px;">
                <span>دخل (مبيعات)</span>
                <span>مصروفات (رواتب)</span>
            </div>
        </div>
    `;
}

// --- HR Module ---
function renderHR(container) {
    let html = `
        <div class="module-header">
            <h2>إدارة الموارد البشرية</h2>
            <button onclick="addEmployee()" style="background:var(--primary); color:white; border:none; padding:10px 20px; border-radius:5px; cursor:pointer;">+ موظف جديد</button>
        </div>
        <div class="table-container"> <table class="data-table">
                <thead><tr><th>ID</th><th>الاسم</th><th>الوظيفة</th><th>الراتب</th></tr></thead>
                <tbody>
    `;    
    db.employees.forEach(emp => {
        html += `<tr><td>${emp.id}</td><td>${emp.name}</td><td>${emp.position}</td><td>$${emp.salary}</td></tr>`;
    });
    html += `</tbody></table></div>`; // إغلاق الحاوية هنا
    container.innerHTML = html;
}

function addEmployee() {
    const name = prompt("اسم الموظف:");
    const salary = Number(prompt("الراتب:"));
    if(name && salary) {
        db.employees.push({ id: Date.now(), name, salary, position: 'New Hire' });
        localStorage.setItem('erp_employees', JSON.stringify(db.employees));
        loadModule('hr'); // إعادة تحميل الصفحة
    }
}

// --- Inventory/Sales Module ---
function renderInventory(container) {
    let html = `
        <div class="module-header">
            <h2>سجل المبيعات</h2>
            <button onclick="addSale()" style="background:var(--success); color:white; border:none; padding:10px 20px; border-radius:5px; cursor:pointer;">+ بيع جديد</button>
        </div>
        <div class="table-container"> <table class="data-table">
                <thead><tr><th>#</th><th>المنتج</th><th>التاريخ</th><th>القيمة</th></tr></thead>
                <tbody>
    `;    
    db.sales.forEach(sale => {
        html += `<tr><td>${sale.id}</td><td>${sale.item}</td><td>${sale.date}</td><td>$${sale.amount}</td></tr>`;
    });
    html += `</tbody></table></div>`; // إغلاق الحاوية هنا
    container.innerHTML = html;
}

function addSale() {
    const item = prompt("اسم المنتج:");
    const amount = Number(prompt("سعر البيع:"));
    if(item && amount) {
        db.sales.push({ id: Math.floor(Math.random()*1000), item, amount, date: new Date().toISOString().split('T')[0] });
        localStorage.setItem('erp_sales', JSON.stringify(db.sales));
        loadModule('inventory');
    }
}

// --- Finance Module ---
function renderFinance(container) {
    const revenue = db.sales.reduce((a, b) => a + b.amount, 0);
    const expenses = db.employees.reduce((a, b) => a + b.salary, 0);
    
    container.innerHTML = `
        <h2 class="module-header">التقرير المالي المفصل</h2>
        <div style="background:white; padding:30px; border-radius:10px;">
            <p><strong>إجمالي الدخل (Credit):</strong> <span style="color:var(--success)">+$${revenue}</span></p>
            <p><strong>إجمالي الرواتب (Debit):</strong> <span style="color:var(--danger)">-$${expenses}</span></p>
            <hr style="margin:20px 0; border-color:#eee;">
            <h1><strong>صافي الربح:</strong> <span style="color:${revenue >= expenses ? 'var(--success)' : 'var(--danger)'}">$${revenue - expenses}</span></h1>
            <p style="margin-top:20px; color:#888;">* هذا التقرير يتم إنشاؤه تلقائياً بناءً على مدخلات قسم المبيعات والـ HR.</p>
        </div>
    `;
}