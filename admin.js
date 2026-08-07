import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";

import { getFirestore, collection, addDoc, getDocs, onSnapshot, doc, updateDoc, deleteDoc, writeBatch } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";



// Eğer mutfak personeli admin sayfasına girmeye çalışırsa kendi paneline geri at

if (sessionStorage.getItem('adminAuth') !== 'true' || sessionStorage.getItem('userRole') !== 'admin') {

    window.location.href = 'giris.html';

}



async function sha256(message) {

    const msgBuffer = new TextEncoder().encode(message);

    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);

    const hashArray = Array.from(new Uint8Array(hashBuffer));

    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

}



window.addEventListener('DOMContentLoaded', () => {

    const girisYapildi = sessionStorage.getItem('adminAuth');

    const authModal = document.getElementById('authModal');

    

    if (girisYapildi !== 'true') {

        if (authModal) authModal.style.display = 'flex';

    }



    const loginBtn = document.getElementById('loginButton');

    if (loginBtn) {

        loginBtn.addEventListener('click', checkPassword);

    }



    const passwordInput = document.getElementById('adminPasswordInput');

    if (passwordInput) {

        passwordInput.addEventListener('keypress', (e) => {

            if (e.key === 'Enter') checkPassword();

        });

    }

});



async function checkPassword() {

    const passwordInput = document.getElementById('adminPasswordInput');

    const loginError = document.getElementById('loginError');

    const authModal = document.getElementById('authModal');

    

    const DOGRU_HASH = "00630646bb9b3383550e008f2838a3c085c94b63d364bc294363e701c6f7e580";

    const girilenHash = await sha256(passwordInput.value);



    if (girilenHash === DOGRU_HASH) {

        sessionStorage.setItem('adminAuth', 'true');

        if (authModal) authModal.style.display = 'none';

        if (loginError) loginError.style.display = 'none';

    } else {

        if (loginError) loginError.style.display = 'block';

        passwordInput.value = '';

    }

}



const firebaseConfig = window.firebaseConfig;
<script type="module" src="admin.js"></script>

const app = initializeApp(firebaseConfig);


const CLOUDINARY_CLOUD_NAME = "dqlojvwme"; 

const CLOUDINARY_UPLOAD_PRESET = "kafe_preset"; 


const db = getFirestore(app);



let orders = [];

let products = [];

let currentView = 'active'; 

let isFirstLoad = true;

let editingProductId = null;
let completedFilterStart = null;
let completedFilterEnd = null;



window.addEventListener('load', function() {

    onSnapshot(collection(db, "orders"), (snapshot) => {

        let newOrdersList = [];

        snapshot.forEach((docSnap) => {

            newOrdersList.push({ id: docSnap.id, ...docSnap.data() });

        });



        newOrdersList.sort((a, b) => {

            let timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : new Date(a.timestamp || 0).getTime();

            let timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : new Date(b.timestamp || 0).getTime();

            return timeB - timeA;

        });



        if (!isFirstLoad && newOrdersList.length > orders.length) {

            showNotification("🔔 Yeni sipariş alındı!");

        }



        orders = newOrdersList;

        isFirstLoad = false;

        if (currentView !== 'products') displayOrders();

        updateStats();

    });



    onSnapshot(collection(db, "products"), (snapshot) => {

        products = [];

        snapshot.forEach((docSnap) => {

            products.push({ id: docSnap.id, ...docSnap.data() });

        });

        if (currentView === 'products') displayProducts();

    });

});



window.openModal = (id) => document.getElementById(id).classList.add('show');

window.closeModal = (id) => {

    document.getElementById(id).classList.remove('show');

    if(id === 'productModal') resetProductForm();

};



window.openSettingsModal = async function() {

    openModal('settingsModal');

    const container = document.getElementById('qrListContainer');

    container.innerHTML = 'Masalar yükleniyor...';



    try {

        const querySnapshot = await getDocs(collection(db, "tables"));

        if (querySnapshot.empty) {

            container.innerHTML = '<div style="text-align:center; padding:15px; color:#718096;">Kayıtlı masa bulunamadı. Lütfen sağ üstteki "+ Masa Ekle" butonundan masa ekleyin.</div>';

            return;

        }



        container.innerHTML = '';

        querySnapshot.forEach((docSnap) => {

            const table = docSnap.data();

            const tableId = docSnap.id; 

            

            const baseUrl = window.location.href.substring(0, window.location.href.lastIndexOf('/'));

            const tableLink = `${baseUrl}/masa.html?no=${table.tableNumber}&reset=1`;

            const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(tableLink)}`;



            let div = document.createElement('div');

            div.style.cssText = "display: flex; align-items: center; justify-content: space-between; padding: 10px; border-bottom: 1px solid #e2e8f0; background:white; margin-bottom:8px; border-radius:8px;";

            div.innerHTML = `

                <div style="display: flex; align-items: center; gap: 10px;">

                    <img src="${qrImageUrl}" style="width: 45px; height: 45px;" alt="QR">

                    <div>

                        <strong>${table.tableName || 'Masa ' + table.tableNumber}</strong><br>

                        <small style="color:#718096;">Masa No: ${table.tableNumber}</small>

                    </div>

                </div>

                <button onclick="deleteTable('${tableId}')" style="background:#fed7d7; color:#9b2c2c; border:none; padding:6px 12px; border-radius:6px; cursor:pointer; font-size:0.85em; font-weight:bold;">🗑️ Sil</button>

            `;

            container.appendChild(div);

        });

    } catch (e) {

        container.innerHTML = '<div style="text-align:center; padding:15px; color:#e53e3e;">Masalar yüklenirken hata oluştu.</div>';

    }

};



window.deleteTable = async function(tableId) {

    if (confirm("Bu masayı silmek istediğinize emin misiniz?")) {

        try {

            await deleteDoc(doc(db, "tables", tableId));

            showNotification("Masa silindi! 🗑️");

            openSettingsModal(); 

        } catch (e) {

            alert("Masa silinemedi: " + e.message);

        }

    }

};



window.downloadAllQRPDF = async function() {

    const querySnapshot = await getDocs(collection(db, "tables"));

    if (querySnapshot.empty) { alert('İndirilecek masa yok!'); return; }



    let printWindow = window.open('', '_blank');

    let htmlContent = `<html><head><title>Masa QR Kodları</title><style>body{font-family:Arial; text-align:center;} .qr-card{display:inline-block; border:2px dashed #333; padding:20px; margin:15px; border-radius:10px;}</style></head><body>`;

    htmlContent += `<h2>Kafe Masa QR Kodları</h2><hr/>`;



    const baseUrl = window.location.href.substring(0, window.location.href.lastIndexOf('/'));

    querySnapshot.forEach((docSnap) => {

        const table = docSnap.data();

        const tableLink = `${baseUrl}/masa.html?no=${table.tableNumber}&reset=1`;

        const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(tableLink)}`;

        htmlContent += `<div class="qr-card"><h3>${table.tableName || 'Masa ' + table.tableNumber}</h3><img src="${qrImageUrl}" width="180" height="180"><br><p><b>Masa ${table.tableNumber}</b></p></div>`;

    });

    htmlContent += `</body></html>`;

    printWindow.document.write(htmlContent);

    printWindow.document.close();

    setTimeout(() => { printWindow.print(); }, 1000);

};



window.addVariantRow = function(name = '', price = 0) {

    const container = document.getElementById('variantsContainer');

    const div = document.createElement('div');

    div.className = 'variant-row';

    div.style.cssText = "display: flex; gap: 10px; margin-bottom: 8px; align-items: center;";

    div.innerHTML = `

        <input type="text" placeholder="Boyut (Örn: Büyük Boy)" value="${name}" class="var-name" style="flex:2; padding:8px; border:1px solid #e2e8f0; border-radius:8px;">

        <input type="number" placeholder="Fiyat Farkı (₺)" value="${price}" class="var-price" style="flex:1; padding:8px; border:1px solid #e2e8f0; border-radius:8px;">

        <button type="button" onclick="this.parentElement.remove()" style="background:#fed7d7; color:#9b2c2c; border:none; padding:8px 12px; border-radius:8px; cursor:pointer;">X</button>

    `;

    container.appendChild(div);

};



window.addOptionGroupRow = function(groupTitle = '', optionsStr = '') {

    const container = document.getElementById('optionGroupsContainer');

    const div = document.createElement('div');

    div.className = 'option-group-row';

    div.style.cssText = "display: flex; gap: 10px; margin-bottom: 8px; align-items: center;";

    div.innerHTML = `

        <input type="text" placeholder="Grup Adı (Şeker Tercihi)" value="${groupTitle}" class="opt-title" style="flex:1.5; padding:8px; border:1px solid #e2e8f0; border-radius:8px;">

        <input type="text" placeholder="Seçenekler (Şekersiz, Orta, Şekerli)" value="${optionsStr}" class="opt-values" style="flex:2.5; padding:8px; border:1px solid #e2e8f0; border-radius:8px;">

        <button type="button" onclick="this.parentElement.remove()" style="background:#fed7d7; color:#9b2c2c; border:none; padding:8px 12px; border-radius:8px; cursor:pointer;">X</button>

    `;

    container.appendChild(div);

};



window.saveProduct = async function() {

    const name = document.getElementById('prodName').value;

    const category = document.getElementById('prodCategory').value;

    const price = document.getElementById('prodPrice').value;

    const description = document.getElementById('prodDesc').value;

    const fileInput = document.getElementById('prodImageFile');

    let imageUrl = document.getElementById('prodImage').value;



    if (!name || !price) { alert("Ürün adı ve fiyatı zorunludur!"); return; }



    const variants = [];

    document.querySelectorAll('.variant-row').forEach(row => {

        const vName = row.querySelector('.var-name').value;

        const vPrice = Number(row.querySelector('.var-price').value) || 0;

        if (vName) variants.push({ name: vName, priceDiff: vPrice });

    });



    const optionGroups = [];

    document.querySelectorAll('.option-group-row').forEach(row => {

        const gTitle = row.querySelector('.opt-title').value;

        const gVals = row.querySelector('.opt-values').value.split(',').map(v => v.trim()).filter(v => v);

        if (gTitle && gVals.length > 0) optionGroups.push({ title: gTitle, options: gVals });

    });



    if (fileInput.files && fileInput.files[0]) {

        const formData = new FormData();

        formData.append("file", fileInput.files[0]);

        formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

        const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, { method: "POST", body: formData });

        const data = await res.json();

        if (data.secure_url) imageUrl = data.secure_url;

    }



    const productData = { name, category: category || "Genel", price: Number(price), description, imageUrl, variants, optionGroups };



    if (editingProductId) {

        await updateDoc(doc(db, "products", editingProductId), productData);

        showNotification("Ürün güncellendi!");

    } else {

        await addDoc(collection(db, "products"), productData);

        showNotification("Yeni ürün eklendi!");

    }

    closeModal('productModal');

    resetProductForm();

};



window.editProduct = function(id) {

    const product = products.find(p => p.id === id);

    if (!product) return;

    editingProductId = id;

    document.getElementById('modalTitle').textContent = "✏️ Ürünü Düzenle";

    document.getElementById('prodName').value = product.name;

    document.getElementById('prodCategory').value = product.category;

    document.getElementById('prodPrice').value = product.price;

    document.getElementById('prodDesc').value = product.description || '';

    document.getElementById('prodImage').value = product.imageUrl || '';



    document.getElementById('variantsContainer').innerHTML = '';

    if (product.variants) product.variants.forEach(v => addVariantRow(v.name, v.priceDiff));



    document.getElementById('optionGroupsContainer').innerHTML = '';

    if (product.optionGroups) product.optionGroups.forEach(g => addOptionGroupRow(g.title, g.options.join(', ')));



    openModal('productModal');

};



window.deleteProduct = async function(id) {

    if (confirm("Silinsin mi?")) await deleteDoc(doc(db, "products", id));

};



function resetProductForm() {

    editingProductId = null;

    document.getElementById('modalTitle').textContent = "☕ Yeni Ürün Ekle";

    document.getElementById('prodName').value = '';

    document.getElementById('prodCategory').value = '';

    document.getElementById('prodPrice').value = '';

    document.getElementById('prodDesc').value = '';

    document.getElementById('prodImageFile').value = '';

    document.getElementById('variantsContainer').innerHTML = '';

    document.getElementById('optionGroupsContainer').innerHTML = '';

}



window.saveTable = async function() {

    const tableNumber = document.getElementById('tableNum').value;

    const tableName = document.getElementById('tableNameInput').value;

    if (!tableNumber) { alert("Lütfen masa numarası giriniz."); return; }

    

    await addDoc(collection(db, "tables"), { 

        tableNumber: Number(tableNumber), 

        tableName: tableName || `Masa ${tableNumber}` 

    });

    

    showNotification("Masa eklendi!");

    closeModal('tableModal');

    document.getElementById('tableNum').value = '';

    document.getElementById('tableNameInput').value = '';

};

function parseTurkishDate(value) {
    if (!value || typeof value !== 'string') {
        return null;
    }

    const match = value.match(
        /(\d{1,2})[.\-/](\d{1,2})[.\-/](\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?/
    );

    if (match) {
        const day = Number(match[1]);
        const month = Number(match[2]) - 1;
        const year = Number(match[3]);
        const hour = Number(match[4]);
        const minute = Number(match[5]);
        const second = Number(match[6] || 0);

        const date = new Date(
            year,
            month,
            day,
            hour,
            minute,
            second
        );

        return isNaN(date.getTime())
            ? null
            : date;
    }

    const normalDate = new Date(value);

    return isNaN(normalDate.getTime())
        ? null
        : normalDate;
}

function getOrderDate(order) {
    if (order.completedAt?.toDate) {
        return order.completedAt.toDate();
    }

    if (order.completedAt?.toMillis) {
        return new Date(order.completedAt.toMillis());
    }

    if (order.completedAt) {
        const completedDate = new Date(order.completedAt);

        if (!isNaN(completedDate.getTime())) {
            return completedDate;
        }
    }

    if (order.createdAt?.toDate) {
        return order.createdAt.toDate();
    }

    if (order.createdAt?.toMillis) {
        return new Date(order.createdAt.toMillis());
    }

    if (order.createdAt) {
        const createdDate = new Date(order.createdAt);

        if (!isNaN(createdDate.getTime())) {
            return createdDate;
        }
    }

    if (order.timestamp) {
        return parseTurkishDate(order.timestamp);
    }

    return null;
}

function formatOrderDate(order) {
    const date = getOrderDate(order);

    if (!date) {
        return 'Tarih bilgisi yok';
    }

    return date.toLocaleString('tr-TR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

window.applyCompletedFilter = function () {
    const startDateElement =
        document.getElementById('filterStartDate');

    const startTimeElement =
        document.getElementById('filterStartTime');

    const endDateElement =
        document.getElementById('filterEndDate');

    const endTimeElement =
        document.getElementById('filterEndTime');

    if (
        !startDateElement ||
        !startTimeElement ||
        !endDateElement ||
        !endTimeElement
    ) {
        alert('Filtre alanları admin123.html içinde bulunamadı.');
        return;
    }

    const startDate = startDateElement.value;
    const startTime = startTimeElement.value || '00:00';

    const endDate = endDateElement.value;
    const endTime = endTimeElement.value || '23:59';

    completedFilterStart = startDate
        ? new Date(`${startDate}T${startTime}:00`)
        : null;

    completedFilterEnd = endDate
        ? new Date(`${endDate}T${endTime}:59`)
        : null;

    if (
        completedFilterStart &&
        completedFilterEnd &&
        completedFilterStart > completedFilterEnd
    ) {
        alert('Başlangıç tarihi, bitiş tarihinden sonra olamaz.');

        completedFilterStart = null;
        completedFilterEnd = null;

        return;
    }

    displayOrders();
};

window.clearCompletedFilter = function () {
    completedFilterStart = null;
    completedFilterEnd = null;

    const startDate =
        document.getElementById('filterStartDate');

    const startTime =
        document.getElementById('filterStartTime');

    const endDate =
        document.getElementById('filterEndDate');

    const endTime =
        document.getElementById('filterEndTime');

    const info =
        document.getElementById('completedFilterInfo');

    if (startDate) {
        startDate.value = '';
    }

    if (startTime) {
        startTime.value = '00:00';
    }

    if (endDate) {
        endDate.value = '';
    }

    if (endTime) {
        endTime.value = '23:59';
    }

    if (info) {
        info.textContent = '';
    }

    displayOrders();
};

window.switchTab = function(view) {
    currentView = view;

    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');

        if (
            item.getAttribute('onclick')?.includes(view)
        ) {
            item.classList.add('active');
        }
    });

    const topActions =
        document.getElementById('topActions');

    const completedFilterPanel =
        document.getElementById('completedFilterPanel');

    if (completedFilterPanel) {
        completedFilterPanel.style.display =
            view === 'completed'
                ? 'block'
                : 'none';
    }

    if (view === 'products') {
        document.getElementById('sectionTitle').textContent =
            'Ürün Yönetimi';

        document.getElementById('sectionDesc').textContent =
            'Menü ürünlerini yönetin.';

        document.getElementById('gridHeading').textContent =
            'Kayıtlı Menü Ürünleri';

        topActions.style.display = 'none';

        displayProducts();

        return;
    }

    if (view === 'active') {
        document.getElementById('sectionTitle').textContent =
            'Yeni Siparişler (Mutfak)';

        document.getElementById('gridHeading').textContent =
            'Gelen ve Hazırlanan Siparişler';
    } else if (view === 'kasa') {
        document.getElementById('sectionTitle').textContent =
            'Kasa Paneli';

        document.getElementById('gridHeading').textContent =
            'Ödeme Bekleyen Kasadaki Masalar';
    } else if (view === 'completed') {
        document.getElementById('sectionTitle').textContent =
            'Tamamlanan Siparişler';

        document.getElementById('gridHeading').textContent =
            'Arşivlenen Ödenenler';
    }

    document.getElementById('sectionDesc').textContent =
        'Anlık kafe sipariş ve kasa yönetimi';

    topActions.style.display = 'flex';

    displayOrders();
};


window.displayOrders = function() {
    const ordersGrid =
        document.getElementById('ordersGrid');

    let filteredOrders = [];

    if (currentView === 'active') {
        filteredOrders = orders.filter(order =>
            !order.completed &&
            order.status !== 'Kasada'
        );
    } else if (currentView === 'kasa') {
        filteredOrders = orders.filter(order =>
            !order.completed &&
            order.status === 'Kasada'
        );
    } else if (currentView === 'completed') {
        filteredOrders = orders.filter(order => {
            if (!order.completed) {
                return false;
            }

            const orderDate = getOrderDate(order);

            if (!orderDate) {
                return (
                    !completedFilterStart &&
                    !completedFilterEnd
                );
            }

            if (
                completedFilterStart &&
                orderDate < completedFilterStart
            ) {
                return false;
            }

            if (
                completedFilterEnd &&
                orderDate > completedFilterEnd
            ) {
                return false;
            }

            return true;
        });

        const completedFilterInfo =
            document.getElementById('completedFilterInfo');

        if (completedFilterInfo) {
            if (
                completedFilterStart ||
                completedFilterEnd
            ) {
                const startText = completedFilterStart
                    ? completedFilterStart.toLocaleString(
                        'tr-TR',
                        {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                        }
                    )
                    : 'Başlangıç sınırı yok';

                const endText = completedFilterEnd
                    ? completedFilterEnd.toLocaleString(
                        'tr-TR',
                        {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                        }
                    )
                    : 'Bitiş sınırı yok';

                completedFilterInfo.textContent =
                    `${startText} ile ${endText} arasında ` +
                    `${filteredOrders.length} sipariş bulundu.`;
            } else {
                completedFilterInfo.textContent =
                    `Toplam ${filteredOrders.length} tamamlanan sipariş bulunuyor.`;
            }
        }
    }

    filteredOrders.sort((a, b) => {
        const dateA = getOrderDate(a);
        const dateB = getOrderDate(b);

        return (
            (dateB?.getTime() || 0) -
            (dateA?.getTime() || 0)
        );
    });

    if (filteredOrders.length === 0) {
        ordersGrid.innerHTML = `
            <div class="no-orders">
                <i>📋</i>
                <div>Seçilen kriterlere uygun sipariş bulunmuyor.</div>
            </div>
        `;

        return;
    }

    ordersGrid.innerHTML = filteredOrders.map(order => {
        let statusBadgeColor = '#f2994a';

        if (order.status === 'Hazırlanıyor') {
            statusBadgeColor = '#3182ce';
        }

        if (order.status === 'Hazır') {
            statusBadgeColor = '#d69e2e';
        }

        if (order.status === 'Kasada') {
            statusBadgeColor = '#e53e3e';
        }

        if (
            order.completed ||
            order.status === 'Ödendi'
        ) {
            statusBadgeColor = '#38a169';
        }

        const itemsHtml = order.items
            ? Object.values(order.items).map(item => `
                <div
                    style="
                        display:flex;
                        justify-content:space-between;
                        padding:4px 0;
                        border-bottom:1px dashed #edf2f7;
                    "
                >
                    <span>
                        ${item.name}
                        <b>(${item.quantity}x)</b>
                    </span>

                    <span
                        style="
                            color:#f2994a;
                            font-weight:600;
                        "
                    >
                        ₺${item.price * item.quantity}
                    </span>
                </div>
            `).join('')
            : '';

        let buttonsHtml = '';

        if (currentView === 'active') {
            if (
                !order.status ||
                order.status === 'Bekliyor'
            ) {
                buttonsHtml += `
                    <button
                        class="btn-primary"
                        style="
                            flex:1;
                            padding:6px;
                            font-size:0.8em;
                            background:#3182ce;
                        "
                        onclick="updateOrderStatus(
                            '${order.id}',
                            'Hazırlanıyor'
                        )"
                    >
                        Hazırlanıyor
                    </button>
                `;
            }

            if (order.status === 'Hazırlanıyor') {
                buttonsHtml += `
                    <button
                        class="btn-primary"
                        style="
                            flex:1;
                            padding:6px;
                            font-size:0.8em;
                            background:#d69e2e;
                        "
                        onclick="updateOrderStatus(
                            '${order.id}',
                            'Hazır'
                        )"
                    >
                        Hazır
                    </button>
                `;
            }

            buttonsHtml += `
                <button
                    class="btn-primary"
                    style="
                        flex:1;
                        padding:6px;
                        font-size:0.8em;
                        background:#e53e3e;
                    "
                    onclick="updateOrderStatus(
                        '${order.id}',
                        'Kasada'
                    )"
                >
                    Kasaya Gönder
                </button>
            `;
        }

        if (currentView === 'kasa') {
            buttonsHtml += `
                <button
                    class="btn-primary"
                    style="
                        flex:1;
                        padding:8px;
                        font-size:0.9em;
                        background:#38a169;
                    "
                    onclick="updateOrderStatus(
                        '${order.id}',
                        'Ödendi'
                    )"
                >
                    💵 Ödendi (Kapat)
                </button>
            `;
        }

        if (currentView === 'completed') {
            buttonsHtml += `
                <button
                    class="btn-primary"
                    style="
                        flex:1;
                        padding:6px;
                        font-size:0.8em;
                        background:#2f855a;
                        cursor:default;
                    "
                    disabled
                >
                    Tamamlandı
                </button>
            `;
        }

        return `
            <div
                class="order-card ${
                    order.completed
                        ? 'completed'
                        : ''
                }"
            >
                <div class="order-header">
                    <div class="table-tag">
                        Masa ${order.tableNumber}
                    </div>

                    <div
                        style="
                            font-size:0.8em;
                            color:${statusBadgeColor};
                            font-weight:bold;
                        "
                    >
                        ${order.status || 'Bekliyor'}
                    </div>
                </div>

                <div
                    style="
                        font-size:0.8em;
                        color:#718096;
                        margin-bottom:12px;
                        background:#f8fafc;
                        padding:7px 9px;
                        border-radius:8px;
                    "
                >
                    🕒 ${formatOrderDate(order)}
                </div>

                <div
                    style="
                        margin-bottom:12px;
                        font-size:0.9em;
                    "
                >
                    ${itemsHtml}
                </div>

                <div
                    style="
                        display:flex;
                        justify-content:space-between;
                        font-weight:bold;
                        font-size:0.95em;
                        border-top:1px solid #e2e8f0;
                        padding-top:8px;
                        margin-bottom:12px;
                    "
                >
                    <span>Toplam:</span>

                    <span style="color:#f2994a;">
                        ₺${order.totalPrice || 0}
                    </span>
                </div>

                <div
                    style="
                        display:flex;
                        gap:6px;
                        flex-wrap:wrap;
                    "
                >
                    ${buttonsHtml}

                    <button
                        class="action-btn"
                        style="
                            width:auto;
                            padding:6px 10px;
                            font-size:0.8em;
                            background:#fed7d7;
                            color:#9b2c2c;
                            justify-content:center;
                        "
                        onclick="deleteOrder('${order.id}')"
                    >
                        Sil
                    </button>
                </div>
            </div>
        `;
    }).join('');
};



window.updateOrderStatus = async function(id, newStatus) {
    try {
        const updateData = {
            status: newStatus
        };

        if (newStatus === 'Ödendi') {
            updateData.completed = true;
            updateData.completedAt = new Date();
        }

        await updateDoc(
            doc(db, 'orders', id),
            updateData
        );

        showNotification(
            `Sipariş durumu: ${newStatus}`
        );
    } catch (error) {
        console.error(
            'Sipariş güncellenemedi:',
            error
        );

        alert(
            'Sipariş durumu güncellenemedi.'
        );
    }
};


window.displayProducts = function() {

    const ordersGrid = document.getElementById('ordersGrid');

    let html = `<div style="grid-column: 1/-1; display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;"><h4 style="color:#4a5568;">Ürünler (${products.length})</h4><button class="btn-primary" onclick="openModal('productModal')">+ Yeni Ürün Ekle</button></div>`;



    if (products.length === 0) {

        ordersGrid.innerHTML = html + `<div class="no-orders"><div>Ürün bulunmuyor.</div></div>`;

        return;

    }

    

    html += products.map(product => `

        <div class="order-card" style="display: flex; flex-direction: column; justify-content: space-between;">

            <div>

                ${product.imageUrl ? `<img src="${product.imageUrl}" style="width:100%; height:120px; object-fit:cover; border-radius:10px; margin-bottom:10px;" alt="">` : ''}

                <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:5px;">

                    <h4 style="font-size:1em; color:#2d3748;">${product.name}</h4>

                    <span style="color:#f2994a; font-weight:bold;">₺${product.price}</span>

                </div>

                <div style="font-size:0.8em; background:#edf2f7; display:inline-block; padding:2px 8px; border-radius:6px; color:#4a5568; margin-bottom:8px;">${product.category || 'Genel'}</div>

                <p style="font-size:0.85em; color:#718096; margin-bottom:15px;">${product.description || ''}</p>

            </div>

            <div style="display: flex; gap: 8px; border-top:1px solid #edf2f7; padding-top:10px;">

                <button class="btn-primary" style="flex:1; padding:6px; font-size:0.8em; background:#3182ce;" onclick="editProduct('${product.id}')">Düzenle</button>

                <button class="action-btn" style="width: auto; padding:6px 10px; font-size:0.8em; background:#fed7d7; color:#9b2c2c; justify-content:center;" onclick="deleteProduct('${product.id}')">Sil</button>

            </div>

        </div>

    `).join('');



    ordersGrid.innerHTML = html;

};



window.updateStats = function() {

    document.getElementById('totalOrders').textContent = orders.length;

    document.getElementById('pendingOrders').textContent = orders.filter(o => !o.completed).length;

    document.getElementById('totalRevenue').textContent = `₺${orders.reduce((t, o) => t + (o.totalPrice || 0), 0)}`;

};



window.deleteOrder = async (id) => { if(confirm("Silinsin mi?")) await deleteDoc(doc(db, "orders", id)); };



window.exportOrders = function() {

    if (orders.length === 0) { alert('Sipariş yok!'); return; }

    let csv = "Masa,Tarih,Urun,Miktar,Birim,Toplam,Durum\n";

    orders.forEach(o => {

        if(o.items) Object.values(o.items).forEach(i => {

            csv += `${o.tableNumber},${o.timestamp},"${i.name}",${i.quantity},${i.price},${i.quantity*i.price},${o.status||'Bekliyor'}\n`;

        });

    });

    const link = document.createElement("a");

    link.setAttribute("href", encodeURI("data:text/csv;charset=utf-8," + csv));

    link.setAttribute("download", `rapor.csv`);

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

};



window.clearAllOrders = async function() {

    if (confirm('Tüm siparişler silinecek?')) {

        const batch = writeBatch(db);

        orders.forEach(o => batch.delete(doc(db, "orders", o.id)));

        await batch.commit();

    }

};



window.showNotification = function(msg) {

    const notif = document.getElementById('notification');

    notif.textContent = msg;

    notif.classList.add('show');

    setTimeout(() => notif.classList.remove('show'), 3000);

}; 

