# Son Sıra • Kimya Dersi • 3.0

Önceki sürümü GitHub’a yüklediysen bu güncelleme için yalnızca **public/index.html** dosyasını aynı konumda değiştirmen yeterli. Herkes güncel sayfayı yenileyerek yeni bir odaya katılsın. Kaynak kodu ayrıca geliştireceksen paketin tamamını kullan.

Tek kişilik deneme için **public/index.html** dosyasını WebGL 2 destekli bir tarayıcıda aç. **Botlarla oyna** düğmesine bas, karakterini ve sıranı seç, **Dersi başlat** düğmesine bas. Oyun dosyasında kapak, 3B sınıf, ses efektleri ve yazı tipleri gömülü. Botlarla oynamak için internet gerekmez.

## Vercel’de yayımlama

1. ZIP’i çıkar. **public** klasörünü ve **vercel.json** dosyasını aynı seviyede tut. Sadece bu ikisi yayına yeter.
2. Bunları kendi GitHub depona yükle. Vercel’de projeyi içe aktar. Proje kökü olarak **public** klasörünün bir üstünü seç.
3. Framework Preset alanında **Other** seç. Build Command alanını boş bırak. Çıktı klasörü **public** olarak ayarlı. Deploy ile yayımla.
4. Açılan HTTPS adresini paylaş. Bir kişi **Oda oluştur** düğmesine basıp adını ve karakterini seçsin. Altı karakterli oda koduna basınca kod kopyalanır. **Davet linki** doğrudan odaya katılma penceresini açar.
5. Herkes girince kurucu **Odayı kilitle** düğmesine bassın. Bu aşamada yeni oyuncu giremez. Eksik arkadaş varsa kurucu **Kilidi aç** ile katılıma izin verebilir. Oda kilitliyken sadece kurucu **Dersi başlat** düğmesine basabilir.
6. Oda kurucu dahil 2–30 kişiyle oynanır. Çevrim içi oyunda kimsenin oturmadığı yerler boş kalır. Botlar sadece tek kişilik oyunda vardır. Maç bitince kurucu **Yeniden oyna** ile katılıma açık lobiye dönebilir.

Kendi kurulumunu değiştirmediysen veritabanı veya API anahtarı gerekmez. Varsayılan internet sürümünde ilk bağlantı için PeerJS Cloud ve oyun verileri için WebRTC veri kanalları kullanılır. Odayı açan tarayıcı oyun durumunu yönetir. Sekmeyi önde tut ve cihazı uykuya alma. Oda sahibi kapatırsa maç biter. Diğer oyuncular bağlantıyı kesince elenir. Bazı okul ağlarında WebRTC bağlantıları engellenebilir. 30 kişiyle oynarken oda sahibinin iyi bir yükleme bağlantısı olması faydalı olur.

Oda kodunu yalnızca oynayacak arkadaşlarınla paylaş. Takma ad kullan. Fısıltıları oyunda sadece iki sıra arkadaşı görür. Mesajlar oda sahibinin cihazı üzerinden iletilir. Kişisel bilgi paylaşma. Kamera düğmesi yalnızca oyun içindeki bakış açısını değiştirir.

## Konuşma

**C** veya **Konuş** varsayılan olarak karakterin hazır sesini çalar. **Ayarlar → C ile canlı mikrofon** seçeneğini açtıysan çevrim içi maçta C’ye veya Konuş düğmesine basılı tuttuğun sürece odadaki herkes seni duyar. Tuşu bırakınca veya sekmeden ayrılınca mikrofon kapanır. Oyun mikrofon sesini kaydetmez. Ses, oda sahibinin tarayıcısı üzerinden katılımcılara iletilir. Hoca konuştuğunu görebilir. Sadece sıra arkadaşına yazmak için **T** kullan.

Canlı mikrofon için HTTPS veya localhost kullan. İlk kullanımda tarayıcının mikrofon izni gerekir. İzin vermezsen oyun hazır seslere döner. **Küfürleri filtrele** seçeneği oyunun kendi repliklerini etkiler. Diğer oyuncuların mikrofonlarını ve yazışmalarını filtrelemez.

## Dersin kuralları

- Beş sıranın her birinde pencere, orta ve kapı tarafında birer çift kişilik sıra var. Lobide sarı işaret senin yerini gösterir. Ders kendi gözünden başlar. Fareyi tıklamadan sağa ve sola hareket ettir. Yukarı ve aşağı bakmak için fareyi basılı tutarak sürükle. Telefonda parmağını kaydır.
- Hoca tahtaya bakarken hareketlerini göremez. Gürültü öfkeyi yükseltir. Dönüş uyarısında etkin harekete tekrar dokun veya boşluk tuşuna bas. Sınav kâğıdında **Sus** düğmesini kullanabilirsin. Hoca sınıfı izlerken hareketini sürdürürsen yakalanırsın. Her seferinde bir kişiyi yakalar. Yakalanınca animasyon oynar ve kalanları izlersin.
- Sıkıntı çubuğunu boşaltmak için hareketini tamamla veya sınavda doğru cevap ver. 18 saniyelik süre bittiğinde hoca sınıfa baktığı an istemsizce kıkırdayabilirsin.
- Sınav 24 saniye sürer. Üç sorunun her doğru cevabı 15 puan kazandırır. **Kopya çek** arkadaşının işaretlediği cevabı alır. Arkadaşın boş bıraktıysa sıradaki eski nottan doğru cevabı görürsün. Sınav sıranın üzerinde açılır. Şıkları doğrudan kâğıda tıklayarak ya da 1, 2, 3 tuşlarıyla işaretle. **Tahtaya bak** ile başını kaldırıp **Kâğıda bak** ile geri dönebilirsin.
- 170 saniyeden sonra eleme hızlanır. Düşük puanlı bir oyuncu kıkırdamaya başlar. Eşitlikte kurayla seçilir. En son sınıfta kalan kazanır.
- Öğretmenin ve öğrencilerin bazı tepkilerinde argo, küfür ve çizgi film tarzında tokat efekti vardır. Hoca, yüklenen fotoğraftan esinlenilen kurgusal bir oyun karakteridir. Replikler gerçek kişiden alıntı değildir. Özgün fotoğraf dağıtılan dosyalara dahil edilmedi.

| Tuş | İşlev |
| --- | --- |
| 1 | Islık |
| C | Konuş. Canlı mikrofon açıksa basılı tut |
| 2 | Karakterin hazır konuşma sesi |
| 3 | Küfür |
| 4 | Sıraya dört kez vurarak ritim tut |
| 5 | Kâğıt uçak fırlat |
| Boşluk | Hareketi durdur |
| T | Sıra arkadaşına yaz |
| K | Sınavda kopya çek |
| A / D veya sol ve sağ ok | Sağa sola bak |
| W / S veya yukarı ve aşağı ok | Başını kaldır veya indir |
| R | Tahtaya dön. Elendiysen izleyici kamerasını değiştir |
| E | Sınav kâğıdına bak veya başını kaldır |
| 1–3 (kâğıda bakarken) | A, B veya C şıkkını işaretle |

Telefonda ekran düğmelerini kullan. Özellikle sınıfın tamamını görmek için yatay tut. Performans düşerse Ayarlar menüsünden Akıcı'yı seç.

## Ses kayıtları

Hocanın kısa bağırma ve susturma tepkileri, öğrencinin küfür, fısıltı ve gülme sesleri ile sınıf efektleri dosyaya gömülüdür. Sesler kurgusaldır. Hoca küfür ettiğinde bağırış, masaya vurma ve kısa bir zil duyulur. Hocanın tam replikleri ve öğrencilerin yeni ağır küfürleri yazıyla gösterilir. Öğrenci küfürlerinde aynı kısa ses kaydı çalar. Ayarlar menüsünde iki ses örneğini dinleyebilirsin. Kendi tam replik kayıtlarını **Ayarlar → Ek öğretmen kayıtları** bölümünde 01.mp3 ile 18.mp3 arasında seçerek o sekmede kullanabilirsin. Kayıtlar diğer oyunculara gönderilmez.

Kendi ses dosyalarını herkes için oyuna gömmek istersen **assets/ses/** klasörüne aşağıdaki numaralarla koy. Ardından kaynak koddan yeniden derle ve güncellenen **public/index.html** dosyasını yayımla. Eksik numaralarda varsayılan tepkiler korunur.

- **01.mp3**  Evet çocuklar, açın defterleri. Bugün konumuz kimyasal bağlar.
- **02.mp3**  İki hidrojen, bir oksijen. İşte size su.
- **03.mp3**  Atomun merkezinde çekirdek bulunur.
- **04.mp3**  Nerede kalmıştık? Hah, iyonik bağlar.
- **05.mp3**  Şu denklemi de defterinize geçirin.
- **06.mp3**  Proton artı, elektron eksi yüklüdür.
- **07.mp3**  Çıkarın kâğıtları, küçük bir yazılı yapıyoruz.
- **08.mp3**  Gözünüz kendi kâğıdınızda olsun!
- **09.mp3**  Süre bitti, bırakın kalemleri.
- **10.mp3**  Sus lan it!
- **11.mp3**  Yeter lan piç! Konuşma lan!
- **12.mp3**  Kim ıslık çalıyor orada?
- **13.mp3**  Arka sıra, aklınızı alırım sizin!
- **14.mp3**  Ulan, burası sınıf be!
- **15.mp3**  Gördüm seni! Çık dışarı!
- **16.mp3**  O kopyayı görmedim mi sandın? Dışarı!
- **17.mp3**  Kesin şu gürültüyü!
- **18.mp3**  Bana bak! O uçağı kim attı?

## Kaynak kod ve deneme

Hazır sürümü oynamak için bu adımlara gerek yok. Kaynak kodu geliştirmek için proje klasöründe Node.js 24 ile çalıştır.

```sh
npm ci
npm run build
npm test
npm run test:room
npm start
```

- **npm run build** tek dosyalık oyunu üretir. Yayına almadan önce kaynak değişikliklerini derle.
- **npm test** sıra seçimi, yakalanma, sınav, oyuncu ayrılması, son kalan ve oyun durumu aktarımını denetler.
- **npm run test:room** aynı makinede PeerServer ve 30 istemciyle WebRTC bağlantılarını sınar. Bu test farklı internet sağlayıcılarını veya Vercel yayını kontrol etmez.
- **npm start** geliştirme amaçlı yerel eşleştirme sunucusunu 9000, oyun sayfasını 8080 portunda başlatır. Tarayıcıda http://localhost:8080 adresini aç. Yerel test odaları internet sürümünden ayrıdır.

## Kaynaklar

3B sahne Three.js ile oluşturuldu. Bağlantı için PeerJS kullanıldı. Bungee, Nunito ve Caveat yazı tipleri dahildir. Lisanslar **licenses/** altında ve HTML dosyasında yer alır.

- [Vercel statik proje ayarları](https://vercel.com/docs/builds/configure-a-build)
- [PeerServer Cloud](https://peerjs.com/server/cloud)
- [PeerJS bağlantıları](https://peerjs.com/client/faq)
- [Sınıf duvarındaki Atatürk portresi, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Atat%C3%BCrk1930syk.jpg)
