/* ===== بيانات الفنانات ===== 
   لإضافة فنانة: انسخي كتلة وحدة وغيّري الحقول. الصور تنحط بمجلد img/ والمسار نسبي لمجلد artists/.
   slug: اسم لاتيني قصير بدون مسافات (يطلع بالرابط ?a=slug)
   cover: 1 إلى 3 صور تنعرض متراكبة على بطاقتها
   works: كل عمل: img + title + desc (شرح قصير للعمل)
   instagram: اسم الحساب بدون @ (اختياري). whatsapp و email اختياريين
   whatsapp: رقم بصيغة دولية بدون + (مثلاً 9647XXXXXXXXX)
   example: true تطلع علامة «مثال»، وتنشال لما تنضاف الفنانات الحقيقيات.
   كل الفنانات هنا أمثلة تجريبية فقط (أسماء وصور ونصوص وهمية). */
window.BD_ARTISTS = [
  {
    slug: "example-1", example: true,
    name: "فنانة مثال ١", tag: "ألوان مائية", place: "بغداد",
    bio: "أرسم بالألوان المائية وأحب الألوان الهادية. أشتغل على لوحات صغيرة عن البيت والذاكرة، وتناسب أي زاوية بالبيت.",
    email: "artist-one@example.com",
    instagram: "example", /* مثال */
    whatsapp: "9647892957772", /* مثال: يروح لرقم الدعم لحد ما تنضاف أرقام الفنانات */
    cover: ["img/a1-1.svg", "img/a1-3.svg", "img/a1-2.svg"],
    works: [
      { img: "img/a1-1.svg", title: "ضوء الصبح", desc: "ألوان مائية على ورق." },
      { img: "img/a1-2.svg", title: "تلال هادية", desc: "ألوان مائية، طبقات هادية من الوردي والعنابي." },
      { img: "img/a1-3.svg", title: "باب مفتوح", desc: "اللوحة تحچي عن الباب اللي نرجع له كل مرة." },
      { img: "img/a1-4.svg", title: "فقاعات", desc: "دوائر متداخلة بألوان دافية." }
    ]
  },
  {
    slug: "example-2", example: true,
    name: "فنانة مثال ٢", tag: "خزف", place: "أربيل",
    bio: "أشتغل بالخزف بإيدي: أكواب وأواني وقطع للبيت. كل قطعة تطلع مختلفة شوية، وهذا اللي أحبه بيها.",
    email: "artist-two@example.com",
    instagram: "example",
    whatsapp: "9647892957772",
    cover: ["img/a2-1.svg", "img/a2-4.svg"],
    works: [
      { img: "img/a2-1.svg", title: "مزهرية الورد", desc: "طين مفخور، تلبيس أحمر غامق." },
      { img: "img/a2-2.svg", title: "زوج", desc: "قطعتين خزف، وحدة فاتحة ووحدة غامقة." },
      { img: "img/a2-3.svg", title: "شريطين", desc: "خطوط محفورة باليد." },
      { img: "img/a2-4.svg", title: "ثلاثية", desc: "ثلاث قطع بأحجام مختلفة، تنحط سوه." }
    ]
  },
  {
    slug: "example-3", example: true,
    name: "فنانة مثال ٣", tag: "تطريز ونسيج", place: "برلين",
    bio: "أطرّز وأنسج بالخيوط قطع للحيطان وللبيت. أحب الأنماط المكررة، وأشتغل عليها ببطء وصبر.",
    email: "artist-three@example.com",
    instagram: "example",
    whatsapp: "9647892957772",
    cover: ["img/a3-1.svg", "img/a3-3.svg", "img/a3-2.svg"],
    works: [
      { img: "img/a3-1.svg", title: "خطوط", desc: "نسيج يدوي بخيوط قطن." },
      { img: "img/a3-2.svg", title: "معينات", desc: "تطريز بنمط معينات متكرر." },
      { img: "img/a3-3.svg", title: "أقواس", desc: "تطريز بخيط واحد متكرر." },
      { img: "img/a3-4.svg", title: "موج", desc: "خطوط متموجة مطرزة باليد." }
    ]
  }
];
