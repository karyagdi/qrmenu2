# Düzeltmeler

- `/panel` Tamamlananlar artık eski kayıt biçimlerini de tanır: `completed: true`, `completed: "true"`, `completed: 1`, ayrıca `status: "Ödendi"`, `Tamamlandı`, `completed`, `Kapandı`.
- Eski tamamlanan kayıtlarda `completedAt` yoksa `createdAt` veya `timestamp` ile tarih gösterilir/filtrelenir.
- `/giris` şifre alanı uncontrolled/ref tabanlı hale getirildi; klavye girişi doğrudan input üzerinde tutulur.
- Mutfakta `Teslim Edildi` artık siparişi otomatik `completed=true` yapmaz. Ödeme/tamamlama işlemi kasa tarafındaki `Ödendi (Kapat)` ile yapılır.
