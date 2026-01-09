/**
 * E-posta gönderme servisi örneği
 * 
 * Bu dosya gerçek backend API entegrasyonu için bir örnektir.
 * Gerçek uygulamada bu servisi kullanarak e-posta gönderebilirsiniz.
 * 
 * Kullanım:
 * 1. Bu dosyayı `emailService.js` olarak kopyalayın
 * 2. Backend API URL'inizi ekleyin
 * 3. `forgotPasswordService.js` içinde bu servisi import edin
 */

const API_BASE_URL = 'https://your-backend-api.com/api';

/**
 * Doğrulama kodu e-postası gönder
 * @param {string} email - Alıcı e-posta adresi
 * @param {string} code - 6 haneli doğrulama kodu
 * @returns {Promise<{success: boolean}>}
 */
export const sendVerificationEmail = async (email, code) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/send-verification-code`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Gerekirse Authorization header ekleyin
        // 'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        email: email.toLowerCase(),
        code: code,
        type: 'password-reset',
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'E-posta gönderilemedi');
    }

    const data = await response.json();
    return { success: true, ...data };
  } catch (error) {
    console.error('E-posta gönderme hatası:', error);
    throw error;
  }
};

/**
 * Backend API örneği (Node.js/Express):
 * 
 * POST /api/auth/send-verification-code
 * Body: { email: string, code: string, type: string }
 * 
 * Backend'de şu işlemler yapılmalı:
 * 1. E-posta adresinin kayıtlı olup olmadığını kontrol et
 * 2. Doğrulama kodunu veritabanına kaydet (süre sınırı ile)
 * 3. E-posta servisi (SendGrid, Mailgun, AWS SES, vb.) ile e-posta gönder
 * 4. Güvenlik için: E-posta kayıtlı olsa da olmasa da aynı response döndür
 * 
 * Örnek e-posta içeriği:
 * Konu: Şifre Sıfırlama Doğrulama Kodu
 * İçerik: 
 *   Merhaba,
 *   
 *   Şifre sıfırlama işlemi için doğrulama kodunuz: 123456
 *   Bu kod 5 dakika geçerlidir.
 *   
 *   Eğer bu işlemi siz yapmadıysanız, bu e-postayı görmezden gelebilirsiniz.
 */






