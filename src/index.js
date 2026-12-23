
const MODEL = "gemini-3.5-flash-lite";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return Response.json({
        ok: true,
        aiConfigured: !!env.GEMINI_API_KEY
      });
    }

    if (url.pathname !== "/api/ai") {
      return env.ASSETS.fetch(request);
    }

    if (request.method !== "POST") {
      return Response.json(
        { error: "Method not allowed" },
        { status: 405 }
      );
    }

    if (!env.GEMINI_API_KEY || !env.AUTODROP_ACCESS_CODE) {
      return Response.json(
        { error: "تنظیمات محرمانه در Cloudflare کامل نیست." },
        { status: 503 }
      );
    }

    if (
      request.headers.get("X-AutoDrop-Code") !==
      env.AUTODROP_ACCESS_CODE
    ) {
      return Response.json(
        { error: "رمز دسترسی نادرست است." },
        { status: 401 }
      );
    }

    let data;

    try {
      data = await request.json();
    } catch {
      return Response.json(
        { error: "درخواست نامعتبر است." },
        { status: 400 }
      );
    }

    const product = String(data.product || "").trim().slice(0, 120);
    const market = String(data.market || "").slice(0, 80);

    const cost = Number(data.cost || 0);
    const shipping = Number(data.shipping || 0);
    const price = Number(data.price || 0);

    if (!product) {
      return Response.json(
        { error: "نام محصول را وارد کنید." },
        { status: 400 }
      );
    }

    if (![cost, shipping, price].every(Number.isFinite)) {
      return Response.json(
        { error: "قیمت‌ها نامعتبر است." },
        { status: 400 }
      );
    }

    const prompt = `
به زبان دری ساده یک ارزیابی محتاطانه از محصول دراپ‌شیپینگ بده.

محصول: ${product}
بازار: ${market}
قیمت خرید: ${cost}
هزینه ارسال: ${shipping}
قیمت فروش: ${price}
سود خام تقریبی: ${price - cost - shipping}

پاسخ شامل این موارد باشد:
۱. مزایای محصول
۲. ریسک‌های احتمالی
۳. پرسش‌هایی که باید از فروشنده پرسیده شود
۴. پیشنهاد یک آزمایش کوچک

فقط از اطلاعات ورودی استفاده کن.
ادعا نکن که تقاضای زنده یا موجودی فروشنده را بررسی کرده‌ای.
هیچ خرید یا سفارش خودکار انجام نده.
`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: prompt }]
              }
            ]
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        return Response.json(
          {
            error:
              result.error?.message ||
              "خطا از سرویس هوش مصنوعی"
          },
          { status: 502 }
        );
      }

      const analysis =
        result.candidates?.[0]?.content?.parts
          ?.map(part => part.text || "")
          .join("\n") || "پاسخی دریافت نشد.";

      return Response.json({ analysis });

    } catch {
      return Response.json(
        { error: "اتصال به سرویس هوش مصنوعی برقرار نشد." },
        { status: 502 }
      );
    }
  }
};
