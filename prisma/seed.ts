import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function seedDirections() {
  const directions = [
    {
      slug: 'check-up',
      coverImage: '/images/directions/check-up.webp',
      sortOrder: 1,
      isActive: true,
      name_uz: 'Kompleks tekshiruv (Check-up)',
      name_ru: 'Комплексное обследование (Check-up)',
      name_en: 'Comprehensive Check-up',
      name_ko: '종합 건강검진 (Check-up)',
      shortDesc_uz:
        "Koreyaning yetakchi diagnostika markazlarida 1 kun ichida to'liq tibbiy ko'rik va shifokor xulosasi.",
      shortDesc_ru:
        'Полное медицинское обследование и заключение врача за 1 день в ведущих центрах Кореи.',
      shortDesc_en:
        'Full preventive screening and specialist consultation within 1 day at leading Korean centers.',
      shortDesc_ko:
        '한국 주요 건강검진 센터에서 하루 만에 진행되는 정밀 종합검진 및 전문의 상담.',
      body_uz:
        '<h2>Kompleks Check-up dasturi</h2><p>Janubiy Koreya shifoxonalari zamonaviy MRI, KT, endoskopiya va laboratoriya uskunalari yordamida qisqa muddatda keng qamrovli profilaktik tekshiruv o‘tkazish imkonini beradi.</p><ul><li>Bazaviy, kengaytirilgan va onko-skrinig paketlari</li><li>Tekshiruv davomida professional tibbiy tarjimon hamrohligi</li><li>Shifokor bilan natijalar tahlili va keyingi tavsiyalar</li></ul>',
      body_ru:
        '<h2>Программа комплексного Check-up</h2><p>Клиники Южной Кореи оснащены современным оборудованием МРТ, КТ и эндоскопии, позволяющим пройти профилактическую диагностику в сжатые сроки.</p><ul><li>Базовые, расширенные и онко-скрининговые программы</li><li>Сопровождение медицинского переводчика на всех этапах</li><li>Разбор результатов и рекомендации профильного врача</li></ul>',
      body_en:
        '<h2>Comprehensive Health Check-up</h2><p>Korean hospitals provide rapid preventive screening using advanced MRI, CT, endoscopy, and laboratory diagnostics in a structured 1-day or 2-day flow.</p><ul><li>Basic, executive, and cancer-screening programs</li><li>Dedicated medical interpreter support throughout testing</li><li>Specialist review of findings and follow-up guidance</li></ul>',
      body_ko:
        '<h2>종합 건강검진 프로그램</h2><p>한국의 첨단 MRI, CT, 내시경 및 임상병리 장비를 통해 짧은 기간 내에 체계적인 예방 검진을 받을 수 있습니다.</p><ul><li>기본형, 정밀형, 암 특화 검진 패키지</li><li>전 과정 전문 의료 통역사 동행 지원</li><li>전문의 결과 상담 및 향후 건강 관리 안내</li></ul>',
      docsList_uz: JSON.stringify([
        'Xorijiy pasport nusxasi',
        'Avvalgi tibbiy ko‘rik natijalari (mavjud bo‘lsa)',
        'Doimiy qabul qilinayotgan dorilar ro‘yxati',
        'Shikoyatlar va allergiyalar haqida qisqacha ma’lumot',
        'Qulay sana va safar muddati',
      ]),
      docsList_ru: JSON.stringify([
        'Копия заграничного паспорта',
        'Предыдущие медицинские выписки (при наличии)',
        'Список регулярно принимаемых препаратов',
        'Краткое описание жалоб и аллергий',
        'Предпочтительные даты поездки',
      ]),
      docsList_en: JSON.stringify([
        'Copy of valid passport',
        'Previous medical reports (if available)',
        'List of current regular medications',
        'Summary of symptoms and known allergies',
        'Preferred travel dates',
      ]),
      docsList_ko: JSON.stringify([
        '여권 사본',
        '기존 진료 기록 및 검사 결과지(보유 시)',
        '현재 복용 중인 약물 목록',
        '주요 증상 및 알레르기 정보',
        '희망 방문 일정',
      ]),
      metaTitle_uz: 'Koreyada Check-up tibbiy tekshiruvi | KMB',
      metaTitle_ru: 'Комплексный Check-up в Корее | KMB',
      metaTitle_en: 'Medical Check-up in South Korea | KMB',
      metaTitle_ko: '한국 종합 건강검진 안내 | KMB',
      metaDesc_uz: 'Janubiy Koreyada kompleks Check-up tekshiruvini tashkil etish va tarjimonlik xizmati.',
      metaDesc_ru: 'Организация комплексного Check-up обследования в клиниках Южной Кореи.',
      metaDesc_en: 'Coordinated preventive health check-up programs in South Korea with interpreter support.',
      metaDesc_ko: '한국 주요 병원의 종합 건강검진 예약 및 통역 코디네이션 서비스.',
      faqs: JSON.stringify([
        {
          question_uz: 'Check-up tekshiruvi qancha vaqt oladi?',
          answer_uz: 'Odatda asosiy ko‘riklar 3–5 soat, kengaytirilgan dasturlar esa 1–2 kun davom etadi.',
          question_ru: 'Сколько времени занимает Check-up?',
          answer_ru: 'Стандартная программа занимает 3–5 часов, расширенное обследование — 1–2 дня.',
          question_en: 'How long does a Check-up take?',
          answer_en: 'Standard screening usually takes 3–5 hours; executive programs take 1–2 days.',
          question_ko: '건강검진은 얼마나 걸리나요?',
          answer_ko: '기본 검진은 보통 3~5시간, 정밀 프로그램은 1~2일 정도 소요됩니다.',
        },
        {
          question_uz: 'Tekshiruvdan oldin och qoringa kelish kerakmi?',
          answer_uz: 'Ha, qon tahlillari va endoskopiya uchun ko‘rikdan 8–10 soat oldin ovqatlanmaslik tavsiya etiladi.',
          question_ru: 'Нужно ли приходить натощак?',
          answer_ru: 'Да, для анализов крови и эндоскопии рекомендуется воздержаться от еды за 8–10 часов.',
          question_en: 'Is fasting required before the check-up?',
          answer_en: 'Yes, fasting for 8–10 hours is typically required for blood panels and endoscopy.',
          question_ko: '검진 전 금식이 필요한가요?',
          answer_ko: '네, 혈액 검사와 내시경 검사를 위해 보통 8~10시간 금식이 필요합니다.',
        },
      ]),
    },
    {
      slug: 'oncology',
      coverImage: '/images/directions/oncology.webp',
      sortOrder: 2,
      isActive: true,
      name_uz: 'Onkologiya',
      name_ru: 'Онкология',
      name_en: 'Oncology',
      name_ko: '종양내과 / 암 치료',
      shortDesc_uz:
        'Zamonaviy diagnostika, molekulyar tahlil va ko‘p tarmoqli konsilium orqali onkologik yordamni muvofiqlashtirish.',
      shortDesc_ru:
        'Координация онкологической помощи в Корее: ПЭТ-КТ диагностика, молекулярный анализ и консилиум.',
      shortDesc_en:
        'Coordinated access to Korean cancer centers, PET-CT imaging, and multidisciplinary care boards.',
      shortDesc_ko:
        'PET-CT 정밀 진단, 분자 분석 및 다학제 협진을 연계하는 한국 암 치료 코디네이션.',
      body_uz:
        '<h2>Koreyada onkologik diagnostika va davolash</h2><p>KMB bemorlarga Janubiy Koreyaning ixtisoslashtirilgan onkologiya markazlari bilan tezkor bog‘lanish, dastlabki tibbiy hujjatlarni tarjima qilish va shifokor fikrini olishda ko‘maklashadi.</p><ul><li>PET-CT, biopsiya qayta ko‘rigi va genetik profil tahlili</li><li>Onkolog, jarroh va radiolog ishtirokidagi ko‘p tarmoqli yondashuv</li><li>Davolash rejasini bemorga tushunarli tilda yetkazish</li></ul>',
      body_ru:
        '<h2>Онкологическая диагностика и лечение в Корее</h2><p>KMB помогает пациентам с переводом медицинских документов, получением предварительного мнения специалистов и организацией приёма в профильных онкоцентрах Кореи.</p><ul><li>ПЭТ-КТ, пересмотр гистологии и молекулярное профилирование</li><li>Мультидисциплинарный подход с участием онколога, хирурга и радиолога</li><li>Сопровождение переводчика на всех консультациях</li></ul>',
      body_en:
        '<h2>Oncology Care Coordination in Korea</h2><p>KMB assists international patients with medical record translation, preliminary specialist review, and appointment coordination at accredited Korean oncology centers.</p><ul><li>PET-CT, pathology review, and genomic profiling coordination</li><li>Multidisciplinary board consultations</li><li>Dedicated interpretation during doctor visits</li></ul>',
      body_ko:
        '<h2>한국 암 진단 및 치료 연계</h2><p>KMB는 해외 환자의 의무기록 번역, 사전 전문의 소견 확인 및 한국 주요 암센터 진료를 체계적으로 연계합니다.</p><ul><li>PET-CT, 병리 슬라이드 재판독 및 유전자 검사 연계</li><li>다학제 협진 진료 일정 조율</li><li>진료 전 과정 전문 의료 통역 지원</li></ul>',
      docsList_uz: JSON.stringify([
        'Xorijiy pasport nusxasi',
        'Gistologiya / biopsiya xulosasi',
        'Oxirgi KT, MRT yoki PET-KT tasvirlari (DICOM)',
        'Bemorning davolash tarixi va epikriz',
        'Qon tahlillari natijalari',
      ]),
      docsList_ru: JSON.stringify([
        'Копия заграничного паспорта',
        'Заключение гистологии / биопсии',
        'Снимки КТ, МРТ или ПЭТ-КТ (DICOM)',
        'Выписной эпикриз и история лечения',
        'Актуальные анализы крови',
      ]),
      docsList_en: JSON.stringify([
        'Passport copy',
        'Pathology / biopsy report',
        'Recent CT, MRI, or PET-CT scans (DICOM)',
        'Medical summary and treatment history',
        'Recent blood test results',
      ]),
      docsList_ko: JSON.stringify([
        '여권 사본',
        '조직검사 / 병리 결과지',
        '최근 CT, MRI 또는 PET-CT 영상 자료(DICOM)',
        '진료 요약서 및 치료 이력',
        '최근 혈액검사 결과',
      ]),
      metaTitle_uz: 'Koreyada onkologiya va diagnostika | KMB',
      metaTitle_ru: 'Онкология в Южной Корее | KMB',
      metaTitle_en: 'Oncology Treatment Coordination in Korea | KMB',
      metaTitle_ko: '한국 암 진단 및 치료 코디네이션 | KMB',
      metaDesc_uz: 'Koreya onkologiya shifoxonalariga tibbiy hujjatlarni yuborish va safarni tashkil etish.',
      metaDesc_ru: 'Организация обследования и лечения в онкологических центрах Южной Кореи.',
      metaDesc_en: 'Coordinate oncology consultations and diagnostics with Korean medical centers.',
      metaDesc_ko: '한국 암센터 사전 상담 및 내원 일정 코디네이션 서비스.',
      faqs: JSON.stringify([
        {
          question_uz: 'Koreyaga borishdan oldin shifokor fikrini olish mumkinmi?',
          answer_uz: 'Ha, mavjud tibbiy hujjatlar va DICOM tasvirlar tarjima qilinib, shifoxonaga dastlabki ko‘rib chiqish uchun yuboriladi.',
          question_ru: 'Можно ли получить предварительное мнение врача до поездки?',
          answer_ru: 'Да, мы переводим выписки и передаём снимки в клинику для предварительной оценки специалистом.',
          question_en: 'Can we request a preliminary review before traveling?',
          answer_en: 'Yes, translated records and scans can be submitted to the hospital for an initial specialist review.',
          question_ko: '방한 전 사전 소견을 받아볼 수 있나요?',
          answer_ko: '네, 의무기록과 영상 자료를 번역해 병원에 사전 검토를 요청할 수 있습니다.',
        },
      ]),
    },
    {
      slug: 'orthopedics',
      coverImage: '/images/directions/orthopedics.webp',
      sortOrder: 3,
      isActive: true,
      name_uz: 'Ortopediya',
      name_ru: 'Ортопедия',
      name_en: 'Orthopedics',
      name_ko: '정형외과 / 척추·관절',
      shortDesc_uz:
        'Bo‘g‘imlar, umurtqa pog‘onasi kasalliklari va reabilitatsiya bo‘yicha Koreya klinikalari xizmatlari.',
      shortDesc_ru:
        'Диагностика и лечение заболеваний позвоночника и суставов, эндопротезирование и реабилитация.',
      shortDesc_en:
        'Spine, joint, arthroscopy, and rehabilitation coordination at specialized Korean orthopedic centers.',
      shortDesc_ko:
        '척추·관절 정밀 치료, 관절내시경 및 재활 프로그램을 연계하는 정형외과 서비스.',
      body_uz:
        '<h2>Ortopediya va umurtqa pog‘onasi markazlari</h2><p>Koreya ortopedik shifoxonalari tizza va chanoq-son bo‘g‘imlari, umurtqa churrasi hamda sport jarohatlari bo‘yicha zamonaviy minimal invaziv usullarni qo‘llaydi.</p><ul><li>Artroskopik va minimal invaziv muolajalar</li><li>Operatsiyadan keyingi tizimli reabilitatsiya</li><li>Bemor uchun qulay nogironlar aravachasi va transport yordami</li></ul>',
      body_ru:
        '<h2>Ортопедия и хирургия позвоночника</h2><p>Профильные клиники Кореи применяют малоинвазивные методики при грыжах позвоночника, артрозах и спортивных травмах, сочетая лечение с программой реабилитации.</p><ul><li>Малоинвазивная хирургия и артроскопия</li><li>Индивидуальные программы реабилитации</li><li>Организация безбарьерного трансфера</li></ul>',
      body_en:
        '<h2>Orthopedics & Spine Care</h2><p>Specialized Korean orthopedic centers offer minimally invasive spine procedures, joint care, and structured physical rehabilitation.</p><ul><li>Arthroscopic and minimally invasive options</li><li>Post-procedure physical rehabilitation planning</li><li>Accessible airport and clinic transfer assistance</li></ul>',
      body_ko:
        '<h2>정형외과 및 척추·관절 치료</h2><p>한국 정형외과 전문 병원은 척추 질환, 관절염 및 스포츠 손상에 대해 최소침습 치료와 체계적인 재활을 제공합니다.</p><ul><li>관절내시경 및 최소침습 시술 연계</li><li>수술 후 맞춤형 재활 프로그램</li><li>이동 편의를 고려한 전용 차량 지원</li></ul>',
      docsList_uz: JSON.stringify([
        'Xorijiy pasport nusxasi',
        'Rentgen yoki MRT tasvirlari',
        'Ortoped shifokorning avvalgi xulosasi',
        'Harakatlanish cheklovlari haqida ma’lumot',
        'Hamroh kerakligi haqida eslatma',
      ]),
      docsList_ru: JSON.stringify([
        'Копия заграничного паспорта',
        'Снимки рентгена или МРТ',
        'Заключение лечащего ортопеда',
        'Информация об ограничениях подвижности',
        'Необходимость сопровождения',
      ]),
      docsList_en: JSON.stringify([
        'Passport copy',
        'X-ray or MRI images',
        'Previous orthopedic evaluation',
        'Notes on mobility support needs',
        'Companion travel details',
      ]),
      docsList_ko: JSON.stringify([
        '여권 사본',
        'X-ray 또는 MRI 영상 자료',
        '기존 정형외과 진단서',
        '거동 및 이동 보조 필요 여부',
        '보호자 동반 여부',
      ]),
      metaTitle_uz: 'Koreyada ortopediya va reabilitatsiya | KMB',
      metaTitle_ru: 'Ортопедия и лечение суставов в Корее | KMB',
      metaTitle_en: 'Orthopedics & Spine Care in Korea | KMB',
      metaTitle_ko: '한국 정형외과 치료 안내 | KMB',
      metaDesc_uz: 'Umurtqa va bo‘g‘im kasalliklarini Koreyada tekshirish va davolashni tashkil etish.',
      metaDesc_ru: 'Координация лечения позвоночника и суставов в клиниках Южной Кореи.',
      metaDesc_en: 'Coordinate orthopedic and spine consultations in South Korea.',
      metaDesc_ko: '한국 척추·관절 전문 병원 진료 및 재활 코디네이션.',
      faqs: JSON.stringify([
        {
          question_uz: 'Reabilitatsiya davri qancha davom etadi?',
          answer_uz: 'Muolaja turiga qarab reabilitatsiya muddati shifokor tomonidan individual belgilanadi.',
          question_ru: 'Сколько длится реабилитация?',
          answer_ru: 'Сроки реабилитации определяются лечащим врачом индивидуально в зависимости от процедуры.',
          question_en: 'How long is the rehabilitation period?',
          answer_en: 'Rehabilitation duration is determined individually by the attending physician.',
          question_ko: '재활 기간은 보통 얼마나 되나요?',
          answer_ko: '시술 및 수술 종류에 따라 담당 전문의가 개별적으로 안내합니다.',
        },
      ]),
    },
    {
      slug: 'plastic-surgery',
      coverImage: '/images/directions/plastic-surgery.webp',
      sortOrder: 4,
      isActive: true,
      name_uz: 'Plastik jarrohlik',
      name_ru: 'Пластическая хирургия',
      name_en: 'Plastic Surgery',
      name_ko: '성형외과 / 재건 성형',
      shortDesc_uz:
        'Rasmiy litsenziyaga ega Koreya plastik va rekonstruktiv jarrohlik klinikalari bilan hamkorlik.',
      shortDesc_ru:
        'Консультации и организация визитов в лицензированные клиники пластической и реконструктивной хирургии.',
      shortDesc_en:
        'Access to licensed Korean reconstructive and aesthetic surgery clinics with transparent scheduling.',
      shortDesc_ko:
        '보건복지부 등록 한국 성형외과 및 재건 성형 클리닉 상담 및 일정 조율.',
      body_uz:
        '<h2>Plastik va rekonstruktiv jarrohlik</h2><p>KMB faqat rasmiy ro‘yxatdan o‘tgan, xavfsizlik standartlariga rioya qiluvchi plastik va rekonstruktiv jarrohlik klinikalari bilan ishlaydi.</p><ul><li>Rekonstruktiv va estetik yo‘nalishlar bo‘yicha shaxsiy maslahat</li><li>Jarrohlikdan oldin tibbiy ko‘rik va xavfsizlik tekshiruvi</li><li>Koreyada qolish va nazorat ko‘riklari jadvali</li></ul>',
      body_ru:
        '<h2>Пластическая и реконструктивная хирургия</h2><p>Мы сотрудничаем исключительно с лицензированными клиниками, соблюдающими строгие стандарты предоперационной диагностики и наблюдения.</p><ul><li>Очная и предварительная консультация профильного хирурга</li><li>Обязательное предоперационное обследование</li><li>Поддержка переводчика до выписки и снятия швов</li></ul>',
      body_en:
        '<h2>Plastic & Reconstructive Surgery</h2><p>KMB partners exclusively with officially licensed clinics following strict pre-operative safety and post-operative follow-up protocols.</p><ul><li>Preliminary photo/record review and in-person consultation</li><li>Mandatory pre-operative clinical screening</li><li>Scheduled post-procedure follow-up visits</li></ul>',
      body_ko:
        '<h2>성형외과 및 재건 성형</h2><p>KMB는 철저한 수술 전 검사와 사후 관리 기준을 준수하는 정식 등록 의료기관과만 협력합니다.</p><ul><li>전문의 사전 상담 및 대면 진료 예약</li><li>수술 전 필수 안전 검사 진행</li><li>수술 후 경과 관찰 및 통역 지원</li></ul>',
      docsList_uz: JSON.stringify([
        'Xorijiy pasport nusxasi',
        'Shifokor maslahati uchun kerakli fotosuratlar (ixtiyoriy)',
        'Avvalgi operatsiyalar haqida ma’lumot',
        'Allergiya va surunkali kasalliklar ro‘yxati',
        'Koreyada bo‘lish uchun minimal muddat rejasi',
      ]),
      docsList_ru: JSON.stringify([
        'Копия заграничного паспорта',
        'Фотографии для предварительной оценки (по желанию)',
        'Сведения о прошлых вмешательствах',
        'Информация об аллергиях и хронических заболеваниях',
        'Планируемая длительность пребывания',
      ]),
      docsList_en: JSON.stringify([
        'Passport copy',
        'Reference photos for initial assessment (optional)',
        'History of prior procedures',
        'Allergy and chronic condition notes',
        'Planned stay duration in Korea',
      ]),
      docsList_ko: JSON.stringify([
        '여권 사본',
        '사전 상담용 사진 자료(선택)',
        '기존 시술 및 수술 이력',
        '알레르기 및 기저질환 정보',
        '한국 체류 가능 기간',
      ]),
      metaTitle_uz: 'Koreyada plastik va rekonstruktiv jarrohlik | KMB',
      metaTitle_ru: 'Пластическая хирургия в Корее | KMB',
      metaTitle_en: 'Plastic & Reconstructive Surgery in Korea | KMB',
      metaTitle_ko: '한국 성형외과 코디네이션 | KMB',
      metaDesc_uz: 'Litsenziyalangan Koreya plastik jarrohlik klinikalariga maslahat va tashrifni rejalashtirish.',
      metaDesc_ru: 'Организация консультаций в лицензированных клиниках пластической хирургии Кореи.',
      metaDesc_en: 'Coordinate consultations at licensed plastic and reconstructive clinics in Korea.',
      metaDesc_ko: '정식 등록된 한국 성형외과 상담 및 체류 일정 지원.',
      faqs: JSON.stringify([
        {
          question_uz: 'Muolajadan keyin Koreyada qancha vaqt qolish kerak?',
          answer_uz: 'Choklarni olish va nazorat ko‘rigi uchun odatda 7–14 kun qolish tavsiya etiladi.',
          question_ru: 'Сколько дней нужно оставаться в Корее после процедуры?',
          answer_ru: 'Для контрольного осмотра и снятия швов обычно рекомендуется пребывание 7–14 дней.',
          question_en: 'How long should I stay after a procedure?',
          answer_en: 'Usually 7 to 14 days are recommended for follow-up checks and suture removal.',
          question_ko: '시술 후 며칠 정도 체류해야 하나요?',
          answer_ko: '경과 확인과 실밥 제거를 위해 보통 7~14일 체류를 권장합니다.',
        },
      ]),
    },
    {
      slug: 'general-treatment',
      coverImage: '/images/directions/general-treatment.webp',
      sortOrder: 5,
      isActive: true,
      name_uz: 'Umumiy davolanish',
      name_ru: 'Общее лечение',
      name_en: 'General Treatment',
      name_ko: '일반 진료 / 다과목 협진',
      shortDesc_uz:
        'Kardiologiya, nevrologiya, gastroenterologiya, urologiya va boshqa yo‘nalishlarda kompleks tibbiy yordam.',
      shortDesc_ru:
        'Кардиология, неврология, гастроэнтерология, урология и многопрофильное лечение в Корее.',
      shortDesc_en:
        'Cardiology, neurology, gastroenterology, urology, and internal medicine at Korean general hospitals.',
      shortDesc_ko:
        '심장내과, 신경과, 소화기내과, 비뇨의학과 등 종합병원 다과목 진료 연계.',
      body_uz:
        '<h2>Ko‘p tarmoqli umumiy davolanish</h2><p>Murakkab yoki bir nechta mutaxassis ko‘rigini talab qiluvchi holatlarda Koreyaning yirik universitet shifoxonalarida bir joyda keng qamrovli tekshiruv va davolanish tashkil etiladi.</p><ul><li>Kardiologiya va qon-tomir tekshiruvlari</li><li>Nevrologiya, endokrinologiya va gastroenterologiya</li><li>Aniq tashxis qo‘yish va shifokorlar konsiliumi</li></ul>',
      body_ru:
        '<h2>Многопрофильное лечение в университетских клиниках</h2><p>При сочетанных заболеваниях крупные университетские госпитали Кореи позволяют пройти консультации смежных специалистов в рамках одного визита.</p><ul><li>Кардиология и сосудистая диагностика</li><li>Неврология, эндокринология и гастроэнтерология</li><li>Междисциплинарная координация обследования</li></ul>',
      body_en:
        '<h2>Multidisciplinary General Treatment</h2><p>For complex internal medicine needs, Korea’s tertiary university hospitals coordinate specialists across cardiology, neurology, gastroenterology, and more.</p><ul><li>Cardiovascular and metabolic evaluations</li><li>Neurology, endocrinology, and GI care</li><li>Seamless appointment scheduling across departments</li></ul>',
      body_ko:
        '<h2>종합병원 일반·다과목 진료</h2><p>복합 질환이나 다학제 진료가 필요한 경우 한국 대학병원의 여러 진료과 협진을 통해 체계적인 검사와 치료를 받을 수 있습니다.</p><ul><li>심장·혈관 및 내분비 정밀 진료</li><li>신경과 및 소화기내과 전문 상담</li><li>진료과 간 원스톱 예약 조율</li></ul>',
      docsList_uz: JSON.stringify([
        'Xorijiy pasport nusxasi',
        'Shifokor ko‘chirmasi (epikriz)',
        'Laboratoriya va instrumental tahlillar',
        'Qabul qilinayotgan dorilar ro‘yxati',
        'Asosiy shikoyatlar bayoni',
      ]),
      docsList_ru: JSON.stringify([
        'Копия заграничного паспорта',
        'Медицинская выписка',
        'Лабораторные и инструментальные анализы',
        'Список принимаемых медикаментов',
        'Описание основных жалоб',
      ]),
      docsList_en: JSON.stringify([
        'Passport copy',
        'Medical summary / referral letter',
        'Recent lab and imaging reports',
        'Current medication list',
        'Brief symptom overview',
      ]),
      docsList_ko: JSON.stringify([
        '여권 사본',
        '진료의뢰서 또는 경과 요약서',
        '최근 혈액 및 영상 검사 결과',
        '복용 중인 약물 목록',
        '주요 증상 설명',
      ]),
      metaTitle_uz: 'Koreyada umumiy davolanish | KMB',
      metaTitle_ru: 'Многопрофильное лечение в Корее | KMB',
      metaTitle_en: 'General Medical Treatment in Korea | KMB',
      metaTitle_ko: '한국 종합병원 일반 진료 | KMB',
      metaDesc_uz: 'Koreya universitet shifoxonalarida kardiologiya, nevrologiya va boshqa davolash yo‘nalishlari.',
      metaDesc_ru: 'Организация лечения по кардиологии, неврологии и другим направлениям в Корее.',
      metaDesc_en: 'Multidisciplinary general medical coordination in South Korea.',
      metaDesc_ko: '한국 대학병원 다과목 진료 예약 및 통역 지원.',
      faqs: JSON.stringify([
        {
          question_uz: 'Bir safarda bir nechta shifokor ko‘rigiga kirish mumkinmi?',
          answer_uz: 'Ha, murojaat asosida kardiolog, nevrolog yoki boshqa mutaxassislar qabuli bitta jadvalga moslashtiriladi.',
          question_ru: 'Можно ли посетить нескольких специалистов за одну поездку?',
          answer_ru: 'Да, мы заранее согласуем расписание консультаций у разных профильных врачей.',
          question_en: 'Can multiple specialists be scheduled in one trip?',
          answer_en: 'Yes, appointments across departments are coordinated into a single itinerary.',
          question_ko: '한 번 방문으로 여러 진료과 상담이 가능한가요?',
          answer_ko: '네, 사전에 필요한 진료과 일정을 한 번에 조율해 드립니다.',
        },
      ]),
    },
    {
      slug: 'travel-escort',
      coverImage: '/images/directions/travel-escort.webp',
      sortOrder: 6,
      isActive: true,
      name_uz: 'Tibbiy safar va hamrohlik',
      name_ru: 'Медтуризм и сопровождение',
      name_en: 'Medical Travel & Escort',
      name_ko: '의료 관광 및 동행 서비스',
      shortDesc_uz:
        'Tibbiy taklifnoma (viza ko‘magi), aeroportdan kutib olish, mehmonxona va tarjimonlik xizmatlari.',
      shortDesc_ru:
        'Визовая поддержка, встреча в аэропорту Инчхон, размещение и сопровождение медицинского переводчика.',
      shortDesc_en:
        'Medical invitation support, Incheon airport transfer, accommodation booking, and interpreter escort.',
      shortDesc_ko:
        '의료 비자 초청 지원, 인천공항 픽업, 숙소 예약 및 전담 의료 통역 동행 서비스.',
      body_uz:
        '<h2>To‘liq safar va hamrohlik xizmati</h2><p>Xorijda davolanish jarayonida til va logistika to‘siqlarini bartaraf etish uchun KMB jamoasi safarning har bir bosqichida yordam beradi.</p><ul><li>Shifoxona rasmiy tibbiy taklifnomasini rasmiylashtirishda ko‘mak</li><li>Incheon aeroportida kutib olish va transfer</li><li>Shifoxonaga yaqin mehmonxona tanlash va band qilish</li><li>O‘zbek, rus, ingliz va koreys tillarida tarjimonlik</li></ul>',
      body_ru:
        '<h2>Полное сопровождение медицинской поездки</h2><p>Чтобы лечение за рубежом проходило спокойно и без языкового барьера, команда KMB берёт на себя организационные вопросы поездки.</p><ul><li>Содействие в оформлении медицинского приглашения от клиники</li><li>Встреча в аэропорту Инчхон и трансфер</li><li>Подбор жилья рядом с клиникой</li><li>Сопровождение переводчика (UZ / RU / EN / KO)</li></ul>',
      body_en:
        '<h2>End-to-End Medical Travel & Escort</h2><p>To remove language and logistical stress, KMB coordinates every travel step alongside your hospital schedule.</p><ul><li>Hospital medical invitation documentation support</li><li>Incheon Airport pickup and clinic transfers</li><li>Hotel or serviced residence booking near the hospital</li><li>Multilingual medical interpretation</li></ul>',
      body_ko:
        '<h2>원스톱 의료 체류 및 동행 서비스</h2><p>언어 장벽과 이동의 불편함 없이 진료에 집중할 수 있도록 입국부터 출국까지 전 일정을 지원합니다.</p><ul><li>병원 공식 의료 초청장 발급 연계 지원</li><li>인천공항 픽업 및 병원 이동 차량 지원</li><li>병원 인근 숙소 예약 안내</li><li>다국어(우즈베크어·러시아어·영어·한국어) 전문 통역</li></ul>',
      docsList_uz: JSON.stringify([
        'Xorijiy pasport nusxasi',
        'Parvoz ma’lumotlari (aviabilet)',
        'Hamrohlik qiluvchi oila a’zolari soni',
        'Shifoxona yo‘llanmasi yoki dastlabki kelishuv',
        'Maxsus ovqatlanish yoki transport talablari',
      ]),
      docsList_ru: JSON.stringify([
        'Копия заграничного паспорта',
        'Данные авиарейса',
        'Количество сопровождающих лиц',
        'Предварительное подтверждение клиники',
        'Особые пожелания по трансферу или размещению',
      ]),
      docsList_en: JSON.stringify([
        'Passport copy',
        'Flight itinerary details',
        'Number of accompanying family members',
        'Preliminary hospital appointment note',
        'Special mobility or dietary preferences',
      ]),
      docsList_ko: JSON.stringify([
        '여권 사본',
        '항공편 일정 정보',
        '동반 보호자 인원 수',
        '사전 병원 예약 확인 내용',
        '숙소 및 이동 관련 요청사항',
      ]),
      metaTitle_uz: 'Koreyaga tibbiy safar, viza va tarjimon | KMB',
      metaTitle_ru: 'Медицинское сопровождение и трансфер в Корее | KMB',
      metaTitle_en: 'Medical Travel Escort & Visa Support in Korea | KMB',
      metaTitle_ko: '한국 의료 관광 동행 및 통역 | KMB',
      metaDesc_uz: 'Incheon aeroportidan kutib olish, mehmonxona va tibbiy tarjimon xizmati.',
      metaDesc_ru: 'Встреча в аэропорту, переводчик и организация проживания для пациентов в Корее.',
      metaDesc_en: 'Airport transfers, accommodation, and medical interpreter services in South Korea.',
      metaDesc_ko: '공항 픽업, 숙소 예약 및 의료 통역 동행 서비스.',
      faqs: JSON.stringify([
        {
          question_uz: 'Oila a’zosi bilan birga borish mumkinmi?',
          answer_uz: 'Albatta, bemor va hamrohlik qiluvchi oila a’zolari uchun umumiy transfer va mehmonxona tashkil qilinadi.',
          question_ru: 'Может ли поехать сопровождающий член семьи?',
          answer_ru: 'Да, мы организуем трансфер и размещение с учётом сопровождающих родственников.',
          question_en: 'Can family members accompany the patient?',
          answer_en: 'Yes, transfers and accommodation can be arranged for both patients and companions.',
          question_ko: '보호자가 함께 동행할 수 있나요?',
          answer_ko: '네, 환자와 보호자를 함께 고려해 차량 및 숙소 일정을 조율해 드립니다.',
        },
      ]),
    },
  ];

  for (const item of directions) {
    await prisma.direction.upsert({
      where: { slug: item.slug },
      update: item,
      create: item,
    });
  }
}

async function seedTariffs() {
  const tariffs = [
    {
      sortOrder: 1,
      isPopular: false,
      isActive: true,
      name_uz: 'Diagnostika / Check-up',
      name_ru: 'Диагностика / Check-up',
      name_en: 'Diagnostics / Check-up',
      name_ko: '정밀 진단 / 건강검진',
      desc_uz: 'Profilaktik tekshiruv va dastlabki shifokor ko‘rigi uchun qisqa muddatli paket.',
      desc_ru: 'Краткосрочный пакет для профилактической диагностики и консультации врача.',
      desc_en: 'Short-stay package for preventive screening and specialist consultation.',
      desc_ko: '단기 체류 기반 예방 건강검진 및 전문의 상담 패키지.',
      included_uz: JSON.stringify([
        'Diagnostika markaziga yozilish',
        'Tibbiy hujjatlarni dastlabki tarjima qilish',
        'Tekshiruv kuni professional tarjimon hamrohligi',
        'Shifokor xulosasini tushuntirib berish',
        'Onlayn konsultatsiya va safar yo‘riqnomasi',
      ]),
      included_ru: JSON.stringify([
        'Запись в диагностический центр',
        'Предварительный перевод медицинских документов',
        'Сопровождение переводчика в день обследования',
        'Разъяснение заключения врача',
        'Онлайн-консультация и инструктаж перед поездкой',
      ]),
      included_en: JSON.stringify([
        'Hospital screening appointment booking',
        'Preliminary translation of medical records',
        'On-site medical interpreter during check-up',
        'Explanation of specialist report',
        'Pre-travel guidance and coordination',
      ]),
      included_ko: JSON.stringify([
        '검진센터 예약 및 일정 조율',
        '기존 의무기록 사전 번역',
        '검진 당일 전문 의료 통역 동행',
        '전문의 결과 소견 전달 지원',
        '출국 전 사전 안내 및 상담',
      ]),
      excluded_uz: JSON.stringify([
        'Aviabilet va mehmonxona xarajatlari',
        'Shifoxonaning qo‘shimcha tibbiy muolajalari',
      ]),
      excluded_ru: JSON.stringify([
        'Авиабилеты и проживание',
        'Дополнительные медицинские процедуры клиники',
      ]),
      excluded_en: JSON.stringify([
        'Airfare and hotel accommodation',
        'Additional hospital medical procedures',
      ]),
      excluded_ko: JSON.stringify([
        '항공권 및 숙박 비용',
        '병원 내 추가 정밀 검사 비용',
      ]),
      duration_uz: '1–3 kun',
      duration_ru: '1–3 дня',
      duration_en: '1–3 days',
      duration_ko: '1~3일',
      priceNote_uz: 'Narx individual hisoblanadi',
      priceNote_ru: 'Цена рассчитывается индивидуально',
      priceNote_en: 'Calculated individually',
      priceNote_ko: '개별 상담 후 안내',
    },
    {
      sortOrder: 2,
      isPopular: true,
      isActive: true,
      name_uz: 'Davolanish + Tarjimon + Transfer',
      name_ru: 'Лечение + Переводчик + Трансфер',
      name_en: 'Treatment + Interpreter + Transfer',
      name_ko: '치료 + 전문 통역 + 공항 픽업',
      desc_uz: 'Diagnostika, asosiy davolanish, kutib olish va doimiy tarjimonlikni o‘z ichiga olgan eng ommabop paket.',
      desc_ru: 'Самый востребованный пакет: диагностика, лечение, встреча в аэропорту и переводчик.',
      desc_en: 'Our most popular full coordination package with airport transfer and dedicated interpretation.',
      desc_ko: '공항 픽업, 진료 예약 및 전담 통역이 포함된 가장 인기 있는 표준 패키지.',
      included_uz: JSON.stringify([
        'Tibbiyot markazidan dastlabki shifokor fikrini olish',
        'Tibbiy viza taklifnomasi hujjatlarida ko‘mak',
        'Incheon aeroportida kutib olish va kuzatish',
        'Barcha tibbiy qabullarda tarjimon hamrohligi',
        'Mehmonxona band qilishda yordam',
        'Davolanishdan keyin 1 oylik onlayn aloqa',
      ]),
      included_ru: JSON.stringify([
        'Предварительное мнение врача из клиники',
        'Содействие в документах для медицинской визы',
        'Встреча и проводы в аэропорту Инчхон',
        'Переводчик на всех приёмах в клинике',
        'Помощь в бронировании проживания',
        'Онлайн-связь в течение 1 месяца после выписки',
      ]),
      included_en: JSON.stringify([
        'Preliminary specialist case review',
        'Medical visa invitation documentation assistance',
        'Incheon Airport pickup and drop-off',
        'Dedicated medical interpreter for all appointments',
        'Accommodation booking assistance',
        '1-month post-discharge online follow-up support',
      ]),
      included_ko: JSON.stringify([
        '병원 전문의 사전 검토 연계',
        '의료 비자 초청 서류 안내 지원',
        '인천공항 픽업 및 샌딩 서비스',
        '모든 병원 진료 시 전문 통역 동행',
        '병원 인근 숙소 예약 지원',
        '퇴원 후 1개월 온라인 사후 연락 지원',
      ]),
      excluded_uz: JSON.stringify([
        'Shifoxonaning bevosita tibbiy to‘lovlari',
        'Aviabilet va shaxsiy xarajatlar',
      ]),
      excluded_ru: JSON.stringify([
        'Медицинские счета клиники',
        'Авиабилеты и личные расходы',
      ]),
      excluded_en: JSON.stringify([
        'Direct hospital medical bills',
        'Airfare and personal expenses',
      ]),
      excluded_ko: JSON.stringify([
        '병원 직접 진료 및 수술비',
        '항공권 및 개인 체류 비용',
      ]),
      duration_uz: '7–14 kun',
      duration_ru: '7–14 дней',
      duration_en: '7–14 days',
      duration_ko: '7~14일',
      priceNote_uz: 'Narx individual hisoblanadi',
      priceNote_ru: 'Цена рассчитывается индивидуально',
      priceNote_en: 'Calculated individually',
      priceNote_ko: '개별 상담 후 안내',
    },
    {
      sortOrder: 3,
      isPopular: false,
      isActive: true,
      name_uz: 'Oilaviy / Tibbiy turizm',
      name_ru: 'Семейный / Медтуризм',
      name_en: 'Family / Medical Tourism',
      name_ko: '가족 동반 / 의료 관광',
      desc_uz: 'Bemor va hamroh oila a’zolari uchun davolanish hamda madaniy safar uyg‘unlashgan dastur.',
      desc_ru: 'Программа для пациента и семьи: медицинский график, проживание и культурный досуг.',
      desc_en: 'Designed for patients traveling with family, combining care coordination and stay logistics.',
      desc_ko: '환자와 가족 동반 방문을 위한 진료·숙박·여행 통합 코디네이션.',
      included_uz: JSON.stringify([
        'Oila a’zolari uchun qo‘shma Check-up rejalashtirish',
        'Keng oilaviy transfer va mehmonxona tanlovi',
        'Tibbiy uchrashuvlar va ko‘riklarda tarjimonlik',
        'Seul va atrofidagi xavfsiz sayohat yo‘riqnomasi',
        'SIM-karta va mahalliy transport bo‘yicha ko‘mak',
      ]),
      included_ru: JSON.stringify([
        'Совместное планирование Check-up для семьи',
        'Семейный трансфер и подбор апартаментов',
        'Медицинский перевод на приёмах',
        'Рекомендации по комфортному отдыху в Сеуле',
        'Помощь со связью и городским транспортом',
      ]),
      included_en: JSON.stringify([
        'Coordinated family Check-up scheduling',
        'Family-sized airport transfer and lodging setup',
        'Medical interpretation for clinic visits',
        'Curated Seoul leisure guidance around appointments',
        'Local SIM and transit orientation',
      ]),
      included_ko: JSON.stringify([
        '가족 동반 건강검진 일정 조율',
        '가족 단위 전용 차량 및 숙소 안내',
        '병원 방문 시 전문 통역 제공',
        '진료 외 시간 서울 문화 탐방 안내',
        '현지 유심 및 교통 이용 지원',
      ]),
      excluded_uz: JSON.stringify([
        'Aviabiletlar va turistik chiptalar',
        'Klinika tibbiy xizmatlari to‘lovi',
      ]),
      excluded_ru: JSON.stringify([
        'Авиабилеты и входные билеты',
        'Оплата медицинских услуг клиники',
      ]),
      excluded_en: JSON.stringify([
        'Flight tickets and attraction fees',
        'Hospital treatment fees',
      ]),
      excluded_ko: JSON.stringify([
        '항공권 및 관광 입장료',
        '병원 진료 비용',
      ]),
      duration_uz: '5–10 kun',
      duration_ru: '5–10 дней',
      duration_en: '5–10 days',
      duration_ko: '5~10일',
      priceNote_uz: 'Narx individual hisoblanadi',
      priceNote_ru: 'Цена рассчитывается индивидуально',
      priceNote_en: 'Calculated individually',
      priceNote_ko: '개별 상담 후 안내',
    },
    {
      sortOrder: 4,
      isPopular: false,
      isActive: true,
      name_uz: 'VIP Konsyerj',
      name_ru: 'VIP Консьерж',
      name_en: 'VIP Concierge',
      name_ko: 'VIP 컨시어지',
      desc_uz: 'Shaxsiy koordinator, premium transport va murakkab holatlarda ustuvor tashkiliy yordam.',
      desc_ru: 'Персональный координатор, премиальный трансфер и приоритетное сопровождение.',
      desc_en: 'Dedicated senior coordinator, private executive transfer, and priority scheduling.',
      desc_ko: '전담 시니어 코디네이터, 프리미엄 전용 차량 및 우선 일정 관리.',
      included_uz: JSON.stringify([
        '24/7 shaxsiy koordinator biriktirilishi',
        'Shaxsiy biznes-klass avtomobil va haydovchi',
        'Bir nechta klinika bilan tezkor konsilium tashkili',
        'Barcha hujjatlarning rasmiy tarjimasi',
        'Mehmonxona va ovqatlanish bo‘yicha individual xizmat',
      ]),
      included_ru: JSON.stringify([
        'Персональный координатор на связи 24/7',
        'Индивидуальный трансфер бизнес-класса',
        'Оперативная организация консилиума в нескольких клиниках',
        'Полный перевод всей медицинской документации',
        'Индивидуальный подбор отеля и питания',
      ]),
      included_en: JSON.stringify([
        '24/7 dedicated senior coordinator',
        'Private executive vehicle and driver transfers',
        'Multi-hospital second-opinion coordination',
        'Complete translation of medical dossiers',
        'Bespoke hospitality and dietary arrangements',
      ]),
      included_ko: JSON.stringify([
        '24시간 전담 시니어 코디네이터 배정',
        '비즈니스 클래스 전용 차량 및 기사 지원',
        '복수 상급종합병원 협진 신속 조율',
        '전체 의무기록 전문 번역 제공',
        '맞춤형 숙소 및 식단 안내 지원',
      ]),
      excluded_uz: JSON.stringify([
        'Shifoxona hisob-fakturalari',
        'Xalqaro aviaparvoz xarajatlari',
      ]),
      excluded_ru: JSON.stringify([
        'Счета медицинского учреждения',
        'Международный авиаперелёт',
      ]),
      excluded_en: JSON.stringify([
        'Hospital clinical invoices',
        'International airfare',
      ]),
      excluded_ko: JSON.stringify([
        '병원 진료·수술 비용',
        '국제선 항공권 비용',
      ]),
      duration_uz: 'Individual jadval',
      duration_ru: 'Индивидуальный график',
      duration_en: 'Custom schedule',
      duration_ko: '맞춤 일정',
      priceNote_uz: 'Narx individual hisoblanadi',
      priceNote_ru: 'Цена рассчитывается индивидуально',
      priceNote_en: 'Calculated individually',
      priceNote_ko: '개별 상담 후 안내',
    },
  ];

  for (const item of tariffs) {
    const existing = await prisma.tariff.findFirst({
      where: { name_uz: item.name_uz },
    });
    if (existing) {
      await prisma.tariff.update({ where: { id: existing.id }, data: item });
    } else {
      await prisma.tariff.create({ data: item });
    }
  }
}

async function seedArticles() {
  const articles = [
    {
      slug: 'koreyada-check-up-qanday-otadi',
      category: 'article',
      coverImage: '/images/library/checkup-guide.webp',
      youtubeUrl: null,
      authorName: 'Dr. Kim Ji-Hoon / KMB Editorial',
      isPublished: true,
      publishedAt: new Date('2026-10-15T09:00:00Z'),
      title_uz: 'Koreyada kompleks Check-up tekshiruvi qanday o‘tadi?',
      title_ru: 'Как проходит комплексный Check-up в Южной Корее?',
      title_en: 'How Does a Comprehensive Health Check-up Work in Korea?',
      title_ko: '한국 종합 건강검진은 어떻게 진행되나요?',
      body_uz:
        '<h2>Check-up bosqichlari</h2><p>Koreyadagi profilaktik tekshiruvlar aniq jadval asosida tashkil etiladi. Bemor ertalab och qoringa markazga keladi va tarjimon hamrohligida barcha kabinetlardan navbatsiz o‘tadi.</p><h3>Tayyorgarlik tavsiyalari</h3><ul><li>Tekshiruvdan 8–10 soat oldin ovqatlanmaslik</li><li>Qulay sport kiyimiga o‘xshash liboslar markaz tomonidan beriladi</li><li>Natijalar tayyor bo‘lgach, shifokor bilan yakuniy suhbat o‘tkaziladi</li></ul>',
      body_ru:
        '<h2>Этапы обследования</h2><p>Профилактический Check-up в Корее проходит по чёткому маршруту: утром пациент приходит натощак и вместе с переводчиком проходит все кабинеты за несколько часов.</p><h3>Рекомендации по подготовке</h3><ul><li>Воздержаться от еды за 8–10 часов до визита</li><li>Центр выдаёт удобную форму на время обследования</li><li>Итоги подробно разбираются с врачом</li></ul>',
      body_en:
        '<h2>Step-by-Step Screening Flow</h2><p>Preventive Check-ups in South Korea follow an organized itinerary where patients complete imaging, blood work, and endoscopy efficiently with interpreter assistance.</p><ul><li>Fast for 8–10 hours prior to arrival</li><li>Comfortable center attire is provided on site</li><li>Results are reviewed clearly with a physician</li></ul>',
      body_ko:
        '<h2>건강검진 진행 절차</h2><p>한국의 건강검진 센터는 동선이 체계적으로 설계되어 있어, 통역사의 안내에 따라 반나절 내외로 주요 검사를 마칠 수 있습니다.</p><ul><li>방문 전 8~10시간 금식 유지</li><li>센터 내 전용 검진복 제공</li><li>검사 완료 후 전문의와 결과 상담 진행</li></ul>',
      metaTitle_uz: 'Koreyada Check-up qanday o‘tadi? | KMB Kutubxona',
      metaTitle_ru: 'Как проходит Check-up в Корее | KMB',
      metaTitle_en: 'How Korean Health Check-ups Work | KMB',
      metaTitle_ko: '한국 종합검진 절차 안내 | KMB',
      metaDesc_uz: 'Koreya klinikalarida Check-up tayyorgarligi va bosqichlari haqida qo‘llanma.',
      metaDesc_ru: 'Подробный гид по прохождению Check-up обследования в Южной Корее.',
      metaDesc_en: 'Step-by-step guide to preparing for a preventive health check-up in South Korea.',
      metaDesc_ko: '한국 건강검진 준비 사항과 당일 진행 과정을 안내합니다.',
    },
    {
      slug: 'onkologiya-shifokor-maslahatiga-tayyorgarlik',
      category: 'advice',
      coverImage: '/images/library/oncology-korea.webp',
      youtubeUrl: null,
      authorName: 'KMB Tibbiy Koordinatsiya Bo‘limi',
      isPublished: true,
      publishedAt: new Date('2026-10-28T09:00:00Z'),
      title_uz: 'Onkologik konsultatsiyaga qanday hujjatlar tayyorlash kerak?',
      title_ru: 'Какие документы подготовить для консультации онколога в Корее?',
      title_en: 'What Medical Records Should You Prepare Before an Oncology Consultation?',
      title_ko: '종양내과 사전 상담 전 준비해야 할 서류 안내',
      body_uz:
        '<h2>Dastlabki ko‘rib chiqish uchun hujjatlar</h2><p>Shifokor bemor holatini to‘g‘ri baholashi uchun oxirgi tasvirlar (DICOM formatda) va gistologiya xulosalari muhim ahamiyatga ega.</p><p>Hujjatlarni oldindan tayyorlash Koreyadagi diagnostika vaqtini va ortiqcha xarajatlarni qisqartirishga yordam beradi.</p>',
      body_ru:
        '<h2>Документы для предварительной оценки</h2><p>Чтобы корейский специалист смог объективно изучить клиническую ситуацию, важно предоставить свежие снимки в формате DICOM и заключение гистологии.</p><p>Заблаговременная подготовка документов помогает сократить время ожидания приёма.</p>',
      body_en:
        '<h2>Preparing Your Case File</h2><p>Providing recent DICOM imaging alongside pathology reports allows Korean specialists to evaluate your case efficiently before you book flights.</p>',
      body_ko:
        '<h2>사전 검토를 위한 필수 자료</h2><p>최신 DICOM 영상 자료와 조직검사 결과지를 사전에 준비하면 한국 전문의의 빠르고 정확한 사전 검토가 가능합니다.</p>',
      metaTitle_uz: 'Onkologiya konsultatsiyasi uchun hujjatlar | KMB',
      metaTitle_ru: 'Документы для консультации онколога | KMB',
      metaTitle_en: 'Preparing Documents for Oncology Review | KMB',
      metaTitle_ko: '종양내과 상담 준비 서류 | KMB',
      metaDesc_uz: 'Koreyaga yuboriladigan tibbiy hujjatlar va DICOM tasvirlar ro‘yxati.',
      metaDesc_ru: 'Список выписок и снимков для предварительного разбора у онколога в Корее.',
      metaDesc_en: 'Checklist of pathology and DICOM imaging documents for Korean hospital review.',
      metaDesc_ko: '한국 병원 사전 상담 시 필요한 의무기록 및 영상 자료 체크리스트.',
    },
    {
      slug: 'seulga-tibbiy-safar-eslatmasi',
      category: 'travel-guide',
      coverImage: '/images/library/seoul-travel-tips.webp',
      youtubeUrl: null,
      authorName: 'KMB Safar Muvofiqlashtiruvchisi',
      isPublished: true,
      publishedAt: new Date('2026-11-05T09:00:00Z'),
      title_uz: 'Koreyaga tibbiy safar oldidan muhim eslatma',
      title_ru: 'Памятка пациенту перед медицинской поездкой в Корею',
      title_en: 'Essential Travel Checklist Before Flying to South Korea for Care',
      title_ko: '한국 의료 방문 전 필수 체크리스트',
      body_uz:
        '<h2>Safarga tayyorgarlik</h2><p>Koreyaga uchishdan oldin pasport amal qilish muddati kamida 6 oy bo‘lishi, bank kartalari xalqaro to‘lovlar uchun ochiq bo‘lishi va mavsumga mos kiyim tanlash zarur.</p><ul><li>T-money transport kartasi va mahalliy SIM-karta aeroportda olinadi</li><li>Shifoxonaga borish uchun 220V rozetka adapteri qulaylik beradi</li></ul>',
      body_ru:
        '<h2>Подготовка к поездке</h2><p>Перед вылетом проверьте срок действия загранпаспорта (не менее 6 месяцев), подключите международные платежи на карте и уточните прогноз погоды в Сеуле.</p><ul><li>Транспортную карту T-money и SIM-карту удобно получить в аэропорту</li><li>Стандарт розеток в Корее — 220V (европейский тип C/F)</li></ul>',
      body_en:
        '<h2>Before You Depart</h2><p>Verify at least 6 months of passport validity, enable international card transactions, and pack season-appropriate attire for Seoul and Gyeonggi-do.</p><ul><li>T-money transit cards and local eSIM/SIMs are available at Incheon Airport</li><li>Korea uses 220V Type C/F outlets</li></ul>',
      body_ko:
        '<h2>출국 전 확인 사항</h2><p>여권 유효기간(6개월 이상)과 해외 결제 가능 카드를 확인하고, 계절에 맞는 복장을 준비하는 것이 좋습니다.</p><ul><li>인천공항에서 T-money 교통카드 및 유심 수령 가능</li><li>한국 전압은 220V(C/F 타입)입니다</li></ul>',
      metaTitle_uz: 'Koreyaga tibbiy safar eslatmasi | KMB',
      metaTitle_ru: 'Памятка перед поездкой в Корею | KMB',
      metaTitle_en: 'Korea Medical Travel Checklist | KMB',
      metaTitle_ko: '한국 의료 여행 체크리스트 | KMB',
      metaDesc_uz: 'Aviachipta, SIM-karta, transport va Koreyada yashash bo‘yicha foydali maslahatlar.',
      metaDesc_ru: 'Полезные советы по перелёту, связи и проживанию в Корее для пациентов.',
      metaDesc_en: 'Practical arrival, SIM card, and accommodation tips for medical travelers in Korea.',
      metaDesc_ko: '공항 입국, 유심, 숙소 등 한국 방문 환자를 위한 실용 가이드.',
    },
    {
      slug: 'kmb-koordinatsiya-jarayoni-video',
      category: 'video',
      coverImage: '/images/library/medical-video-thumb.webp',
      youtubeUrl: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
      authorName: 'KMB Video Studio',
      isPublished: true,
      publishedAt: new Date('2026-11-12T09:00:00Z'),
      title_uz: 'KMB bilan Koreyada tibbiy ko‘rikni tashkil etish jarayoni (Video)',
      title_ru: 'Как KMB организует медицинскую поездку в Корею (Видео)',
      title_en: 'How KMB Coordinates Your Medical Journey in Korea (Video)',
      title_ko: 'KMB 한국 의료 코디네이션 진행 과정 (영상)',
      body_uz:
        '<h2>Video sharh</h2><p>Ushbu videoda dastlabki murojaatdan tortib Koreya shifoxonasidagi qabul, tarjimonlik va safardan keyingi aloqagacha bo‘lgan barcha 5 bosqich qisqacha tushuntirilgan.</p>',
      body_ru:
        '<h2>Видеообзор</h2><p>В ролике кратко показаны все 5 шагов сопровождения пациента: от первичной заявки до встречи в аэропорту, приёма в клинике и поддержки после возвращения домой.</p>',
      body_en:
        '<h2>Video Overview</h2><p>Watch a concise walkthrough of our 5-step patient coordination model from initial inquiry to post-visit follow-up.</p>',
      body_ko:
        '<h2>영상 소개</h2><p>사전 상담 접수부터 공항 픽업, 병원 진료 통역, 귀국 후 사후 관리까지 KMB의 5단계 코디네이션 과정을 확인하실 수 있습니다.</p>',
      metaTitle_uz: 'KMB koordinatsiya jarayoni videosi | KMB',
      metaTitle_ru: 'Видео о процессе координации KMB',
      metaTitle_en: 'KMB Medical Coordination Video Guide',
      metaTitle_ko: 'KMB 코디네이션 안내 영상',
      metaDesc_uz: 'Bemorlarni Koreyada kutib olish va tibbiy yordamni muvofiqlashtirish haqida video.',
      metaDesc_ru: 'Видеообзор всех этапов организации лечения в Южной Корее через KMB.',
      metaDesc_en: 'Overview video explaining KMB patient coordination in South Korea.',
      metaDesc_ko: 'KMB의 한국 의료 통역 및 병원 연계 과정을 소개하는 영상입니다.',
    },
  ];

  for (const item of articles) {
    await prisma.article.upsert({
      where: { slug: item.slug },
      update: item,
      create: item,
    });
  }
}

async function seedReviews() {
  const reviews = [
    {
      patientName: 'Dilshod R.',
      isAnonymous: false,
      country: "O'zbekiston",
      rating: 5,
      directionSlug: 'check-up',
      resultImages: JSON.stringify(['/images/reviews/review-result-1.webp']),
      videoUrl: null,
      reviewDate: new Date('2026-10-10T10:00:00Z'),
      isPublished: true,
      sortOrder: 1,
      reviewText_uz:
        "Toshkentdan Seulga ota-onam uchun kompleks Check-up tashkil qildik. Incheon aeroportida kutib olishdan tortib shifoxonadagi har bir tahlilgacha KMB tarjimoni yonimizda bo'ldi. Natijalar bir kunda tushunarli qilib tushuntirildi.",
      reviewText_ru:
        'Организовали комплексное обследование Check-up для родителей. От встречи в аэропорту Инчхон до каждого кабинета в клинике нас сопровождал переводчик KMB. Всё прошло спокойно и без очередей.',
      reviewText_en:
        'We arranged a full health check-up for my parents in Seoul. From airport pickup to every clinic appointment, the KMB interpreter guided us clearly and calmly.',
      reviewText_ko:
        '부모님 종합검진을 위해 이용했는데 공항 픽업부터 병원 내 모든 검사까지 통역사가 친절히 동행해 주어 매우 만족스러웠습니다.',
    },
    {
      patientName: 'Malika S.',
      isAnonymous: true,
      country: "O'zbekiston",
      rating: 5,
      directionSlug: 'oncology',
      resultImages: JSON.stringify([]),
      videoUrl: null,
      reviewDate: new Date('2026-10-19T10:00:00Z'),
      isPublished: true,
      sortOrder: 2,
      reviewText_uz:
        "Koreyaga uchishdan avval barcha MRT va biopsiya hujjatlarimiz tarjima qilinib, shifokorlardan dastlabki xulosa olindi. Bu bizga aniq reja va xotirjamlik berdi. Maxfiyligimiz to'liq saqlandi.",
      reviewText_ru:
        'Ещё до вылета наши снимки МРТ и гистологию перевели и передали специалистам для предварительного разбора. Конфиденциальность была полностью соблюдена, всё организовано чётко.',
      reviewText_en:
        'Before flying to Korea, our MRI scans and pathology reports were translated for a preliminary doctor review. Our privacy was strictly respected throughout.',
      reviewText_ko:
        '출국 전 미리 의무기록과 영상 자료를 번역해 전문의 사전 검토를 받을 수 있어 큰 도움이 되었고 개인정보 보호도 철저했습니다.',
    },
    {
      patientName: 'Артём К.',
      isAnonymous: false,
      country: 'Rossiya',
      rating: 5,
      directionSlug: 'orthopedics',
      resultImages: JSON.stringify(['/images/reviews/review-result-2.webp']),
      videoUrl: null,
      reviewDate: new Date('2026-10-27T10:00:00Z'),
      isPublished: true,
      sortOrder: 3,
      reviewText_uz:
        "Tizza bo'g'imi muammosi bilan Seuldagi ortopediya markaziga bordim. KMB jamoasi konsultatsiya, reabilitatsiya mashg'ulotlari va mehmonxona masalasini aniq jadvalga solib berdi.",
      reviewText_ru:
        'Обращался в ортопедический центр в Сеуле по поводу коленного сустава. Команда KMB заранее согласовала приём, реабилитацию и удобный трансфер без лишних задержек.',
      reviewText_en:
        'Visited an orthopedic center in Seoul for knee care. KMB coordinated consultations, physical therapy scheduling, and accessible hotel lodging seamlessly.',
      reviewText_ko:
        '무릎 관절 치료를 위해 서울 정형외과를 방문했는데 진료와 재활 일정, 숙소까지 매끄럽게 조율해 주었습니다.',
    },
    {
      patientName: 'Amina T.',
      isAnonymous: false,
      country: "Qozog'iston",
      rating: 4,
      directionSlug: 'general-treatment',
      resultImages: JSON.stringify([]),
      videoUrl: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
      reviewDate: new Date('2026-11-04T10:00:00Z'),
      isPublished: true,
      sortOrder: 4,
      reviewText_uz:
        "Kardiologiya va endokrinologiya bo'yicha ikki xil mutaxassis ko'rigini bitta safarda o'tkazishga yordam berishdi. Tarjima sifati juda yaxshi, shifokor tavsiyalarini yozma ravishda ham oldik.",
      reviewText_ru:
        'Помогли совместить консультации кардиолога и эндокринолога за одну поездку. Отличный перевод и понятные письменные рекомендации после приёма.',
      reviewText_en:
        'KMB combined cardiology and endocrinology appointments into one short trip. Translation was accurate and we received written follow-up notes.',
      reviewText_ko:
        '심장내과와 내분비내과 진료를 한 번의 방문으로 연계해 주었고 진료 후 안내 요약도 꼼꼼히 챙겨 주었습니다.',
    },
    {
      patientName: 'Azizbek N.',
      isAnonymous: false,
      country: "Qirg'iziston",
      rating: 5,
      directionSlug: 'travel-escort',
      resultImages: JSON.stringify([]),
      videoUrl: null,
      reviewDate: new Date('2026-11-11T10:00:00Z'),
      isPublished: true,
      sortOrder: 5,
      reviewText_uz:
        "Birinchi marta Koreyaga borganimiz uchun til va yo'ldan xavotir bor edi. KMB vakili aeroportda kutib olib, SIM-karta va shifoxona yo'lini ko'rsatib, har kuni holimizdan xabar olib turdi.",
      reviewText_ru:
        'Впервые летели в Корею и переживали из-за языка. Представитель KMB встретил в аэропорту, помог с SIM-картой, трансфером и сопровождал на приёмах.',
      reviewText_en:
        'It was our first time in Korea and we worried about the language barrier. KMB met us at the airport, helped with SIM setup, and supported us daily.',
      reviewText_ko:
        '첫 한국 방문이라 언어 걱정이 컸는데 공항 마중부터 유심, 병원 이동까지 세심하게 도와주어 안심이 되었습니다.',
    },
  ];

  for (const item of reviews) {
    const existing = await prisma.review.findFirst({
      where: { patientName: item.patientName, directionSlug: item.directionSlug },
    });
    if (existing) {
      await prisma.review.update({ where: { id: existing.id }, data: item });
    } else {
      await prisma.review.create({ data: item });
    }
  }
}

async function seedClinics() {
  const clinics = [
    {
      name: 'Samsung Medical Center',
      logo: '/images/clinics/samsung-medical.svg',
      websiteUrl: 'https://www.samsunghospital.com',
      directionSlugs: JSON.stringify(['check-up', 'oncology', 'general-treatment']),
      sortOrder: 1,
      isActive: true,
      city_uz: 'Seul',
      city_ru: 'Сеул',
      city_en: 'Seoul',
      city_ko: '서울',
      desc_uz: 'Onkologiya, yurak-qon tomir kasalliklari va kompleks Check-up markaziga ega yirik ko‘p tarmoqli shifoxona.',
      desc_ru: 'Крупный многопрофильный центр, известный своими программами онкологии, кардиологии и Check-up.',
      desc_en: 'Major tertiary hospital renowned for comprehensive cancer care, cardiology, and preventive screening.',
      desc_ko: '암병원, 심장뇌혈관병원 및 건강의학센터를 갖춘 대한민국 대표 상급종합병원.',
    },
    {
      name: 'Asan Medical Center',
      logo: '/images/clinics/asan-medical.svg',
      websiteUrl: 'https://eng.amc.seoul.kr',
      directionSlugs: JSON.stringify(['oncology', 'orthopedics', 'general-treatment']),
      sortOrder: 2,
      isActive: true,
      city_uz: 'Seul',
      city_ru: 'Сеул',
      city_en: 'Seoul',
      city_ko: '서울',
      desc_uz: 'Murakkab jarrohlik, ortopediya va ko‘p tarmoqli konsiliumlari bilan mashhur yetakchi tibbiyot markazi.',
      desc_ru: 'Ведущий медицинский центр Кореи по сложной хирургии, ортопедии и многопрофильному лечению.',
      desc_en: 'Leading Korean medical center specializing in complex surgery, orthopedics, and multidisciplinary care.',
      desc_ko: '고난도 수술, 정형외과 및 다학제 협진으로 손꼽히는 서울 소재 종합병원.',
    },
    {
      name: 'Severance Hospital (Yonsei)',
      logo: '/images/clinics/severance-hospital.svg',
      websiteUrl: 'https://sev.severance.healthcare',
      directionSlugs: JSON.stringify(['check-up', 'orthopedics', 'plastic-surgery', 'travel-escort']),
      sortOrder: 3,
      isActive: true,
      city_uz: 'Seul',
      city_ru: 'Сеул',
      city_en: 'Seoul',
      city_ko: '서울',
      desc_uz: 'Xalqaro bemorlar markazi, robotlashtirilgan jarrohlik va reabilitatsiya bo‘yicha xalqaro akkreditatsiyaga ega shifoxona.',
      desc_ru: 'Госпиталь с международной аккредитацией, центром робот-хирургии и отделом для иностранных пациентов.',
      desc_en: 'Internationally accredited university hospital featuring dedicated global patient care and rehabilitation.',
      desc_ko: '국제진료센터와 로봇수술·재활 시스템을 갖춘 연세대학교 세브란스병원.',
    },
    {
      name: 'Seoul National University Hospital',
      logo: '/images/clinics/snuh.svg',
      websiteUrl: 'https://www.snuh.org',
      directionSlugs: JSON.stringify(['oncology', 'general-treatment', 'check-up', 'travel-escort']),
      sortOrder: 4,
      isActive: true,
      city_uz: 'Seul',
      city_ru: 'Сеул',
      city_en: 'Seoul',
      city_ko: '서울',
      desc_uz: 'Ilmiy-tadqiqot va yuqori aniqlikdagi diagnostika standartlariga asoslangan Koreyaning milliy universitet shifoxonasi.',
      desc_ru: 'Национальный университетский госпиталь с сильной научной базой и точной диагностикой.',
      desc_en: 'Flagship national university hospital recognized for academic medicine and advanced diagnostics.',
      desc_ko: '임상 연구와 정밀 진단 역량을 갖춘 대한민국 대표 국립대학병원.',
    },
  ];

  for (const item of clinics) {
    const existing = await prisma.clinic.findFirst({
      where: { name: item.name },
    });
    if (existing) {
      await prisma.clinic.update({ where: { id: existing.id }, data: item });
    } else {
      await prisma.clinic.create({ data: item });
    }
  }
}

async function seedTeamMembers() {
  const members = [
    {
      photo: '/images/team/team-1.webp',
      sortOrder: 1,
      isActive: true,
      name_uz: 'Jasur Karimov',
      name_ru: 'Жасур Каримов',
      name_en: 'Jasur Karimov',
      name_ko: '카리모프 자수르',
      position_uz: 'Bosh tibbiy koordinator',
      position_ru: 'Главный медицинский координатор',
      position_en: 'Lead Medical Coordinator',
      position_ko: '수석 의료 코디네이터',
      bio_uz: 'Koreya universitet shifoxonalari bilan bemor yo‘naltirish va tibbiy hujjatlarni muvofiqlashtirish bo‘yicha 7 yillik tajriba.',
      bio_ru: '7 лет опыта координации пациентов и взаимодействия с университетскими клиниками Кореи.',
      bio_en: '7 years of experience coordinating patient cases with leading Korean university hospitals.',
      bio_ko: '한국 대학병원과의 환자 연계 및 의무기록 코디네이션 경력 7년.',
    },
    {
      photo: '/images/team/team-2.webp',
      sortOrder: 2,
      isActive: true,
      name_uz: 'Park Soo-Jin',
      name_ru: 'Пак Су Чжин',
      name_en: 'Soo-Jin Park',
      name_ko: '박수진',
      position_uz: 'Klinikalar bilan hamkorlik menejeri',
      position_ru: 'Менеджер по работе с клиниками',
      position_en: 'Hospital Relations Manager',
      position_ko: '협력병원 대외협력 매니저',
      bio_uz: 'Seul va Kyonggi-do shifoxonalari bilan tezkor qabul jadvali va B2B hamkorlikni boshqaradi.',
      bio_ru: 'Отвечает за оперативное согласование записей в клиниках Сеула и Кёнгидо и B2B-партнёрство.',
      bio_en: 'Manages priority hospital scheduling across Seoul and Gyeonggi-do and B2B clinic partnerships.',
      bio_ko: '서울·경기 주요 병원 예약 조율 및 B2B 파트너십 관리 담당.',
    },
    {
      photo: '/images/team/team-3.webp',
      sortOrder: 3,
      isActive: true,
      name_uz: 'Sevara Tursunova',
      name_ru: 'Севара Турсунова',
      name_en: 'Sevara Tursunova',
      name_ko: '투르수노바 세바라',
      position_uz: 'Katta tibbiy tarjimon (UZ / RU / KO)',
      position_ru: 'Старший медицинский переводчик (UZ / RU / KO)',
      position_en: 'Senior Medical Interpreter (UZ / RU / KO)',
      position_ko: '수석 의료 통역사 (우즈벡·러·한)',
      bio_uz: 'Diagnostika, shifokor qabuli va davolash rejasini bemorlarga aniq va samimiy yetkazib beruvchi mutaxassis.',
      bio_ru: 'Сопровождает пациентов на обследованиях и консультациях, обеспечивая точный медицинский перевод.',
      bio_en: 'Supports patients during clinical consultations and diagnostics with accurate multilingual interpretation.',
      bio_ko: '진료 및 검사 전 과정에서 정확한 다국어 의료 통역과 환자 안내를 담당합니다.',
    },
  ];

  for (const item of members) {
    const existing = await prisma.teamMember.findFirst({
      where: { name_uz: item.name_uz },
    });
    if (existing) {
      await prisma.teamMember.update({ where: { id: existing.id }, data: item });
    } else {
      await prisma.teamMember.create({ data: item });
    }
  }
}

async function seedSiteSettings() {
  const settings: Record<string, string> = {
    office_phone: '+82-31-884-5101',
    mobile_phone: '+82-10-6780-5101',
    address_uz: "Koreya Respublikasi, Kyonggi-do viloyati, Yeoju shahri, Yeoheung-ro ko'chasi, 89-uy, 1-qavat",
    address_ru: 'Республика Корея, провинция Кёнгидо, г. Ёджу, ул. Ёхын-ро 89, 1 этаж',
    address_en: '1F, 89 Yeoheung-ro, Yeoju-si, Gyeonggi-do, Republic of Korea',
    address_ko: '경기도 여주시 여흥로 89, 1층',
    work_hours_uz: 'Dushanba–Juma, 09:00–18:00 (KST) / 04:00–13:00 (UZT)',
    work_hours_ru: 'Пн–Пт, 09:00–18:00 (KST) / 04:00–13:00 (UZT)',
    work_hours_en: 'Mon–Fri, 09:00–18:00 (KST) / 04:00–13:00 (UZT)',
    work_hours_ko: '월–금, 09:00–18:00 (KST) / 04:00–13:00 (UZT)',
    telegram_url: 'https://t.me/koreamedicalbridge',
    whatsapp_url: 'https://wa.me/821067805101',
    kakao_url: 'https://open.kakao.com/o/koreamedicalbridge',
    google_maps_embed:
      'https://maps.google.com/maps?q=%EA%B2%BD%EA%B8%B0%EB%8F%84%20%EC%97%AC%EC%A3%BC%EC%8B%9C%20%EC%97%AC%ED%9D%A5%EB%A1%9C%2089&t=&z=15&ie=UTF8&iwloc=&output=embed',
    google_maps_link:
      'https://maps.google.com/?q=%EA%B2%BD%EA%B8%B0%EB%8F%84+%EC%97%AC%EC%A3%BC%EC%8B%9C+%EC%97%AC%ED%9D%A5%EB%A1%9C+89',
    kakao_maps_link:
      'https://map.kakao.com/?q=%EA%B2%BD%EA%B8%B0%EB%8F%84+%EC%97%AC%EC%A3%BC%EC%8B%9C+%EC%97%AC%ED%9D%A5%EB%A1%9C+89',
    registration_number: 'A-2025-0001089',
    certificate_expiry: '2028-12-31',
    business_number: '126-86-05101',
    certificates: JSON.stringify([
      {
        url: '/images/certificates/mohw-certificate-1.webp',
        title_uz: 'Koreya SSV xorijiy bemorlarni jalb qilish guvohnomasi',
        title_ru: 'Свидетельство Минздрава Кореи (Medical Korea)',
        title_en: 'MOHW Foreign Patient Facilitator Registration',
        title_ko: '보건복지부 외국인환자 유치업자 등록증',
      },
      {
        url: '/images/certificates/business-license-2.webp',
        title_uz: 'Kompaniya davlat ro‘yxatidan o‘tganlik guvohnomasi',
        title_ru: 'Свидетельство о регистрации бизнеса в Корее',
        title_en: 'Republic of Korea Business Registration Certificate',
        title_ko: '사업자등록증',
      },
    ]),
    logo: '/images/logo-dark.svg',
    mission_text_uz:
      "<p><strong>K-Travel Agency | Korea Medical Bridge (KMB)</strong> — Koreya Respublikasi Sog‘liqni saqlash va farovonlik vazirligi (보건복지부) tomonidan xorijiy bemorlarni jalb qilish faoliyati bo‘yicha rasmiy ro‘yxatdan o‘tgan tibbiy turizm agentligi.</p><p>Bizning asosiy vazifamiz — O‘zbekiston, MDH va xalqaro bemorlarni Janubiy Koreyaning yetakchi shifoxonalari bilan shaffof, tezkor va til to‘sig‘isiz bog‘lashdir. KMB bevosita davolovchi klinika emas, balki har bir bemorga shaxsiy tarjimonlik, logistika va shifoxona bilan muvofiqlashtirish xizmatini ko‘rsatuvchi ishonchli ko‘prikdir.</p>",
    mission_text_ru:
      '<p><strong>K-Travel Agency | Korea Medical Bridge (KMB)</strong> — официально зарегистрированное в Министерстве здравоохранения и социального обеспечения Республики Корея (보건복지부) агентство медицинского туризма.</p><p>Наша миссия — обеспечить пациентам из Узбекистана, стран СНГ и других регионов прозрачный и организованный доступ к ведущим клиникам Южной Кореи с профессиональной поддержкой переводчиков и координаторов.</p>',
    mission_text_en:
      '<p><strong>K-Travel Agency | Korea Medical Bridge (KMB)</strong> is an officially registered medical tourism facilitator licensed under the Ministry of Health and Welfare of the Republic of Korea (MOHW).</p><p>Our mission is to connect international patients with leading Korean medical centers transparently and seamlessly, providing pre-travel record coordination, dedicated medical interpretation, and arrival logistics.</p>',
    mission_text_ko:
      '<p><strong>K-Travel Agency | Korea Medical Bridge (KMB)</strong>는 대한민국 보건복지부에 정식 등록된 외국인환자 유치 전문 에이전시입니다.</p><p>우즈베키스탄 및 CIS 지역을 포함한 해외 환자들이 언어 장벽 없이 한국 우수 의료기관에서 안전하고 체계적으로 진료받을 수 있도록 투명한 코디네이션 서비스를 제공합니다.</p>',
    stats: JSON.stringify([
      {
        value: '15+',
        label_uz: 'Hamkor shifoxonalar',
        label_ru: 'Клиник-партнёров',
        label_en: 'Partner Hospitals',
        label_ko: '협력 의료기관',
      },
      {
        value: '1,200+',
        label_uz: 'Hamrohlik qilingan bemorlar',
        label_ru: 'Сопровождённых пациентов',
        label_en: 'Patients Assisted',
        label_ko: '누적 지원 환자',
      },
      {
        value: '7+',
        label_uz: 'Yillik tajriba',
        label_ru: 'Лет опыта',
        label_en: 'Years of Experience',
        label_ko: '년 코디네이션 경력',
      },
      {
        value: '6+',
        label_uz: 'Davlatdan bemorlar',
        label_ru: 'Стран обращения',
        label_en: 'Countries Served',
        label_ko: '주요 대상 국가',
      },
    ]),
    team_visible: 'true',
  };

  for (const [key, value] of Object.entries(settings)) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
}

async function seedAdminUser() {
  const email = process.env.ADMIN_DEFAULT_EMAIL || 'admin@kmb-korea.com';
  const password = process.env.ADMIN_DEFAULT_PASSWORD || 'AdminKmb2026!';
  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.adminUser.upsert({
    where: { email },
    update: {
      name: 'KMB Administrator',
      passwordHash,
    },
    create: {
      email,
      name: 'KMB Administrator',
      passwordHash,
    },
  });
}

async function main() {
  await seedDirections();
  await seedTariffs();
  await seedArticles();
  await seedReviews();
  await seedClinics();
  await seedTeamMembers();
  await seedSiteSettings();
  await seedAdminUser();
  console.log('Database seeded successfully (idempotent).');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
