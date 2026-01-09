**KoruTakip**

MQTT-TLS Tabanlı Güvenli ve Coğrafi Konum Destekli Mobil Erken Uyarı Sistemi
Bu proje, kırsal alanlarda yırtıcı hayvan kaynaklı tehditlerin güvenli, düşük gecikmeli ve
coğrafi konum destekli olarak kullanıcıya iletilmesini amaçlayan bir mobil erken uyarı sistemi prototipidir.

Sistem; sahadan gelen tehdit verilerini MQTT protokolü üzerinden TLS ile şifreleyerek alır,
doğrular ve React Native tabanlı mobil uygulama üzerinden kullanıcılara anlık bildirim olarak iletir.

**Proje Kapsamı**

1) MQTT + TLS ile güvenli veri iletimi

2)Konum tabanlı tehdit filtreleme

3)Mobil uygulama üzerinden anlık bildirim

4)Harita tabanlı tehdit görselleştirme

5)Birden fazla çiftlik/konum yönetimi

**Kapsam Dışı:**

1)Fiziksel sensör donanımı geliştirme

2)Makine öğrenmesi / görüntü işleme

3)Gerçek saha verisi ile geniş ölçekli testler

**Teknoloji Yığını**

**Mobil Uygulama**

1) React Native

2) JavaScript

3) Firebase (bildirim ve altyapı desteği)

4) Harita servisleri

**Sunucu / İletişim**

1) .NET 6 (C#)

2) MQTT Protokolü

3) TLS (SSL) şifreleme

**MQTT Broker**

1) Eclipse Mosquitto

**Gereksinimler (Bağımlılıklar)**

Bu projeyi çalıştırmak için aşağıdaki yazılımların kurulu olması gerekir:

**Genel**

1) Windows 10 / Windows 11

2) Git

**Sunucu Tarafı**

1) .NET SDK 6.0

2) Eclipse Mosquitto MQTT Broker

**Mobil Uygulama**

1) Node.js (v18+)

2) npm

3) React Native CLI

4) Android Studio (Android emülatör için) veya fiziksel Android cihaz

iOS çalıştırmak için macOS gereklidir.
