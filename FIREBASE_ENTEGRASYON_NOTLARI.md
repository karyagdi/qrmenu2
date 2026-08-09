# Firebase entegrasyonu - 1. aşama

Bu sürümde Lovable tasarımı korunarak aşağıdaki bölümler gerçek Firebase/Firestore verisine bağlandı:

- `/menu`: `products` koleksiyonunu okur, ürün, görsel, açıklama, fiyat, varyant ve seçenek gruplarını gösterir.
- `/masa?no=1&reset=1`: QR oturumu başlatır, `reset=1` parametresini URL'den temizler, süreyi localStorage'da tutar.
- `/masa?no=1`: yalnızca aynı cihazda geçerli oturum varsa açılır.
- Sepet ve ürün özelleştirme (variants + optionGroups) aktif.
- Sipariş gönderildiğinde `orders` koleksiyonuna eski sistemle uyumlu alanlarla kayıt atılır.

Firebase bağlantısı `src/lib/firebase-client.ts` içindedir.
Firestore ürün dönüşümü ve sipariş kaydı `src/lib/firestore-menu.ts` içindedir.

Not: Oturum test süresi `src/routes/masa.tsx` içinde `SESSION_MINUTES = 1` olarak bırakıldı. Canlı kullanım öncesinde örneğin 45 yapılabilir.

Bir sonraki aşama: `/panel`, `/mutfak` ve `/giris` sayfalarını gerçek Firestore verisi ve mevcut iş akışıyla bağlamak.
