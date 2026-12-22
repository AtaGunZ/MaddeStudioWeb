import { Language, Project, Service, Fragment, Client, GalleryItem, ContentText, TeamMember } from './types';

export const CLIENTS: Client[] = [
  { id: 'wizepod', name: 'Wizepod', logo: '/works/Wizepod/Primewize Logo Kare.png' },
  { id: 'north', name: 'North', logo: '/works/North_Keyboard/north_logo.png' },
  { id: 'octopus', name: 'Octopus', logo: '/works/Octopus/octopus_Logo.webp' },
  { id: 'reeder', name: 'Reeder', logo: '/works/Reeder_Fancy/reeder-logo.png' },
  { id: 'o3', name: 'O3 Layer', logo: '/works/o3_Layer/o3_logo.png' },
  { id: 'hiltar', name: 'Hiltar', logo: '/works/Hiltar/Hiltar_Logo.png' },
  { id: 'age-soft', name: 'Age Soft', logo: '/works/Age_Soft/agesoft_logo.png' },
  { id: 'cankaya', name: 'Özel Çankaya Hastanesi', logo: '/works/ACL_Reconstruction/cankaya_logo.png' },
];





export const TEXTS = {
  hero: {
    slogan: {
      [Language.EN]: "ideas, made material.",
      [Language.TR]: "fikirler, maddede somutlaşır."
    }
  },
  manifesto: {
    p1: {
      [Language.EN]: "We believe every idea has a structure.",
      [Language.TR]: "Her fikir bir yapı barındırır."
    },
    p2: {
      [Language.EN]: "Design is the act of revealing that structure and giving it form.",
      [Language.TR]: "Tasarım, bu yapının görünür hale gelmesidir."
    },
    p3: {
      [Language.EN]: "Madde Studio works multi-disciplinary, shaping different expressions from the same underlying matter.",
      [Language.TR]: "Madde Studio multidisipliner çalışır, aynı yapıdan farklı formlar ortaya çıkarır."
    }
  },
  clients: {
    title: {
      [Language.EN]: "Clients",
      [Language.TR]: "Müşteriler"
    }
  },
  navigation: {
    works: {
      [Language.EN]: "Works",
      [Language.TR]: "İşler"
    },
    fragments: {
      [Language.EN]: "Fragments",
      [Language.TR]: "Parçalar"
    },
    contact: {
      [Language.EN]: "Contact",
      [Language.TR]: "İletişim"
    }
  },
  fragments: {
    title: {
      [Language.EN]: "Fragments",
      [Language.TR]: "Parçalar"
    },
    description: {
      [Language.EN]: "Moving from studio to cultural actor.",
      [Language.TR]: "Stüdyo olmaktan kültürel aktöre."
    }
  },
  contact: {
    title: {
      [Language.EN]: "Let's give form to an idea.",
      [Language.TR]: "Bir fikre form verelim."
    },
    mail: "info@maddestudio.com"
  },
  footer: {
    inquiries: {
      [Language.EN]: "Inquiries",
      [Language.TR]: "İletişim"
    },
    connect: {
      [Language.EN]: "Connect",
      [Language.TR]: "Bağlantıda Kalın"
    },
    rights: {
      [Language.EN]: "All rights reserved.",
      [Language.TR]: "Tüm hakları saklıdır."
    },
    backToTop: {
      [Language.EN]: "Back to top",
      [Language.TR]: "Başa dön"
    }
  },
  projectDetail: {
    back: {
      [Language.EN]: "Back to Works",
      [Language.TR]: "İşlere Dön"
    },
    client: {
      [Language.EN]: "Client",
      [Language.TR]: "Müşteri"
    },
    year: {
      [Language.EN]: "Year",
      [Language.TR]: "Yıl"
    },
    services: {
      [Language.EN]: "Services",
      [Language.TR]: "Hizmetler"
    },
    challenge: {
      [Language.EN]: "The Challenge",
      [Language.TR]: "Problem"
    },
    solution: {
      [Language.EN]: "The Solution",
      [Language.TR]: "Çözüm"
    },
    nextProject: {
      [Language.EN]: "Next Project",
      [Language.TR]: "Sıradaki Proje"
    },
    soundOn: {
      [Language.EN]: "Sound on",
      [Language.TR]: "Ses açık"
    },
    soundOff: {
      [Language.EN]: "Sound off",
      [Language.TR]: "Ses kapalı"
    }
  },
  fragmentDetail: {
    back: {
      [Language.EN]: "Back to Fragments",
      [Language.TR]: "Parçalara Dön"
    },
    previous: {
      [Language.EN]: "Previous Fragments",
      [Language.TR]: "Önceki Parçalar"
    }
  },
  studio: {
    philosophyTitle: {
      [Language.EN]: "Our Philosophy",
      [Language.TR]: "Felsefemiz"
    },
    philosophyBlocks: [
      {
        [Language.EN]: "We look at matter without dictating 'what life is', without adding artificial values and decorations. We accept the truth that design is not just us shaping matter, but matter also shaping us, our habits, and our perception.",
        [Language.TR]: "Biz, maddeye \"hayatın ne olduğunu\" dikte etmeden, üzerine yapay değerler ve süslemeler eklemeden bakarız. Tasarımın sadece bizim maddeyi şekillendirmemiz değil; maddenin de bizi, alışkanlıklarımızı ve algımızı şekillendirdiği gerçeğini kabul ederiz."
      },
      {
        [Language.EN]: "In the footsteps of Bauhaus, we solve the unknown with the known, and the complex in its simplest form. We do not look for a hidden, mystical 'representation' behind a structure, a visual, or a movement. For us, truth is not separate from the design itself, its material and its function. 'Material Design' is a stance that takes its freedom from its internal consistency, untouched by the domination of trends or imposed aesthetic perceptions.",
        [Language.TR]: "Bauhaus'un izinde, bilinmeyeni bilinenle, karmaşık olanı en yalın haliyle çözümleriz. Bir yapının, bir görselin veya bir hareketin ardında saklı, mistik bir \"temsiliyet\" aramayız. Bizim için gerçek, tasarımın kendisinden, malzemesinden ve işlevinden ayrı değildir. \"Materyal Tasarım\", üzerinde trendlerin veya dayatılmış estetik algıların tahakkümü olmayan, kendi özgürlüğünü içsel tutarlılığından alan bir duruştur."
      },
      {
        [Language.EN]: "Our design process is not stuck in a studio. For us, 'place' is not an office with drawn boundaries — it is the whole world. Madde Studio is a flaneur in this world.",
        [Language.TR]: "Tasarım sürecimiz, bir stüdyoya sıkışmış değildir. Bizim için \"yer\", sınırları çizilmiş bir ofis değil, tüm dünyadır. Madde Studio, bu dünyada bir flanördür."
      },
      {
        [Language.EN]: "We wear flanerie like an apron; we wander through digital and physical universes, we look and we see. We observe not only with our eyes but by 'knowing how to be there'. Every visualization, every animation, and every story we design is a product of this observation, of that 'place' and that 'moment'. We refuse to fit into a mold, a movement, or a label. Just like that material human trying to make their voice heard, our designs are foreign to everything but deeply connected to everything.",
        [Language.TR]: "Flanörlüğü bir önlük gibi giyer; dijital ve fiziksel evrenlerde dolaşır, bakar ve görürüz. Sadece gözle değil, \"orada olmayı bilerek\" gözlem yaparız. Tasarladığımız her görselleştirme, her animasyon ve her hikaye; bu gözlemin, o \"yer\"in ve o \"an\"ın bir ürünüdür. Bir kalıba, bir akıma veya bir etikete sığmayı reddederiz. Tıpkı sesini duyurmaya çalışan o materyal insan gibi, tasarımlarımız da her şeye yabancı ama her şeyle derinden bağlıdır."
      },
      {
        [Language.EN]: "In this medium, we create every work and every form to 'remain human' and 'touch reality'. We do not yet know the final shape of the path we have set out on; we trust the process.",
        [Language.TR]: "Biz bu mecrada; üretilen her işi, çizilen her formu \"insan kalabilmek\" ve \"gerçeğe dokunabilmek\" için yaparız. Çıktığımız yolun son şeklini şimdiden bilmeyiz; sürece güveniriz."
      },
      {
        [Language.EN]: "Preserving the freedom of our work is essential. Let our works be read, watched, criticized, and looked at again from where they couldn't be seen. Even let them be reviled. Because we believe that when all these interactions come together, a living rhythm emerges beyond a static image. This rhythm is the voice of matter itself.",
        [Language.TR]: "Çalışmalarımızın özgürlüğünü korumak esastır. İşlerimiz okunsun, izlensin, eleştirilsin, bakılamayan yerden tekrar bakılsın. Hatta yerilsin. Çünkü inanıyoruz ki; bütün bu etkileşimler bir araya geldiğinde, statik bir görüntüden öte, yaşayan bir ritim oluşur. Bu ritim, maddenin kendi sesidir."
      },
      {
        [Language.EN]: "In this age where the digital, the virtual, and the 'metamaterial' have surrounded everything, is it possible for design to remain 'material'? We think it's possible. Even necessary. To preserve our own uniqueness, our designs must also preserve their 'materiality' — their essence, their honesty. Reminding people first to breathe, then to perceive, and finally that they are not an 'object' but exist with objects...",
        [Language.TR]: "Dijitalin, sanalın ve \"metamateryal\"in her yeri sardığı bu çağda, tasarımın \"materyal\" kalabilmesi mümkün mü? Bizce mümkün. Hatta zorunlu. Kendi biricikliğimizi korumak için, tasarımlarımızın da \"materyalliğini\" — özünü, dürüstlüğünü — koruması gerekir. İnsanın önce nefes almasını, sonra algılamasını, en sonunda da kendisinin bir \"nesne\" olmadığını ama nesnelerle var olduğunu hatırlatmak..."
      },
      {
        [Language.EN]: "Madde Studio exists to make this reminder.",
        [Language.TR]: "Madde Studio, işte bu hatırlatmayı yapmak için vardır."
      }
    ],
    disciplines: {
      [Language.EN]: "Disciplines",
      [Language.TR]: "Disiplinler"
    },
    allDisciplines: {
      [Language.EN]: "All disciplines",
      [Language.TR]: "Tüm disiplinler"
    },
    team: {
      [Language.EN]: "Team",
      [Language.TR]: "Ekip"
    }
  }
};

export const SERVICE_TRANSLATIONS: Record<string, ContentText> = {
  "Brand Identity": { [Language.EN]: "Brand Identity", [Language.TR]: "Marka Kimliği" },
  "UI/UX Design": { [Language.EN]: "UI/UX Design", [Language.TR]: "UI/UX Tasarımı" },
  "Motion Graphics": { [Language.EN]: "Motion Graphics", [Language.TR]: "Hareketli Grafikler" },
  "CGI": { [Language.EN]: "CGI", [Language.TR]: "CGI" },
  "Art Direction": { [Language.EN]: "Art Direction", [Language.TR]: "Sanat Yönetimi" },
  "Motion": { [Language.EN]: "Motion", [Language.TR]: "Hareket" },
  "Dynamic Branding": { [Language.EN]: "Dynamic Branding", [Language.TR]: "Dinamik Markalama" },
  "Motion Design": { [Language.EN]: "Motion Design", [Language.TR]: "Motion Tasarımı" },
  "UI/UX": { [Language.EN]: "UI/UX", [Language.TR]: "UI/UX" },
  "Creative Coding": { [Language.EN]: "Creative Coding", [Language.TR]: "Yaratıcı Kodlama" },
  "Installation": { [Language.EN]: "Installation", [Language.TR]: "Enstalasyon" },
  "Interaction": { [Language.EN]: "Interaction", [Language.TR]: "Etkileşim" },
  "Product Design": { [Language.EN]: "Product Design", [Language.TR]: "Ürün Tasarımı" },
  "Typography": { [Language.EN]: "Typography", [Language.TR]: "Tipografi" },
  "Editorial Design": { [Language.EN]: "Editorial Design", [Language.TR]: "Editoryal Tasarım" },
  "3D Rendering": { [Language.EN]: "3D Rendering", [Language.TR]: "3D Görselleştirme" },
  "Spatial Design": { [Language.EN]: "Spatial Design", [Language.TR]: "Mekansal Tasarım" },
  "Interior": { [Language.EN]: "Interior", [Language.TR]: "İç Mimari" },
  "3D Motion Design": { [Language.EN]: "3D Motion Design", [Language.TR]: "3D Motion Tasarımı" },
  "3D Product Animation": { [Language.EN]: "3D Product Animation", [Language.TR]: "3D Ürün Animasyonu" },
  "Brand Strategy": { [Language.EN]: "Brand Strategy", [Language.TR]: "Marka Stratejisi" },
  "Brand Guidelines": { [Language.EN]: "Brand Guidelines", [Language.TR]: "Marka Kimliği" },
  "Product Visualizations": { [Language.EN]: "Product Visualizations", [Language.TR]: "Ürün Görselleştirme" },
  "AI Visualization": { [Language.EN]: "AI Visualization", [Language.TR]: "AI Görselleştirme" },
  "Video Editing": { [Language.EN]: "Video Editing", [Language.TR]: "Video Kurgu" },
  "Prompt Engineering": { [Language.EN]: "Prompt Engineering", [Language.TR]: "Prompt Mühendisliği" },
  "Product Visualization": { [Language.EN]: "Product Visualization", [Language.TR]: "Ürün Görselleştirme" },
  "Poster Design": { [Language.EN]: "Poster Design", [Language.TR]: "Afiş Tasarımı" },
  "Anamorphic LED": { [Language.EN]: "Anamorphic LED", [Language.TR]: "Anamorfik LED" },
  "Procedural Animation": { [Language.EN]: "Procedural Animation", [Language.TR]: "Prosedürel Animasyon" },
  "Sound Design": { [Language.EN]: "Sound Design", [Language.TR]: "Ses Tasarımı" }
};

export const SERVICES: Service[] = [
  {
    title: {
      [Language.EN]: "Visualization",
      [Language.TR]: "Görselleştirme"
    },
    process: {
      [Language.EN]: "Idea → Form → Aesthetics",
      [Language.TR]: "Fikir → Form → Estetik"
    },
    image: "/services/visualization_image.webp"
  },
  {
    title: {
      [Language.EN]: "Dynamic Motion",
      [Language.TR]: "Dinamik Hareket"
    },
    process: {
      [Language.EN]: "Material → Movement → Animation",
      [Language.TR]: "Materyal → Hareket → Animasyon"
    },
    image: "/services/motion.webp"
  },
  {
    title: {
      [Language.EN]: "Story & Process",
      [Language.TR]: "Hikaye & Süreç"
    },
    process: {
      [Language.EN]: "Concept → Narrative → Experience",
      [Language.TR]: "Konsept → Hikaye → Deneyim"
    },
    image: "/services/process.webp"
  }
];

export const PROJECTS: Project[] = [
  {
    id: 'kuzey-masali',
    part: 'interactive',
    title: 'Kuzey Masalı',
    description: {
      [Language.EN]: "A 15-second anamorphic 3D film for two corner LED screens in Ankara, made for the Kuzey Masalı winter festival.",
      [Language.TR]: "Kuzey Masalı kış festivali için Ankara'daki iki köşe LED ekrana 15 saniyelik anamorfik 3D film."
    },
    image: '/works/Kuzey_Masali/hero.webp',
    heroFit: 'cover',
    heroVideo: { src: '/works/Kuzey_Masali/film_full.mp4', poster: '/works/Kuzey_Masali/video_poster.webp', aspect: '1920 / 1072', caption: { [Language.EN]: "On screen in Ankara: above the Güvenpark metro exit, about 9 m up · on a rooftop on Soysal, about 30 m up", [Language.TR]: "Ankara'da yayında: Güvenpark metro çıkışı, yerden yaklaşık 9 m · Soysal'da bir çatı, yaklaşık 30 m" } },
    extraVideos: [
      { src: '/works/Kuzey_Masali/kizilay_onsite_v3.mp4', poster: '/works/Kuzey_Masali/kizilay_onsite_v3_poster.webp', aspect: '1080 / 1350', caption: { [Language.EN]: "Filmed on site in Kızılay", [Language.TR]: "Kızılay'da yerinde çekim" } },
      { src: '/works/Kuzey_Masali/film_vertical.mp4', poster: '/works/Kuzey_Masali/vertical_poster.webp', aspect: '1152 / 4608' }
    ],
    client: "Kuzey Masalı, ATO Congresium",
    year: "2026",
    services: ["Anamorphic LED", "3D Motion Design", "CGI", "Art Direction"],
    challenge: {
      [Language.EN]: "Kuzey Masalı is a new winter festival at ATO Congresium, 18 to 27 December. It is announced on two curved corner LED screens in the city: one above the Güvenpark metro exit, about 9 metres up, and one on a rooftop on Soysal, about 30 metres up. People see them from the street, from below and on the move. The film had to read as real depth in a few seconds, carry the festival's storybook world and end on the name, dates and venue.",
      [Language.TR]: "Kuzey Masalı, 18-27 Aralık'ta ATO Congresium'da ilk kez düzenlenen bir kış festivali. Duyurusu şehirdeki iki kavisli köşe LED ekranda yapılıyor: biri Güvenpark metro çıkışında yerden yaklaşık 9 metrede, diğeri Soysal'da bir çatıda yaklaşık 30 metrede. İnsanlar ekranı sokaktan, aşağıdan ve yürürken görüyor. Filmin birkaç saniyede gerçek derinlik gibi okunması, festivalin masal dünyasını taşıması ve ad, tarih ve mekânla bitmesi gerekiyordu."
    },
    solution: {
      [Language.EN]: "A storybook opens inside a gold frame, a ribbon of northern light runs out of it, a snowy town wakes up and a girl on a sled rides to the corner as the festival name settles in. The scene was blocked out in Blender with the houses built from the architect's own festival drawings; the hero models started as AI concepts and Tripo meshes and were cleaned up by hand, the snow was shaped by hand in Blender, and the sled rider's final jump is an AI clip set into the 3D scene. Lighting, aurora and atmosphere were finished in Unreal Engine 5. Everything is rendered from one eye point below the screen and mapped onto the screen's pixel layout, so the frame looks like a box in the building rather than an image on it.",
      [Language.TR]: "Altın bir çerçevenin içinde masal kitabı açılıyor, içinden bir kuzey ışığı şeridi çıkıyor, karlı bir kasaba uyanıyor ve kızaklı bir kız köşeye kayarken festivalin adı yerine oturuyor. Sahne Blender'da blockout olarak kuruldu; evler mimarın festival çizimlerinden üretildi. Ana modeller AI konsepti ve Tripo ile başlayıp elle düzeltildi, kar Blender'da elle şekillendirildi, kızakçının son sıçraması 3D sahneye yerleştirilmiş bir AI klibi. Işık, kuzey ışığı ve atmosfer Unreal Engine 5'te bitirildi. Her şey ekranın altındaki tek bir bakış noktasından render alınıp ekranın piksel düzenine aktarıldı; böylece çerçeve binanın üstünde bir görüntü değil, binanın içinde bir kutu gibi görünüyor."
    },
    gallery: [
      { type: 'image', src: '/works/Kuzey_Masali/1.webp', colSpan: 1 },
      { type: 'image', src: '/works/Kuzey_Masali/2.webp', colSpan: 1 },
      { type: 'image', src: '/works/Kuzey_Masali/3.webp', colSpan: 1 },
      { type: 'image', src: '/works/Kuzey_Masali/4.webp', colSpan: 1 },
      {
        type: 'text',
        title: { [Language.EN]: "From blockout to screen", [Language.TR]: "Blockout'tan ekrana" },
        content: {
          [Language.EN]: "The storyboard was rendered straight from the Blender blockout, so timing, camera and the eye point were agreed before any final asset existed; the models were then built to that plan.",
          [Language.TR]: "Storyboard doğrudan Blender blockout'undan render alındı; zamanlama, kamera ve bakış noktası son asset'ler yapılmadan önce onaylandı; modeller de bu plana göre üretildi."
        },
        colSpan: 2
      },
      { type: 'image', src: '/works/Kuzey_Masali/storyboard_6.webp', colSpan: 2 }
    ]
  },
  {
    id: 'sudi-reels',
    part: 'interactive',
    title: 'Sudi Reels',
    description: {
      [Language.EN]: "Case study: AI-assisted food visualization for a Persian restaurant's Instagram Reels, directed shot by shot in Blender.",
      [Language.TR]: "Case çalışması: Bir İran restoranının Instagram Reels'leri için Blender'da plan plan yönetilen, AI destekli yemek görselleştirmesi."
    },
    image: '/works/Sudi_Reels/hero.jpg',
    heroFit: 'cover',
    client: "Sudi — Case Study",
    year: "2026",
    services: ["3D Motion Design", "AI Visualization", "Prompt Engineering", "Video Editing"],
    challenge: {
      [Language.EN]: "A case study for Sudi, a Persian restaurant in Istanbul: two Instagram Reels meant to drive table reservations and profile visits and to introduce the menu, made in two days with no raw footage of the brand. AI video is fast, but left alone it drifts: cameras wander, food merges or shrinks by itself, hands behave unnaturally.",
      [Language.TR]: "İstanbul'daki İran restoranı Sudi için bir case çalışması: masa rezervasyonu ve profil ziyareti getirmesi, menüyü tanıtması amaçlanan iki Instagram Reels; iki günde, markaya ait hiç ham görüntü olmadan üretildi. AI video hızlıdır ama kendi haline bırakıldığında dağılır: kamera savrulur, yemekler birbirine karışır ya da kendiliğinden küçülür, eller doğal davranmaz."
    },
    solution: {
      [Language.EN]: "We directed every shot in Blender first. The blockout fixes the camera move, timing, plate positions and every hand and utensil action; it goes to Seedance (Dreamina / CapCut) as the motion reference, together with dish and set photos and a second-by-second prompt, all kept in one folder per shot. The outputs were cut, graded and sound-designed in Premiere for a hook in the first second and a rhythm built for vertical viewing.",
      [Language.TR]: "Her planı önce Blender'da yönettik. Blockout; kamera hareketini, zamanlamayı, tabakların yerini, elin ve kaşığın her hareketini sabitler. Yemek ve mekân fotoğrafları ve saniye saniye yazılmış bir prompt ile birlikte Seedance'e (Dreamina / CapCut) hareket referansı olarak verilir; hepsi her çekim için tek bir klasörde saklanır. Çıktılar Premiere'de kesildi, renk düzeltmesi ve ses tasarımıyla bitirildi: ilk saniyede kanca, dikey izlemeye göre kurulmuş bir ritim."
    },
    // Rendered by components/SudiCaseStudy.tsx
    gallery: []
  },
  {
    id: 'wizepod',
    part: 'product',
    title: 'Primewize: Wizepod CGM',
    description: {
      [Language.EN]: "3D product film for the Wizepod CGM (2025), revisited in 2026 as a technical AI study that places the same product into generated scenes.",
      [Language.TR]: "Wizepod CGM için 3D ürün filmi (2025); 2026'da aynı ürünü üretilmiş sahnelere yerleştiren teknik bir AI çalışmasıyla yeniden ele alındı.",
    },
    image: '/works/Wizepod_AI/hero.jpg?v=20260927',
    heroFit: 'cover',
    heroPosition: '62% 78%', // keep the applicator on the table in wide crops
    client: "Wizepod",
    clientLogo: '/works/Wizepod/Primewize Logo Kare.png',
    year: "2025 · AI 2026",
    services: ["3D Product Animation", "CGI", "AI Visualization", "Prompt Engineering", "UI/UX Design"],
    challenge: {
      [Language.EN]: "Present the world's first reusable diabetes medication not as a medical device, but as something that makes daily life easier. The 3D film and renders had to carry trust and precision. In 2026 we asked a harder question: can the same product live in AI-generated scenes without the model redesigning it?",
      [Language.TR]: "Dünyanın ilk çok kullanımlı diyabet ilacını medikal bir cihaz olarak değil, günlük hayatı kolaylaştıran bir şey olarak sunmak. 3D film ve render'ların güven ve hassasiyet taşıması gerekiyordu. 2026'da daha zor bir soru sorduk: aynı ürün, model onu yeniden tasarlamadan AI ile üretilmiş sahnelerde yaşayabilir mi?"
    },
    solution: {
      [Language.EN]: "A fluid, simple 3D film where light, material and motion show the product's design and use. For the AI revision, with no new shoot or modeling, the renders became a product sheet, each scene was generated empty, the product entered at its measured size, and every frame was checked against the sheet.",
      [Language.TR]: "Işık, malzeme ve hareketle ürünün tasarımını ve kullanımını gösteren akıcı, sade bir 3D film. AI revizyonunda yeni çekim ya da modelleme yapmadan render'lar ürün föyüne dönüştü; her sahne boş üretildi, ürün ölçülmüş boyuyla girdi ve her kare föye göre kontrol edildi."
    },
    // Rendered by components/WizepodAICaseStudy.tsx: 3D film and renders woven with the AI case study
    gallery: []
  },
  {
    id: 'acl-reconstruction',
    part: 'product',
    title: 'ACL Reconstruction Surgery',
    description: {
      [Language.EN]: "Detailed 3D animation presenting the ACL reconstruction surgery technique.",
      [Language.TR]: "Ön çapraz bağ (ACL) onarım cerrahisi tekniğini sunan detaylı 3D animasyon."
    },
    image: '/works/ACL_Reconstruction/1.webp',
    heroFit: 'cover',
    client: "Dr. Kürşat Teker (Özel Çankaya Hastanesi)",
    clientLogo: '/works/ACL_Reconstruction/cankaya_logo.png',
    year: "2026",
    services: ["3D Product Animation", "CGI", "Motion Design"],
    challenge: {
      [Language.EN]: "The primary challenge was to clearly and accurately present the complex anatomical steps of an ACL reconstruction surgery. Traditional static imagery and X-rays often fall short in conveying the dynamic nature, spatial relationships, and procedural flow required to fully understand the surgical technique.",
      [Language.TR]: "Temel zorluk, Ön Çapraz Bağ (ACL) rekonstrüksiyon cerrahisinin karmaşık anatomik adımlarını net ve doğru bir şekilde sunmaktı. Geleneksel statik görseller ve röntgenler, cerrahi tekniği tam olarak anlamak için gereken dinamik yapıyı, mekânsal ilişkileri ve prosedürel akışı aktarmada çoğu zaman yetersiz kalmaktadır."
    },
    solution: {
      [Language.EN]: "By utilizing high-fidelity 3D animation, we transformed the intricate surgical process into a fluid, comprehensive visual narrative. This dynamic approach surpasses static representation, offering an immersive view of the procedure. The animation vividly captures the mechanics and nuances of the surgery, ensuring a profound understanding of the technique for medical professionals and patients alike.",
      [Language.TR]: "Yüksek sadakatli 3D animasyon kullanarak karmaşık cerrahi süreci akıcı ve kapsamlı bir görsel anlatıya dönüştürdük. Bu dinamik yaklaşım, prosedürün sürükleyici bir görünümünü sunarak statik temsillerin ötesine geçer. Animasyon, cerrahinin mekaniğini ve ince ayrıntılarını canlı bir şekilde yakalayarak hem tıp uzmanları hem de hastalar için tekniğin derinlemesine anlaşılmasını sağlar."
    },
    gallery: [
      {
        type: 'video',
        src: '/works/ACL_Reconstruction/ACL_Animation_LowBit.mp4',
        autoPlay: true,
        loop: true,
        muted: true,
        colSpan: 2,
        customAspect: 'aspect-square'
      },
      { type: 'image', src: '/works/ACL_Reconstruction/1.webp', colSpan: 1 },
      { type: 'image', src: '/works/ACL_Reconstruction/2.webp', colSpan: 1 },
      { type: 'image', src: '/works/ACL_Reconstruction/3.webp', colSpan: 1 },
      { type: 'image', src: '/works/ACL_Reconstruction/4.webp', colSpan: 1 },
      { type: 'image', src: '/works/ACL_Reconstruction/5.webp', colSpan: 1 },
      { type: 'image', src: '/works/ACL_Reconstruction/6.webp', colSpan: 1 },
      { type: 'image', src: '/works/ACL_Reconstruction/7.webp', colSpan: 1 },
      { type: 'image', src: '/works/ACL_Reconstruction/8.webp', colSpan: 1 },
      { type: 'image', src: '/works/ACL_Reconstruction/9.webp', colSpan: 1 },
      { type: 'image', src: '/works/ACL_Reconstruction/10.webp', colSpan: 1 },
      { type: 'image', src: '/works/ACL_Reconstruction/11.webp', colSpan: 1 },
      { type: 'image', src: '/works/ACL_Reconstruction/12.webp', colSpan: 1 }
    ]
  },
  {
    id: 'hiltar-sutas',
    part: 'product',
    title: 'Hiltar',
    description: {
      [Language.EN]: "Industrial visualization and process animation for one of Turkey's leading dairy producers.",
      [Language.TR]: "Türkiye'nin önde gelen süt ürünleri üreticilerinden biri için endüstriyel görselleştirme ve süreç animasyonu."
    },
    image: '/works/Hiltar/hero.webp',
    heroFit: 'cover',
    client: "Hiltar",
    clientLogo: '/works/Hiltar/Hiltar_Logo.png',
    year: "2026",
    services: ["3D Rendering", "3D Motion Design"],
    challenge: {
      [Language.EN]: "The goal was to represent Hiltar's fertilizer production facilities in a powerful and clear manner for investment and corporate presentations. The closed and complex nature of industrial production lines makes it challenging to clearly convey the facility's engineering strength and operational capacity.",
      [Language.TR]: "Hiltar'ın gübre üretim tesislerinin yatırım ve kurumsal sunumlarda güçlü ve anlaşılır biçimde temsil edilmesi amaçlanmıştır. Endüstriyel üretim hatlarının kapalı ve karmaşık yapısı, tesisin mühendislik gücünün ve operasyonel kapasitesinin net şekilde aktarılmasını zorlaştırmaktadır."
    },
    solution: {
      [Language.EN]: "Through the 3D visualization and animation work developed within this scope, machinery systems were presented with controlled transparency, and the production process was structured in a fluid and clear manner from start to finish. Thus, the factory's technological infrastructure and production power were made visible with a professional and trustworthy narrative.",
      [Language.TR]: "Bu kapsamda geliştirilen 3D görselleştirme ve animasyon çalışmasıyla makine sistemleri kontrollü şeffaflıkla sunulmuş, üretim süreci baştan sona akıcı ve anlaşılır bir yapıda kurgulanmıştır. Böylece fabrikanın teknolojik altyapısı ve üretim gücü profesyonel ve güven veren bir anlatımla görünür hale getirilmiştir."
    },
    gallery: [
      { type: 'image', src: '/works/Hiltar/hero.webp', colSpan: 2 },
      {
        type: 'video',
        src: '/works/Hiltar/video1.mp4',
        autoPlay: true,
        loop: true,
        muted: true,
        colSpan: 2
      },
      { type: 'image', src: '/works/Hiltar/2.webp', colSpan: 1 },
      { type: 'image', src: '/works/Hiltar/3.webp', colSpan: 1 },
      {
        type: 'video',
        src: '/works/Hiltar/video2.mp4',
        autoPlay: true,
        loop: true,
        muted: true,
        colSpan: 1
      },
      {
        type: 'video',
        src: '/works/Hiltar/video3.mp4',
        autoPlay: true,
        loop: true,
        muted: true,
        colSpan: 1
      },
      { type: 'image', src: '/works/Hiltar/4.webp', colSpan: 2 },
      {
        type: 'video',
        src: '/works/Hiltar/video4.mp4',
        autoPlay: true,
        loop: true,
        muted: true,
        colSpan: 2
      },
      { type: 'image', src: '/works/Hiltar/5.webp', colSpan: 1 },
      { type: 'image', src: '/works/Hiltar/6.webp', colSpan: 1 },
      {
        type: 'video',
        src: '/works/Hiltar/video5.mp4',
        autoPlay: true,
        loop: true,
        muted: true,
        colSpan: 1
      },
      { type: 'image', src: '/works/Hiltar/7.webp', colSpan: 1 },
      {
        type: 'video',
        src: '/works/Hiltar/video6.mp4',
        autoPlay: true,
        loop: true,
        muted: true,
        colSpan: 2
      }
    ]
  },
  {
    id: 'madde-motion',
    part: 'form',
    title: 'Madde Motion',
    description: {
      [Language.EN]: "A series of short motion studies made in Cavalry: the studio's ideas turned into light, pattern and type, each with its own sound.",
      [Language.TR]: "Cavalry'de yapılmış kısa hareket çalışmaları serisi: stüdyonun fikirleri ışığa, desene ve yazıya dönüşüyor; her birinin kendi sesi var."
    },
    image: '/works/Madde_Motion/hero.webp',
    heroFit: 'cover',
    heroVideo: { src: '/works/Madde_Motion/isik_carki.mp4', poster: '/works/_still/Madde_Motion/isik_carki.webp', aspect: '1080 / 1920' },
    client: "Self-initiated",
    year: "2026",
    services: ["Motion Design", "Procedural Animation", "Sound Design"],
    challenge: {
      [Language.EN]: "How does a studio that talks about matter, light and structure show its own thinking without a client brief? Each piece had to say one idea from our manifesto in a few seconds, vertically, on a phone screen.",
      [Language.TR]: "Madde, ışık ve yapı üzerine konuşan bir stüdyo, bir müşteri brifi olmadan kendi düşüncesini nasıl gösterir? Her parça manifestomuzdaki tek bir fikri birkaç saniyede, dikey olarak, bir telefon ekranında anlatmalıydı."
    },
    solution: {
      [Language.EN]: "Every piece is built from rules rather than keyframes: scripts and shaders in Cavalry set the pattern, the light or the text in motion. A light wheel that splits into colour, a checkerboard of interlocking gears, our manifesto drawn into a black hole, shaped into an eye and a barcode. The sound of each piece was designed from real recordings.",
      [Language.TR]: "Her parça anahtar karelerle değil kurallarla kuruldu: Cavalry'deki betikler ve shader'lar deseni, ışığı ya da yazıyı harekete geçiriyor. Renklere ayrılan bir ışık çarkı, birbirine kenetlenen dişlilerden bir dama, kara deliğe çekilen, göze ve barkoda dönüşen manifestomuz. Her parçanın sesi gerçek kayıtlardan tasarlandı."
    },
    gallery: [
      {
        type: 'text',
        colSpan: 1,
        title: {
          [Language.EN]: "Seven pieces",
          [Language.TR]: "Yedi parça"
        },
        content: {
          [Language.EN]: "Ideas Made Material, Checkerboard, Text Black Hole, Black Hole, Wave, Eye and Barcode. Made for vertical screens; turn the sound on.",
          [Language.TR]: "Ideas Made Material, Dama, Yazı Kara Delik, Kara Delik, Dalgalı, Göz ve Barkod. Dikey ekran için yapıldı; sesi açın."
        }
      },
      { type: 'video', src: '/works/Madde_Motion/isik_carki.mp4', poster: '/works/_still/Madde_Motion/isik_carki.webp', colSpan: 1, customAspect: 'aspect-[9/16]', soundToggle: true, playOnView: true },
      { type: 'video', src: '/works/Madde_Motion/dama.mp4', poster: '/works/_still/Madde_Motion/dama.webp', colSpan: 1, customAspect: 'aspect-[9/16]', soundToggle: true, playOnView: true },
      { type: 'video', src: '/works/Madde_Motion/yazi_karadelik.mp4', poster: '/works/_still/Madde_Motion/yazi_karadelik.webp', colSpan: 1, customAspect: 'aspect-[9/16]', soundToggle: true, playOnView: true },
      { type: 'video', src: '/works/Madde_Motion/karadelik.mp4', poster: '/works/_still/Madde_Motion/karadelik.webp', colSpan: 1, customAspect: 'aspect-[9/16]', soundToggle: true, playOnView: true },
      { type: 'video', src: '/works/Madde_Motion/dalgali.mp4', poster: '/works/_still/Madde_Motion/dalgali.webp', colSpan: 1, customAspect: 'aspect-[9/16]', soundToggle: true, playOnView: true },
      { type: 'video', src: '/works/Madde_Motion/goz.mp4', poster: '/works/_still/Madde_Motion/goz.webp', colSpan: 1, customAspect: 'aspect-[9/16]', soundToggle: true, playOnView: true },
      { type: 'video', src: '/works/Madde_Motion/barkod.mp4', poster: '/works/_still/Madde_Motion/barkod.webp', colSpan: 1, customAspect: 'aspect-[9/16]', soundToggle: true, playOnView: true },
      { type: 'video', src: '/works/Madde_Motion/posts/isik_1_kapak.mp4', poster: '/works/_still/Madde_Motion/posts/isik_1_kapak.webp', colSpan: 1, customAspect: 'aspect-[4/5]', autoPlay: true, muted: true, loop: true, playOnView: true },
      { type: 'video', src: '/works/Madde_Motion/posts/isik_2_eskiz.mp4', poster: '/works/_still/Madde_Motion/posts/isik_2_eskiz.webp', colSpan: 1, customAspect: 'aspect-[4/5]', autoPlay: true, muted: true, loop: true, playOnView: true },
      { type: 'video', src: '/works/Madde_Motion/posts/isik_3_uc_renk.mp4', poster: '/works/_still/Madde_Motion/posts/isik_3_uc_renk.webp', colSpan: 1, customAspect: 'aspect-[4/5]', autoPlay: true, muted: true, loop: true, playOnView: true },
      { type: 'video', src: '/works/Madde_Motion/posts/isik_4_renkler.mp4', poster: '/works/_still/Madde_Motion/posts/isik_4_renkler.webp', colSpan: 1, customAspect: 'aspect-[4/5]', autoPlay: true, muted: true, loop: true, playOnView: true },
      { type: 'video', src: '/works/Madde_Motion/posts/karadelik_1_kapak.mp4', poster: '/works/_still/Madde_Motion/posts/karadelik_1_kapak.webp', colSpan: 1, customAspect: 'aspect-[4/5]', autoPlay: true, muted: true, loop: true, playOnView: true },
      { type: 'video', src: '/works/Madde_Motion/posts/karadelik_2_yol.mp4', poster: '/works/_still/Madde_Motion/posts/karadelik_2_yol.webp', colSpan: 1, customAspect: 'aspect-[4/5]', autoPlay: true, muted: true, loop: true, playOnView: true },
      { type: 'video', src: '/works/Madde_Motion/posts/karadelik_3_uzak_yakin.mp4', poster: '/works/_still/Madde_Motion/posts/karadelik_3_uzak_yakin.webp', colSpan: 1, customAspect: 'aspect-[4/5]', autoPlay: true, muted: true, loop: true, playOnView: true },
      { type: 'video', src: '/works/Madde_Motion/posts/karadelik_4_cerceve.mp4', poster: '/works/_still/Madde_Motion/posts/karadelik_4_cerceve.webp', colSpan: 1, customAspect: 'aspect-[4/5]', autoPlay: true, muted: true, loop: true, playOnView: true }
    ]
  },
  {
    id: 'poster',
    part: 'form',
    title: 'Poster',
    description: {
      [Language.EN]: "A selection of poster and editorial work: a typographic series on graphic design, an exhibited Yunus Emre poster and a Lars von Trier magazine practice.",
      [Language.TR]: "Afiş ve editoryal çalışmalardan bir seçki: grafik tasarım üzerine tipografik bir seri, sergilenen bir Yunus Emre afişi ve Lars von Trier üzerine bir dergi pratiği."
    },
    image: '/works/Poster/hero.webp',
    heroFit: 'cover',
    client: "Self-initiated",
    year: "2021–2022",
    services: ["Poster Design", "Typography", "Editorial Design"],
    challenge: {
      [Language.EN]: "A poster has a single moment to be understood. Each work here starts from a fixed constraint, a sentence, an anniversary or an editorial format, and asks how far form alone can carry the message.",
      [Language.TR]: "Bir afişin anlaşılmak için tek bir anı vardır. Buradaki her çalışma sabit bir kısıttan yola çıkar: bir cümle, bir anma yılı ya da bir editoryal format; ve mesajı yalnızca biçimin ne kadar taşıyabileceğini sorar."
    },
    solution: {
      [Language.EN]: "In the 'Graphic Design Is…' series the same sentence is completed three times, each time through a basic design principle: line and rhythm, repetition and contrast, color and distortion. The Yunus Emre poster, made for the 700th anniversary of the poet's death, was exhibited in a juried exhibition. The Lars von Trier work carries the same thinking into a magazine: cover, back cover and feature spread.",
      [Language.TR]: "'Graphic Design Is…' serisinde aynı cümle üç kez, her seferinde bir temel tasarım ilkesiyle tamamlanır: çizgi ve ritim, tekrar ve kontrast, renk ve bozulma. Şairin vefatının 700. yılı için hazırlanan Yunus Emre afişi jürili bir sergide sergilendi. Lars von Trier çalışması aynı düşünceyi bir dergiye taşır: ön kapak, arka kapak ve iç sayfa."
    },
    gallery: [
      { type: 'image', src: '/works/Poster/graphic_design_is_psychedelic.webp', colSpan: 1 },
      {
        type: 'text',
        colSpan: 1,
        title: {
          [Language.EN]: "Graphic Design Is…",
          [Language.TR]: "Graphic Design Is…"
        },
        content: {
          [Language.EN]: "One sentence, three answers. A poster series built on basic design principles, where the form itself completes the sentence.",
          [Language.TR]: "Tek cümle, üç cevap. Temel tasarım ilkeleri üzerine kurulu, cümleyi biçimin kendisinin tamamladığı bir afiş serisi."
        }
      },
      { type: 'image', src: '/works/Poster/graphic_design_is_more_than_one_way.webp', colSpan: 1 },
      { type: 'image', src: '/works/Poster/graphic_design_is_functional.png', colSpan: 1 },
      {
        type: 'text',
        colSpan: 1,
        title: {
          [Language.EN]: "Yunus Emre",
          [Language.TR]: "Yunus Emre"
        },
        content: {
          [Language.EN]: "Made for the 700th anniversary of Yunus Emre's death and exhibited in a juried exhibition.",
          [Language.TR]: "Yunus Emre'nin vefatının 700. yılı için hazırlandı ve jürili bir sergide sergilendi."
        }
      },
      { type: 'image', src: '/works/Poster/yunus_emre.jpg', colSpan: 1 },
      {
        type: 'text',
        colSpan: 2,
        title: {
          [Language.EN]: "LaPasse' — Lars von Trier",
          [Language.TR]: "LaPasse' — Lars von Trier"
        },
        content: {
          [Language.EN]: "A magazine and poster practice: the portrait carries the cover, typography carries the story.",
          [Language.TR]: "Bir dergi ve afiş pratiği: kapağı portre, hikâyeyi tipografi taşır."
        }
      },
      { type: 'image', src: '/works/Poster/lapasse_cover.webp', colSpan: 2 },
      { type: 'image', src: '/works/Poster/lapasse_spread.webp', colSpan: 2 }
    ]
  },
  {
    id: 'age-soft',
    part: 'interactive',
    title: 'Agesoft',
    description: {
      [Language.EN]: "Comprehensive digital rebranding and asset creation for Age Soft.",
      [Language.TR]: "Age Soft için kapsamlı dijital marka yenileme ve varlık üretimi."
    },
    image: '/works/Age_Soft/hero.webp',
    heroFit: 'cover',
    client: "Age Soft",
    clientLogo: '/works/Age_Soft/agesoft_logo.png',
    year: "2026",
    services: ["UI/UX Design", "Motion Design"],
    challenge: {
      [Language.EN]: "To strengthen Agesoft's position in the digital world, the website was reimagined with a holistic approach that reflects the brand's vision more clearly. The goal was not just an interface update, but to create a trustworthy, contemporary, and technology-oriented brand perception. The design language was simplified, and the interaction with the user was transformed into a more fluid and intuitive structure, ensuring the corporate identity is felt more strongly in the digital sphere.",
      [Language.TR]: "Agesoft’un dijital dünyadaki konumunu güçlendirmek amacıyla web sitesi, markanın vizyonunu daha net yansıtan bütüncül bir yaklaşımla yeniden ele alınmıştır. Amaç yalnızca bir arayüz güncellemesi değil; güven veren, çağdaş ve teknoloji odaklı bir marka algısı oluşturmaktı. Tasarım dili sadeleştirilmiş, kullanıcıyla kurulan temas daha akıcı ve sezgisel bir yapıya dönüştürülerek kurumsal kimliğin dijitalde daha güçlü hissedilmesi sağlanmıştır."
    },
    solution: {
      [Language.EN]: "The resulting structure offers an experience that simultaneously conveys a sense of dynamism, innovation, and technical competence. Through visual depth and motion composition, the brand narrative was transformed from a static presentation into a living digital identity, creating a modern and prestigious web experience that supports Agesoft's industrial positioning.",
      [Language.TR]: "Ortaya çıkan yapı; dinamizm, yenilik ve teknik yetkinlik duygusunu aynı anda taşıyan bir deneyim sunmaktadır. Görsel derinlik ve hareket kurgusu sayesinde marka anlatımı statik bir sunumdan çıkarılarak yaşayan bir dijital kimliğe dönüştürülmüş, Agesoft’un sektörel konumunu destekleyen modern ve prestijli bir web deneyimi oluşturulmuştur."
    },
    gallery: [
      { type: 'image', src: '/works/Age_Soft/2.webp', colSpan: 2 },
      {
        type: 'video',
        src: '/works/Age_Soft/video1.mp4',
        autoPlay: true,
        loop: true,
        muted: true,
        colSpan: 2
      },
      { type: 'image', src: '/works/Age_Soft/1.png', colSpan: 2 },
      { type: 'image', src: '/works/Age_Soft/gif1.webp', colSpan: 2 },
      {
        type: 'video',
        src: '/works/Age_Soft/3.mp4',
        autoPlay: true,
        loop: true,
        muted: true,
        colSpan: 2
      },
      { type: 'image', src: '/works/Age_Soft/gif2.webp', colSpan: 2 }
    ]
  },
  {
    id: 'reeder-fancy',
    part: 'product',
    title: 'REEDER Fancy',
    description: {
      [Language.EN]: "Product design visualization for Reeder's next-gen device.",
      [Language.TR]: "Reeder'ın yeni nesil cihazı için ürün tasarımı görselleştirmesi."
    },
    image: '/works/Reeder_Fancy/hero.webp',
    heroFit: 'cover',
    client: "Reeder",
    clientLogo: '/works/Reeder_Fancy/reeder-logo.png',
    year: "2025",
    services: ["3D Rendering", "Motion Design", "CGI"],
    challenge: {
      [Language.EN]: "The 3D visualization work developed for the Fancy model, representing Reeder's vision of domestic production, was conceived not just as a car promotion, but as a visual expression of production and engineering determination in Turkey. Its ergonomic structure, economic accessibility, and a design approach suitable for local market dynamics formed the basis of the narrative. The aim was to go beyond technical specifications and create an atmosphere that evokes a sense of trust, pride, and belonging in the audience.",
      [Language.TR]: "Reeder’ın yerli üretim vizyonunu temsil eden Fancy modeli için geliştirilen 3D görselleştirme çalışması, yalnızca bir otomobil tanıtımı değil; Türkiye’de üretimin ve mühendislik kararlılığının görsel bir ifadesi olarak kurgulandı. Ergonomik yapısı, ekonomik erişilebilirliği ve yerel pazar dinamiklerine uygun tasarım yaklaşımı anlatının temelini oluşturdu. Amaç, teknik özelliklerin ötesine geçerek izleyicide güven, gurur ve aidiyet duygusu uyandıran bir atmosfer yaratmaktı."
    },
    solution: {
      [Language.EN]: "In the promotional film, the vehicle's design language and user-centric structure were handled with a cinematic flow, aiming to establish both a rational and emotional connection. Shaped by local needs, this model was represented with a simple yet powerful visual narrative. The resulting work provided a holistic presentation that supports the idea of accessible mobility and expresses Fancy's market position with a trustworthy aesthetic.",
      [Language.TR]: "Tanıtım filminde aracın tasarım dili ve kullanıcı odaklı yapısı sinematik bir akışla ele alınarak hem rasyonel hem duygusal bir bağ kurulması hedeflendi. Yerel ihtiyaçlar doğrultusunda şekillenen bu model, sade fakat güçlü bir görsel anlatımla temsil edildi. Ortaya çıkan çalışma, ulaşılabilir mobilite fikrini destekleyen ve Fancy’nin pazardaki konumunu güven veren bir estetikle ifade eden bütüncül bir sunum sundu."
    },
    gallery: [
      {
        type: 'video',
        src: '/works/Reeder_Fancy/Fancyvideo1.mp4',
        autoPlay: true,
        loop: true,
        muted: true
      },
      { type: 'image', src: '/works/Reeder_Fancy/1.png' },
      {
        type: 'video',
        src: '/works/Reeder_Fancy/Fancyvideo2.mp4',
        autoPlay: true,
        loop: true,
        muted: true
      },
      {
        type: 'group',
        items: [
          { src: '/works/Reeder_Fancy/2.png' },
          { src: '/works/Reeder_Fancy/3.webp' }
        ]
      },
      {
        type: 'video',
        src: '/works/Reeder_Fancy/Fancyvideo3.mp4',
        autoPlay: true,
        loop: true,
        muted: true
      },
      {
        type: 'video',
        src: '/works/Reeder_Fancy/Fancyvideo4.mp4',
        autoPlay: true,
        loop: true,
        muted: true
      },
      {
        type: 'video',
        src: '/works/Reeder_Fancy/Fancyvideo5.mp4',
        autoPlay: true,
        loop: true,
        muted: true
      },
      { type: 'image', src: '/works/Reeder_Fancy/Fancy.webp' }
    ]
  },
  {
    id: 'north-gaming-mouse',
    part: 'product',
    title: 'Odin Pro WL Gaming Mouse',
    description: {
      [Language.EN]: "Product visualization for the North Odin Pro WL Gaming Mouse.",
      [Language.TR]: "North Odin Pro WL Gaming Mouse için ürün görselleştirmesi."
    },
    image: '/works/North_GamingMouse/hero.webp',
    heroFit: 'cover',
    client: "North",
    clientLogo: '/works/North_Keyboard/north_logo.png', // Reusing existing logo
    year: "2025",
    services: ["3D Product Animation", "Motion Design", "CGI"],
    challenge: {
      [Language.EN]: "The 3D visualization work developed for this mouse, which features a battery indicator—a world first in this category—aimed to position the product not just as hardware, but as a symbol of competitive performance. Its structure, designed for use in esports arenas, highlights the perceptions of speed, precision, and durability, while its innovative technology was supported by a powerful and characterful visual narrative.",
      [Language.TR]: "Şarj göstergesine sahip ve bu özelliğiyle dünyada bir ilki temsil eden bu mouse için geliştirilen 3D görselleştirme çalışması, ürünü yalnızca bir donanım değil, rekabetçi performansın simgesi olarak konumlandırmayı hedefledi. E-spor arenalarında kullanılan yapısı; hız, hassasiyet ve dayanıklılık algısını ön plana çıkarırken, yenilikçi teknolojisi güçlü ve karakter sahibi bir görsel anlatımla desteklendi."
    },
    solution: {
      [Language.EN]: "In the promotional structure, the battery indicator was treated as the primary element that differentiates the product and was presented within a dynamic atmosphere. Through light, motion, and surface details, the sense of performance was reinforced, creating a feeling of control, trust, and competitive advantage in the viewer.",
      [Language.TR]: "Tanıtım kurgusunda şarj göstergesi ürünü ayrıştıran temel unsur olarak ele alındı ve dinamik bir atmosfer içinde sunuldu. İşık, hareket ve yüzey detaylarıyla performans duygusu pekiştirilerek izleyicide kontrol, güven ve rekabet avantajı hissi oluşturuldu."
    },
    gallery: [
      {
        type: 'video',
        src: '/works/North_GamingMouse/video1_1.mp4',
        autoPlay: true,
        loop: true,
        muted: true,
        colSpan: 1
      },
      { type: 'image', src: '/works/North_GamingMouse/1.webp', colSpan: 1 },
      { type: 'image', src: '/works/North_GamingMouse/2.webp', colSpan: 1 },
      { type: 'image', src: '/works/North_GamingMouse/3.webp', colSpan: 1 },
      {
        type: 'video',
        src: '/works/North_GamingMouse/video2.mp4',
        autoPlay: true,
        loop: true,
        muted: true,
        colSpan: 2
      },
      { type: 'image', src: '/works/North_GamingMouse/4.webp', colSpan: 1 },
      { type: 'image', src: '/works/North_GamingMouse/5.webp', colSpan: 1 },
      { type: 'image', src: '/works/North_GamingMouse/6.webp', colSpan: 1 },
      { type: 'image', src: '/works/North_GamingMouse/7.webp', colSpan: 1 },
      {
        type: 'video',
        src: '/works/North_GamingMouse/video3.mp4',
        autoPlay: true,
        loop: true,
        muted: true,
        colSpan: 1
      },
      {
        type: 'video',
        src: '/works/North_GamingMouse/video4.mp4',
        autoPlay: true,
        loop: true,
        muted: true,
        colSpan: 1
      }
    ]
  },
  {
    id: 'reeder-s19',
    part: 'product',
    title: 'REEDER S19 MAX PRO S EDGE',
    description: {
      [Language.EN]: "Product visualization for Reeder's S19 smartphone.",
      [Language.TR]: "Reeder S19 akıllı telefon için ürün görselleştirmesi."
    },
    image: '/works/Reeder_S19/1.png',
    heroFit: 'cover',
    client: "Reeder",
    clientLogo: '/works/Reeder_Fancy/reeder-logo.png', // Reusing existing logo
    year: "2025",
    services: ["3D Product Animation", "Motion Design", "CGI"],
    challenge: {
      [Language.EN]: "The 3D product animation work developed for Reeder's phone, which features an angular and powerful design language, aimed to position the product not just as a technical device, but as a design object with character. Its sharp lines, balanced proportions, and stylish form were handled with a modern, ambitious, and premium stance. The aim was to highlight the geometric clarity of the design while creating perceptions of quality and trust in the audience.",
      [Language.TR]: "Reeder’in köşeli ve güçlü tasarım diline sahip telefonu için geliştirilen 3D product animasyon çalışması, ürünü yalnızca teknik bir cihaz olarak değil, karakter sahibi bir tasarım objesi olarak konumlandırmayı hedefledi. Keskin hatları, dengeli oranları ve şık formu; modern, iddialı ve premium bir duruşla ele alındı. Amaç, tasarımın geometrik netliğini ön plana çıkarırken izleyicide kalite ve güven algısı oluşturmaktı."
    },
    solution: {
      [Language.EN]: "In the prepared animation film, surface transitions, edge details, and material feel were presented with a cinematic flow, emphasizing the product's aesthetic power. Through lighting and motion compositions, the phone's minimal yet impressive design language was highlighted. The resulting work offered a powerful and refined product narrative that reflects Reeder's design vision.",
      [Language.TR]: "Hazırlanan animasyon filminde yüzey geçişleri, kenar detayları ve malzeme hissi sinematik bir akışla sunularak ürünün estetik gücü vurgulandı. İşık ve hareket kompozisyonları sayesinde telefonun minimal fakat etkileyici tasarım dili ön plana çıkarıldı. Ortaya çıkan çalışma, Reeder’in tasarım vizyonunu yansıtan, güçlü ve rafine bir ürün anlatımı sundu."
    },
    gallery: [
      {
        type: 'video',
        src: '/works/Reeder_S19/video1_1.mp4',
        autoPlay: true,
        loop: true,
        muted: true
      },
      { type: 'image', src: '/works/Reeder_S19/2.png' },
      { type: 'image', src: '/works/Reeder_S19/3.png' },
      { type: 'image', src: '/works/Reeder_S19/4.png' },
      {
        type: 'video',
        src: '/works/Reeder_S19/video2.mp4',
        autoPlay: true,
        loop: true,
        muted: true
      }
    ]
  },
  {
    id: 'north-keyboard',
    part: 'product',
    title: 'Odin Pro WL Gaming Keyboard',
    description: {
      [Language.EN]: "Product visualization for the North Odin Pro WL68 Keyboard.",
      [Language.TR]: "North Odin Pro WL68 Klavye için ürün görselleştirmesi."
    },
    image: '/works/North_Keyboard/hero.webp',
    heroFit: 'cover',
    client: "North",
    clientLogo: '/works/North_Keyboard/north_logo.png',
    year: "2025",
    services: ["3D Product Animation", "Motion Design", "CGI"],
    challenge: {
      [Language.EN]: "The 3D visualization and animation work developed for the Odin Pro WL Gaming Keyboard aimed to position the product not just as gaming equipment, but as a strategic tool at the center of competitive performance. Standing out with its illuminated structure and rechargeable wireless technology, this model represented its status as a world-first within a powerful and ambitious atmosphere. The design language was handled with a sharp and dynamic narrative that supports perceptions of speed, response time, and durability.",
      [Language.TR]: "Odin Pro WL Gaming Keyboard için geliştirilen 3D görselleştirme ve animasyon çalışması, ürünü yalnızca bir oyun ekipmanı değil, rekabetçi performansın merkezindeki stratejik bir araç olarak konumlandırmayı hedefledi. İşıklı yapısı ve şarjlı kablosuz teknolojisiyle öne çıkan bu model, dünyada ilk olma özelliğini güçlü ve iddialı bir atmosfer içinde temsil etti. Tasarım dili; hız, tepki süresi ve dayanıklılık algısını destekleyen keskin ve dinamik bir anlatımla ele alındı."
    },
    solution: {
      [Language.EN]: "In the promotional sequence, light effects and surface details were structured to reinforce the sense of performance. Through motion and composition language, the product's technological strength and unique position were emphasized, creating feelings of control, superiority, and competitive advantage in the viewer. The resulting work provided a prestigious presentation that positions the Odin Pro WL not just as a keyboard, but as a powerful piece of equipment that makes a difference in the gaming arena.",
      [Language.TR]: "Tanıtım kurgusunda ışık efektleri ve yüzey detayları performans duygusunu pekiştirecek şekilde yapılandırıldı. Hareket ve kompozisyon diliyle ürünün teknolojik gücü ve özgün konumu vurgulanarak izleyicide kontrol, üstünlük ve rekabet avantajı hissi oluşturuldu. Ortaya çıkan çalışma, Odin Pro WL’yi yalnızca bir klavye değil, oyun arenasında fark yaratan güçlü bir ekipman olarak konumlandıran prestijli bir sunum sundu."
    },
    gallery: [
      {
        type: 'video',
        src: '/works/North_Keyboard/video1_2.mp4',
        autoPlay: true,
        loop: true,
        muted: true
      },
      { type: 'image', src: '/works/North_Keyboard/1.webp' },
      { type: 'image', src: '/works/North_Keyboard/2.webp' },
      {
        type: 'video',
        src: '/works/North_Keyboard/video2.mp4',
        autoPlay: true,
        loop: true,
        muted: true
      },
      { type: 'image', src: '/works/North_Keyboard/3.webp', colSpan: 1 },
      { type: 'image', src: '/works/North_Keyboard/4.webp', colSpan: 1 },
      { type: 'image', src: '/works/North_Keyboard/5.webp', colSpan: 1 },
      { type: 'image', src: '/works/North_Keyboard/6.webp', colSpan: 1 },
      {
        type: 'video',
        src: '/works/North_Keyboard/video3.mp4',
        autoPlay: true,
        loop: true,
        muted: true,
        colSpan: 2
      },
      { type: 'image', src: '/works/North_Keyboard/7.webp', colSpan: 1 },
      { type: 'image', src: '/works/North_Keyboard/8.webp', colSpan: 1 },
      { type: 'image', src: '/works/North_Keyboard/gif1.mp4', colSpan: 1 },
      {
        type: 'video',
        src: '/works/North_Keyboard/video4.mp4',
        autoPlay: true,
        loop: true,
        muted: true,
        colSpan: 1
      }
    ]
  },
  {
    id: 'o3-layer',
    part: 'interactive',
    title: 'O3 Layer',
    description: {
      [Language.EN]: "Brand identity and UI system designed to visualize atmospheric data.",
      [Language.TR]: "Atmosferik verileri görselleştirmek için tasarlanmış marka kimliği ve arayüz sistemi."
    },
    image: '/works/o3_Layer/hero.png',
    heroFit: 'contain',
    client: "O3 Layer",
    clientLogo: '/works/o3_Layer/o3_logo.png',
    year: "2025",
    services: ["Brand Strategy", "Product Visualizations"],
    challenge: {
      [Language.EN]: "The process carried out for O3 Layer was not just a design project but handled as a strategic transformation clarifying the brand's digital positioning and growth vision. While the UI/UX structure developed for the web platform was conceived with a simple and powerful architecture centering on the user experience; 3D animations and visual language created a dynamic identity supporting the brand's technology-oriented character. Along with the logo design, all brand elements were restructured under a single holistic system.",
      [Language.TR]: "O3 Layer için yürütülen süreç, yalnızca bir tasarım çalışması değil; markanın dijital konumlanmasını ve büyüme vizyonunu netleştiren stratejik bir dönüşüm olarak ele alındı. Web platformu için geliştirilen UI/UX yapısı, kullanıcı deneyimini merkeze alan sade ve güçlü bir mimariyle kurgulanırken; 3D animasyonlar ve görsel dil markanın teknoloji odaklı karakterini destekleyen dinamik bir kimlik oluşturdu. Logo tasarımıyla birlikte tüm marka unsurları tek bir bütüncül sistem altında yeniden yapılandırıldı."
    },
    solution: {
      [Language.EN]: "During this process, a 360° brand strategy and roadmap were also created, placing O3 Layer's market position and growth potential within a clear framework. Investor presentations were structured to express the vision, scalability, and technological power with a trustworthy narrative. The resulting work offered a comprehensive transformation that brought O3 Layer to a powerful, consistent, and investment-oriented brand structure on both digital and strategic levels.",
      [Language.TR]: "Bu süreçte aynı zamanda 360° marka stratejisi ve yol haritası oluşturularak, O3 Layer’ın pazardaki konumu ve büyüme potansiyeli net bir çerçeveye oturtuldu. Hazırlanan yatırımcı sunumları; vizyonu, ölçeklenebilirliği ve teknolojik gücü güven veren bir anlatımla ifade edecek şekilde kurgulandı. Ortaya çıkan çalışma, O3 Layer’ı hem dijital hem stratejik düzlemde güçlü, tutarlı ve yatırım odaklı bir marka yapısına taşıyan kapsamlı bir dönüşüm sundu."
    },
    gallery: [
      {
        type: 'group',
        colSpan: 1,
        items: [
          { src: '/works/o3_Layer/gif1.webp' },
          { src: '/works/o3_Layer/gif2.webp' }
        ]
      },
      {
        type: 'text',
        colSpan: 1,
        content: {
          [Language.EN]: "The core of our design strategy was 'Data as Motion'. Instead of static charts, we used fluid dynamics to represent air currents.",
          [Language.TR]: "Tasarım stratejimizin çekirdeği 'Hareket Olarak Veri'ydi. Statik grafikler yerine, hava akımlarını temsil etmek için akışkan dinamikler kullandık."
        }
      },
      {
        type: 'text',
        colSpan: 1,
        content: {
          [Language.EN]: "We designed the interface to be legible in all lighting conditions, creating a distinct Light and Dark mode that maintains brand coherence.",
          [Language.TR]: "Arayüzü her türlü ışık koşulunda okunabilir olacak şekilde tasarladık ve marka bütünlüğünü koruyan belirgin bir Açık ve Koyu mod oluşturduk."
        }
      },
      {
        type: 'group',
        colSpan: 1,
        items: [
          { src: '/works/o3_Layer/2.webp' },
          { src: '/works/o3_Layer/1.jpg' }
        ]
      }
    ]
  },
  {
    id: 'octopus-bridge',
    part: 'form',
    title: 'Octopus Bridge',
    description: {
      [Language.EN]: "Brand identity and motion design for Octopus Bridge.",
      [Language.TR]: "Octopus Bridge için marka kimliği ve hareket tasarımı."
    },
    image: '/works/Octopus/hero.webp',
    heroFit: 'cover',
    client: "Octopus",
    clientLogo: '/works/Octopus/octopus_Logo.webp',
    year: "2024",
    services: ["Brand Strategy", "Motion Design"],
    challenge: {
      [Language.EN]: "The work carried out for Octopus Bridge was handled as a holistic design process that strengthens the brand's digital identity and clarifies its vision. While the UI/UX structure developed for the web platform reimagined the user experience with a simple and fluid architecture; logo design, hand-drawn illustrations, and the established color system transformed the brand's character into a unique and memorable structure. The entire visual language was structured to create a consistent brand integrity supporting the company's vision.",
      [Language.TR]: "Octopus Bridge için yürütülen çalışma, markanın dijital kimliğini güçlendiren ve vizyonunu netleştiren bütüncül bir tasarım süreci olarak ele alındı. Web platformu için geliştirilen UI/UX yapısı, kullanıcı deneyimini sade ve akıcı bir mimariyle yeniden kurgularken; logo tasarımı, el çizimi illüstrasyonlar ve belirlenen renk sistemi markanın karakterini özgün ve hatırlanabilir bir yapıya dönüştürdü. Tüm görsel dil, firmanın vizyonunu destekleyen tutarlı bir marka bütünlüğü oluşturacak şekilde yapılandırıldı."
    },
    solution: {
      [Language.EN]: "While dynamism was added to the digital experience through Lottie animations and motion design elements, brand interaction was carried to different platforms with secondary communication tools like Telegram sticker sets. The resulting work offered a comprehensive transformation that moved Octopus Bridge to a powerful, integrated, and modern brand structure, not only visually but also strategically and communicatively.",
      [Language.TR]: "Lottie animasyonlar ve hareketli tasarım öğeleriyle dijital deneyime dinamizm kazandırılırken, Telegram sticker setleri gibi yan iletişim araçlarıyla marka etkileşimi farklı platformlara taşındı. Ortaya çıkan çalışma, Octopus Bridge’i yalnızca görsel olarak değil, stratejik ve iletişimsel açıdan da güçlü, bütünlüklü ve modern bir marka yapısına taşıyan kapsamlı bir dönüşüm sundu."
    },
    gallery: [
      { type: 'image', src: '/works/Octopus/1.webp', colSpan: 2 },
      { type: 'image', src: '/works/Octopus/big_anim.webp', colSpan: 2 },
      {
        type: 'group',
        colSpan: 2,
        cols: 4,
        items: [
          { src: '/works/Octopus/Head.png' },
          { src: '/works/Octopus/beher.webp' },
          { src: '/works/Octopus/buyutec.webp' },
          { src: '/works/Octopus/merkeziyetsiz.webp' }
        ]
      },
      {
        type: 'group',
        colSpan: 2,
        cols: 4,
        items: [
          { src: '/works/Octopus/portal.webp' },
          { src: '/works/Octopus/ucan.webp' },
          { src: '/works/Octopus/09345c204061893.66a24feeb86e1.mp4' },
          { src: '/works/Octopus/20518f204061893.66a24feebe41a.mp4' }
        ]
      },
      {
        type: 'group',
        colSpan: 2,
        cols: 4,
        items: [
          { src: '/works/Octopus/2a51b2204061893.66a24feeb9fa9.mp4' },
          { src: '/works/Octopus/2f6196204061893.66a24feebc86d.mp4' },
          { src: '/works/Octopus/487c2c204061893.66a24feebeba5.mp4' },
          { src: '/works/Octopus/547947204061893.66a24feebfd57.mp4' }
        ]
      },
      {
        type: 'group',
        colSpan: 2,
        cols: 4,
        items: [
          { src: '/works/Octopus/6c3c10204061893.66a24feec07a6.mp4' },
          { src: '/works/Octopus/76c0f4204061893.66a24feebd092.mp4' },
          { src: '/works/Octopus/98c260204061893.66a24feeb9a62.mp4' },
          { src: '/works/Octopus/990381204061893.66a24feebf40b.mp4' }
        ]
      },
      {
        type: 'group',
        colSpan: 2,
        cols: 4,
        items: [
          { src: '/works/Octopus/e42db6204061893.66a24feec0f75.mp4' },
          { src: '/works/Octopus/ebefc1204061893.66a24feec185f.mp4' },
          { src: '/works/Octopus/eccbd3204061893.66a24feebda5d.mp4' },
          { src: '/works/Octopus/ed5814204061893.66a24feeb8cab.mp4' }
        ]
      }
    ]
  },
];

export const FRAGMENTS: Fragment[] = [
  {
    id: 'Immersive_LED_Room',
    title: {
      [Language.EN]: 'Immersive LED Room: Technical Notes',
      [Language.TR]: 'İmmersif LED Oda: Teknik Notlar'
    },
    type: {
      [Language.EN]: 'Technical Document',
      [Language.TR]: 'Teknik Doküman'
    },
    date: '11.2026',
    image: '/fragments/Immersive_LED_Room/cover.jpg',
    loadBlocks: () => import('./fragments/Immersive_LED_Room').then(m => m.blocks)
  },
  {
    id: 'Anamorphic_Corner_LED',
    title: {
      [Language.EN]: 'One File, One Eye Point',
      [Language.TR]: 'Tek Dosya, Tek Bakış Noktası'
    },
    type: {
      [Language.EN]: 'Technical Note',
      [Language.TR]: 'Teknik Not'
    },
    date: '07.2026',
    image: '/fragments/Anamorphic_Corner_LED/cover.svg',
    blocks: [
      {
        kind: 'text',
        content: {
          [Language.TR]: `Bu notta, iki köşe LED ekran için kurduğumuz anamorfik üretim düzenini paylaşıyoruz. İçerikten çok, görüntünün ekrana nasıl oturduğunu anlatıyoruz: ölçüler, bakış noktası, warp ve teslim.

Köşe LED'de izleyici düz bir görüntü değil, kırılmış bir yüzey görür. İki yüz ve aradaki kavis aynı anda okunur; bir nesnenin ekrandan dışarı taşıyormuş gibi görünmesi de tam bu kırılmadan gelir. Bu yüzden görüntüyü ekrana göre değil, izleyicinin gözüne göre kuruyoruz.`,
          [Language.EN]: `In this note, we share the anamorphic production setup we built for two corner LED screens. It is less about the content and more about how an image sits on the screen: measurements, eye point, warp and delivery.

On a corner LED, the viewer does not see a flat picture but a folded surface. Both faces and the curve between them are read at once, and the feeling that an object is breaking out of the screen comes precisely from that fold. So we build the image not for the screen, but for the viewer's eye.`
        }
      },
      {
        kind: 'figure',
        src: {
          [Language.EN]: '/fragments/Anamorphic_Corner_LED/01_file_en.svg',
          [Language.TR]: '/fragments/Anamorphic_Corner_LED/01_file_tr.svg'
        }
      },
      {
        kind: 'text',
        content: {
          [Language.TR]: `Her şey ekran ölçüsüyle başlıyor. İki ekran da P5, yani 1 metre 200 piksel. Teslim dosyası açılmış ekranın kendisi: sol yüz, 320 piksellik kavis ve sağ yüz tek bir videoda yan yana duruyor ve yüzler ayrı dosyalara bölünmüyor.

İki ekranda uzun yüzler ters tarafta. Köşe birinde soldan yüzde 35'te, diğerinde yüzde 57'de. Bu yüzden tek bir render'ı ölçekleyip iki ekranda kullanamıyoruz. Sahne aynı kalıyor; kamera, warp ve render her ekran için ayrı.`,
          [Language.EN]: `Everything starts with the screen's measurements. Both screens are P5, meaning 1 metre equals 200 pixels. The delivery file is the unfolded screen itself: the left face, the 320-pixel curve and the right face sit side by side in one video, and the faces are never split into separate files.

The long faces are on opposite sides of the two screens. The corner sits at 35% from the left on one and at 57% on the other, so a single render cannot simply be rescaled for both. The scene stays the same; the camera, warp and render are made for each screen separately.`
        }
      },
      {
        kind: 'figure',
        src: {
          [Language.EN]: '/fragments/Anamorphic_Corner_LED/02_plan_en.svg',
          [Language.TR]: '/fragments/Anamorphic_Corner_LED/02_plan_tr.svg'
        }
      },
      {
        kind: 'figure',
        src: {
          [Language.EN]: '/fragments/Anamorphic_Corner_LED/03_section_en.svg',
          [Language.TR]: '/fragments/Anamorphic_Corner_LED/03_section_tr.svg'
        }
      },
      {
        kind: 'text',
        content: {
          [Language.TR]: `Anamorfik bir görüntünün tek bir doğru noktası var. Göz noktasını planda ve kesitte sabitledik: yerden 1,60 metre, köşeye yaklaşık 27 metre. Ekranın alt kenarı yerden 9 metre yukarıda, izleyici ekrana 16 ile 29 derece arasında yukarı bakıyor. Bu açı, sahnedeki hacimlerin nasıl dizileceğini ve ne kadar yükseleceğini de belirliyor.

Göz noktası sahada fotoğraf ve ölçüyle netleştiğinde yalnızca warp yeniden hesaplanıyor; içerik sahnesine dokunmuyoruz.`,
          [Language.EN]: `An anamorphic image has exactly one correct point. We fixed the eye point in plan and in section: 1.60 metres above the ground and roughly 27 metres from the corner. The bottom edge of the screen is 9 metres up, so the viewer looks up at the screen between 16 and 29 degrees. That angle also decides how the volumes in the scene are staggered and how high they rise.

When the eye point is confirmed on site with photographs and measurements, only the warp is recalculated; the content scene stays untouched.`
        }
      },
      {
        kind: 'figure',
        src: {
          [Language.EN]: '/fragments/Anamorphic_Corner_LED/04_warp_en.svg',
          [Language.TR]: '/fragments/Anamorphic_Corner_LED/04_warp_tr.svg'
        }
      },
      {
        kind: 'text',
        content: {
          [Language.TR]: `Warp, gözden ekrana çizilen bir doğrudan ibaret. Gözle nesneyi birleştiren çizgi LED'in neresine değiyorsa, nesnenin rengi oraya basılıyor. Düz bir monitörde dosya eğri büğrü görünüyor: küp köşenin iki yanına yayılıyor, zemin ızgarası kavis boyunca bükülüyor. Aynı dosyaya göz noktasından bakınca küp düzgün bir küpe dönüyor ve çerçevenin önüne taşıyor.

Bu pafta bir test hacmi. Köşeden dışarı itilmiş 2,4 metrelik bir küp ve ekran düzleminin arkasına gömülmüş bir zemin ızgarası, aynı karenin iki bakışını yan yana koymak için yeterli.`,
          [Language.EN]: `Warp is nothing more than a straight line drawn from the eye to the screen. Wherever the line joining the eye and an object meets the LED, the object's colour is printed there. On a flat monitor the file looks bent out of shape: the cube spreads across both sides of the corner and the floor grid bends along the curve. Seen from the eye point, the same file turns back into a clean cube that steps out in front of the frame.

This sheet uses a test volume. A 2.4-metre cube pushed out of the corner and a floor grid recessed behind the screen plane are enough to put two views of the same frame side by side.`
        }
      },
      {
        kind: 'figure',
        src: {
          [Language.EN]: '/fragments/Anamorphic_Corner_LED/05_pipeline_en.svg',
          [Language.TR]: '/fragments/Anamorphic_Corner_LED/05_pipeline_tr.svg'
        }
      },
      {
        kind: 'text',
        content: {
          [Language.TR]: `Üretimi Blender'da üç sahneye ayırdık. İçerik sahnesi gerçek 3D sahne; göz kamerasından render alınıyor. Warp sahnesi bu render'ı ölçülü LED yüzeyine yansıtıyor ve ortografik bir kamerayla düz dosyaya açıyor. Her LED tepe noktası göz kamerasındaki konumunu bir öznitelik olarak taşıyor, yüzeyin geri kalanı bu değerlerden hesaplanıyor. Sokak sahnesi ise çıkan dosyayı gerçek ölçülü ekranda oynatıyor; sonucu hem yandan hem gözden kontrol ediyoruz.

Shader'ın hesabını Blender'ın kendi projeksiyonuyla karşılaştırdık; en büyük fark 5 × 10⁻⁸.`,
          [Language.EN]: `We split production into three scenes in Blender. The content scene is the real 3D scene, rendered from the eye camera. The warp scene projects that render onto the measured LED surface and unfolds it into a flat file with an orthographic camera. Every LED vertex carries its position in the eye camera as an attribute, and the rest of the surface is computed from those values. The street scene then plays the resulting file on the screen at real scale, and we check the result both from the side and from the eye.

We compared the shader's maths against Blender's own projection; the largest difference is 5 × 10⁻⁸.`
        }
      },
      {
        kind: 'figure',
        src: {
          [Language.EN]: '/fragments/Anamorphic_Corner_LED/06_frame_en.svg',
          [Language.TR]: '/fragments/Anamorphic_Corner_LED/06_frame_tr.svg'
        }
      },
      {
        kind: 'text',
        content: {
          [Language.TR]: `Ekranın kendi kenarı aşılamıyor; taşma hissini sahte bir çerçeve kuruyor. LED kenarından 1 metre içeride 0,30 metre kalınlığında bir çerçeve çubuğu çiziyor, onu ekran düzleminin 0,12 metre önüne koyuyoruz. Çerçevenin dışı siyah kalıyor.

Ekran düzleminin arkasındaki her şey derinlik olarak okunuyor; önündeki her şey göze yaklaştıkça büyüyor. Bu yüzden her üç karede bir, öndeki nesnelerin gözden bakınca LED sınırının içinde kalıp kalmadığını ve birbirine girip girmediğini ölçüyoruz.

Teslim: 30 fps, 15 saniye (450 kare), H.264 mp4, ekran başına tek parça dosya. Yayından önce ekranda bir test oynatması yapılıyor.`,
          [Language.EN]: `The screen's own edge cannot be crossed; the sense of breaking out is built with a false frame. We draw a 0.30-metre frame bar 1 metre inside the LED edge and place it 0.12 metres in front of the screen plane. Everything outside the frame stays black.

Anything behind the screen plane reads as depth; anything in front of it grows as it comes closer to the eye. That is why, every third frame, we measure whether the objects in front stay inside the LED edge as seen from the eye, and whether any of them intersect.

Delivery: 30 fps, 15 seconds (450 frames), H.264 mp4, one continuous file per screen. A test playback runs on the screen before broadcast.`
        }
      },
      {
        kind: 'text',
        content: {
          [Language.TR]: `Aynı işte üçüncü bir ekran vardı: çatıdaki köşe ekranın hemen altında, cepheye düz asılı dikey bir LED. 1152 × 4608 piksel, yani 5,76 × 23,04 metre. Köşe olmadığı için warp da yok; render ekranın kendisi oluyor ve 1:1 piksel olarak teslim ediliyor.

Düz bir yüzeyde taşma hissi kıvrımdan gelmiyor. Onu yine sahte çerçeve kuruyor: çerçeve LED ölçüsünde, ayrı bir katman olarak çiziliyor ve zemin iki yanından dışarı taşıyor.

İzleyici ekrana aşağıdan bakıyor. Kamerayı yukarı eğseydik dikey çizgiler birbirine yaklaşır, 23 metrelik yüzey yukarı doğru daralırdı. Bunun yerine kamera düz bakıyor ve kadrajı lens kaydırmasıyla yukarı alıyoruz. Sensör de ekranla aynı oranda, 1:4.

Sahne aynı, dizilim değişiyor. Yatayda yana yayılan katmanlar burada üst üste geliyor: üstte gökyüzü, ortada dağ ve yol, altta yamaç. Yatay için kurulan bazı öğeler dikeye taşınamadı. Sabit bir yükseklik bandında yağan kar, 23 metrelik yüzeyde tek bir şerit gibi kaldı; dikeyde üç katmana böldük.

Teslim: 30 fps, 15 saniye (450 kare), H.264 mp4, tek parça dosya.`,
          [Language.EN]: `The same project had a third screen: a vertical LED hung flat on the façade, directly below the corner screen on the roof. 1152 × 4608 pixels, or 5.76 × 23.04 metres. With no corner there is no warp; the render is the screen itself and is delivered pixel for pixel.

On a flat surface the sense of breaking out does not come from a fold. The false frame builds it again: the frame is drawn at LED size as a separate layer, and the ground steps out past it on both sides.

The viewer looks up at the screen. Tilting the camera up would make the verticals converge and the 23-metre surface would taper towards the top. Instead the camera looks straight ahead and we raise the framing with a lens shift. The sensor matches the screen's ratio, 1:4.

The scene stays the same; the arrangement changes. Layers that spread sideways on the horizontal screens stack on top of each other here: sky at the top, mountain and path in the middle, the slope at the bottom. Some elements built for the horizontal screens did not carry over. Snow falling in a fixed height band read as a single strip across 23 metres, so on the vertical screen we split it into three layers.

Delivery: 30 fps, 15 seconds (450 frames), H.264 mp4, one continuous file.`
        }
      },
      {
        kind: 'credits',
        content: {
          [Language.TR]: `Anamorfik kurulum ve teknik çizimler: Nebil Erşan Elcenabi`,
          [Language.EN]: `Anamorphic setup and technical drawings: Nebil Erşan Elcenabi`
        }
      }
    ]
  },
  {
    id: 'The_Materialization_of_Madde',
    title: {
      [Language.EN]: 'The Materialization of Madde',
      [Language.TR]: 'Maddenin Somutlaşması'
    },
    type: {
      [Language.EN]: 'Sketch',
      [Language.TR]: 'Eskiz'
    },
    date: '02.2025',
    image: '/fragments/The_Materialization_of_Madde/Cover.png',
    blocks: [
      {
        kind: 'image',
        src: '/fragments/The_Materialization_of_Madde/Cover.png'
      },
      {
        kind: 'text',
        content: {
          [Language.TR]: `Bu yazıda, ismimizin çizgilerde nasıl hayat bulduğunun, kütle ve boşluk arasında kurduğumuz o dengenin hikayesini paylaşıyoruz.

Logo fikrini üretirken işe varlığın kökenine inerek başladık. Alfabenin ilk harfi olan "a"nın taşıdığı başlangıç vurgusu, etimolojide temel kavramlarla örtüşüyordu: Aristoteles′in hylē "1. ahşap hammaddesi, 2. Madde gibi olarak tanımladığı sözcük, tıpkı Yunanca aslı gibi esasen "ağaç, tomruk, ahşap" anlamına gelmekte olup" işlevsel ve temel "maddeleri" anlam olarak barındırmaktadır. Ayrıca Arapça'da madd yayılma, uzama filidir; her ne kadar etimolojik olarak farklı köken olsa da bizim "biçimleri hareketlendirme" prensibini ifade etmektedir. Logo tasarımımız bu nedenle maddenin kendisiyle, onun içindeki boşlukla olan ilişkisini yansıtmalıydı ve biz de kütle-boşluğun iç içe geçtiği bir denge kurmayı hedefledik. Böylece logomuz bir alanın içinde bulunan herhangi bir maddeyi tanımlayacak ve aynı zamanda ayırt edilebilen bir biçim oluşturmak istedik.`,
          [Language.EN]: `In this piece, we share the story of how our name came to life in lines — and the balance we struck between mass and void.

When developing the logo concept, we began by tracing the origins of existence itself. The initial emphasis carried by "a" — the first letter of the alphabet — resonated with foundational concepts in etymology: Aristotle's hylē, defined as "1. raw timber, 2. Matter," a word that in its Greek origin essentially means "wood, log, timber," while also carrying the meaning of functional and elemental "matters." In Arabic, madd is the verb for spreading and extending; though etymologically distinct, it expresses our principle of "animating forms." Our logo design therefore had to reflect matter's relationship with itself — and with the void within it — and we set out to establish a balance where mass and void intertwine. We wanted our logo to define any matter within a space while simultaneously forming a distinguishable shape.`
        }
      },
      {
        kind: 'image',
        src: '/fragments/The_Materialization_of_Madde/1.jpeg'
      },
      {
        kind: 'text',
        content: {
          [Language.TR]: `Logonun biçimsel kurgusunda, ismimizin doğasına uygun olarak soyut ancak kendi içinde kesintisiz bir ritim oluşturmasını bekledik. M-A-D-D-E harfleri yan yana geldiğinde, farklı biçimlerin yığması gibi değil, hepsi aynı "maddeden" oyulmuş, aynı özden kopup gelmiş hissini vermeliydi. Bunu sağlamak için italik bir dikdörtgeni ana referans (base) olarak belirledik ve harfleri bu temel formun üzerine inşa ettik. Eskiz süreçlerimizde harflerin yapısını bozmamaya, eklemeler veya boşluklar yaratsak bile o ana formun karakterini korumasına özen gösterdik. Ortaya çıkan biçimler, maddenin kendine has o saf ve ayrışmaz bütünlüğünü yansıtıyordu.`,
          [Language.EN]: `In the formal composition of the logo, we expected it to create an abstract yet internally unbroken rhythm — true to the nature of our name. When the letters M-A-D-D-E appear side by side, they should not feel like an accumulation of different forms, but rather as if all were carved from the same "matter," broken from the same essence. To achieve this, we established an italic rectangle as the primary reference (base) and built the letters upon this foundational form. Throughout our sketching process, we took care not to disrupt the structure of the letters — even when introducing additions or voids, we preserved the character of that base form. The resulting shapes reflected the pure and indivisible wholeness that is unique to matter itself.`
        }
      },
      {
        kind: 'image-pair',
        srcs: ['/fragments/The_Materialization_of_Madde/2.jpeg', '/fragments/The_Materialization_of_Madde/3.jpeg']
      },
      {
        kind: 'text',
        content: {
          [Language.TR]: `Tasarım süreci hiçbir zaman düz bir çizgi değildir; kendi içimizde en çok tartıştığımız nokta, formun ne kadar deneysel kalacağı ve nerede işlevselliğe teslim olacağıydı. Bauhaus prensiplerinden aldığımız ilham, bize işlevi her zaman ön planda tutmamızı söylüyordu. Ortaya çıkan o "boşluklu" ve soyut yapı, markanın imajını doğrudan yansıtıp görsel olarak bizi çok heyecanlandırsa da markanın akılda kalıcılığı ve okunabilirliği de bir o kadar kritikti.

Bir tasarımın çok deneysel kalıp işlevden uzaklaşması riskine karşı logoyu sadeleştirmeye karar verdik. Örneğin, başlardaki alternatiflerde kelimenin dengesini biraz bozan ilk "m" harfini daha düz ve okunaklı bir forma çekerek, deneyselliği okunabilirlikle dengeledik. Nihayetinde önemli olan, logoyu bir bulmaca gibi çözdürmek değil; ismin ve o ismin yarattığı hissin zihne kazınmasıydı. Tıpkı iyi bir mimari yapının silüetini unutsanız da ismini ve size hissettirdiğini asla unutmamanız gibi.

Bu güçlü ve karakteristik yapıyı destekleyecek tipografi seçimi de en az logonun kendi formu kadar önemliydi. Tercihimiz, tarafsız yapısıyla bilinen Neue Kabel oldu. Neue Kabel'ı seçmemizin nedeni, onun bu tanımsız kalabilme gücüydü; böylece Madde Studio'nun logosu her yerde, her yüzeyde ve her şey için kullanılabilir evrensel bir zemin kazanmış oldu.`,
          [Language.EN]: `The design process is never a straight line. The point we debated most internally was how experimental the form should remain, and where it would surrender to function. The inspiration we drew from Bauhaus principles told us to always keep function at the forefront. While the resulting "voided" and abstract structure directly reflected the brand's image and thrilled us visually, the brand's memorability and legibility were equally critical.

Against the risk of a design becoming too experimental and losing its function, we decided to simplify the logo. For example, by pulling the initial "m" — which slightly disrupted the balance of the word in early alternatives — into a more straightforward and readable form, we balanced experimentation with legibility. Ultimately, what mattered was not solving the logo like a puzzle, but having the name and the feeling it evokes etched into the mind. Just as you may forget the silhouette of a great building, you never forget its name and what it made you feel.

The choice of typography to support this strong and characteristic structure was no less important than the logo's own form. Our choice was Neue Kabel, known for its neutral structure. The reason we chose Neue Kabel was its power to remain undefined — giving Madde Studio's logo a universal foundation usable everywhere, on every surface, for everything.`
        }
      },
      {
        kind: 'image-pair',
        srcs: ['/fragments/The_Materialization_of_Madde/4.png', '/fragments/The_Materialization_of_Madde/5.png']
      },
      {
        kind: 'credits',
        content: {
          [Language.TR]: `Tasarım: Mehmet Sait Özer, Doruk Teker, Nebil Erşan Elcenabi, Yusuf İhlamur\nFikir: Mehmet Sait Özer, Nebil Erşan Elcenabi`,
          [Language.EN]: `Design: Mehmet Sait Özer, Doruk Teker, Nebil Erşan Elcenabi, Yusuf İhlamur\nConcept: Mehmet Sait Özer, Nebil Erşan Elcenabi`
        }
      }
    ]
  }
];

export const TEAM: TeamMember[] = [
  {
    id: 'doruk',
    name: 'Doruk Teker',
    role: { [Language.EN]: 'Creative Director', [Language.TR]: 'Creative Director' },
    bio: {
      [Language.EN]: "Creative Director",
      [Language.TR]: "Creative Director"
    },
    image: '/team/doruk.jpg',
    isLead: true
  },
  {
    id: 'nebil',
    name: 'Nebil Erşan Elcenabi',
    role: { [Language.EN]: 'Creative Operations', [Language.TR]: 'Creative Operations' },
    bio: {
      [Language.EN]: "Creative Operations",
      [Language.TR]: "Creative Operations"
    },
    image: '/team/nebil.jpg',
    isLead: true
  },
  {
    id: 'yusuf',
    name: 'Yusuf İhlamur',
    role: { [Language.EN]: 'Partner', [Language.TR]: 'Ortak' },
    bio: {
      [Language.EN]: "Executive Director",
      [Language.TR]: "Executive Director"
    },
    image: '/team/yusuf.jpg',
    isLead: true
  },
  {
    id: 'sait',
    name: 'Sait Özer',
    role: { [Language.EN]: 'Art Director', [Language.TR]: 'Sanat Yönetmeni' },
    isLead: false
  },
  {
    id: 'sabri',
    name: 'Sabri Tekeş',
    role: { [Language.EN]: 'Motion Graphic Designer', [Language.TR]: 'Motion Grafik Tasarımcısı' },
    isLead: false
  },

];

export const BRANDS = [
  "TechFlow", "Nordic Home", "Silva", "Future Lab", "Urbanite", "Aura", "Vertex"
];
