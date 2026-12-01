// import { useEffect, useState } from 'react';
// import { ChevronRight, ChevronLeft, Sparkles, ArrowDown } from 'lucide-react';

// const SLIDES = [
//   {
//     id: 1,
//     tag: 'MSM Store • Built for Builders',
//     headline: 'الكود بيكتب قصتك.. واللبس يكمل حضورك',
//     subheadline:
//       'تصاميم مستوحاة من عقلية المطورين؛ للناس اللي بتبني، بتجرّب، وبتفخر بشغلها من غير ضجيج.',
//     ctaText: 'استكشف التصاميم',
//     image:
//       'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
//     imageCaption: 'إحساس مريح وأناقة هادئة تناسب يومك بين الكود والقهوة',
//   },
//   {
//     id: 2,
//     tag: 'Print on Demand • حسب الطلب',
//     headline: 'مش مجرد تيشيرت.. دي هوية تقنية ليك',
//     subheadline:
//       'كل قطعة بتتجهز بطابع نظيف ومرتب يعكس ذوقك واهتمامك بالتفاصيل الدقيقة في كل سطر.',
//     ctaText: 'اختار مقاسك الآن',
//     image:
//       'https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=900&q=80',
//     imageCaption: 'قصّة عملية ولمسة عصرية تليق بمطور يقدّر البساطة المتقنة',
//   },
//   {
//     id: 3,
//     tag: 'MSM Technology Identity',
//     headline: 'حضور واثق من أول سطر لحد الـ Production',
//     subheadline:
//       'صُمم للمبرمجين وصنّاع الأثر اللي بيشوفوا إن الهوية البصرية امتداد طبيعي لشغفهم.',
//     ctaText: 'شاهد المتجر',
//     image:
//       'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=900&q=80',
//     imageCaption: 'ألوان متوازنة وتفاصيل هادئة تمنحك إحساس بالتميّز',
//   },
// ];

// export default function HeroSlider({ onExploreClick }) {
//   const [activeIndex, setActiveIndex] = useState(0);
//   const [isPaused, setIsPaused] = useState(false);

//   const totalSlides = SLIDES.length;

//   const handleNext = () => {
//     setActiveIndex((prev) => (prev + 1) % totalSlides);
//   };

//   const handlePrev = () => {
//     setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
//   };

//   useEffect(() => {
//     if (isPaused) return;
//     const interval = setInterval(() => {
//       setActiveIndex((prev) => (prev + 1) % totalSlides);
//     }, 5500);
//     return () => clearInterval(interval);
//   }, [isPaused, totalSlides]);

//   const currentSlide = SLIDES[activeIndex];

//   return (
//     <section
//       onMouseEnter={() => setIsPaused(true)}
//       onMouseLeave={() => setIsPaused(false)}
//       className="relative mb-10 overflow-hidden rounded-3xl border border-border-subtle bg-surface shadow-card"
//       aria-label="العرض الرئيسي للمتجر"
//     >
//       <div className="grid grid-cols-1 items-center lg:grid-cols-12">
//         {/* النصف الأول: النص التسويقي الكبير */}
//         <div className="order-2 flex flex-col justify-between p-6 sm:p-10 lg:order-1 lg:col-span-7">
//           <div>
//             <div className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3.5 py-1.5 text-xs font-extrabold text-primary">
//               <Sparkles className="h-3.5 w-3.5" />
//               <span>{currentSlide.tag}</span>
//             </div>

//             <h1 className="mt-4 text-3xl font-extrabold leading-tight text-ink sm:text-4xl lg:text-[42px]">
//               {currentSlide.headline}
//             </h1>

//             <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
//               {currentSlide.subheadline} 
//             </p>

//           </div>

//           <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-5">
//             <button
//               type="button"
//               onClick={onExploreClick}
//               className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white shadow-primary transition duration-200 hover:bg-primary-hover active:scale-[0.99]"
//             >
//               <span>{currentSlide.ctaText}</span>
//               <ArrowDown className="h-4 w-4" />
//             </button>

//             {/* أزرار التنقل والنقاط */}
//             <div className="flex items-center gap-3">
//               <div className="flex items-center gap-1.5">
//                 {SLIDES.map((slide, index) => {
//                   const isActive = index === activeIndex;
//                   return (
//                     <button
//                       key={slide.id}
//                       type="button"
//                       onClick={() => setActiveIndex(index)}
//                       aria-label={`الانتقال إلى الشريحة ${index + 1}`}
//                       className={`h-2.5 rounded-full transition-all duration-300 ${
//                         isActive
//                           ? 'w-7 bg-primary'
//                           : 'w-2.5 bg-border-subtle hover:bg-primary/40'
//                       }`}
//                     />
//                   );
//                 })}
//               </div>

//               <div className="flex items-center gap-1.5">
//                 <button
//                   type="button"
//                   onClick={handlePrev}
//                   aria-label="الشريحة السابقة"
//                   className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-surface-muted text-ink transition hover:border-primary/40 hover:bg-primary-soft hover:text-primary"
//                 >
//                   <ChevronRight className="h-4 w-4" />
//                 </button>
//                 <button
//                   type="button"
//                   onClick={handleNext}
//                   aria-label="الشريحة التالية"
//                   className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-surface-muted text-ink transition hover:border-primary/40 hover:bg-primary-soft hover:text-primary"
//                 >
//                   <ChevronLeft className="h-4 w-4" />
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* النصف الثاني: صورة شخص يرتدي التيشيرت */}
//         <div className="order-1 relative h-72 w-full overflow-hidden bg-surface-muted sm:h-96 lg:order-2 lg:col-span-5 lg:h-[440px]">
//           <img
//             key={currentSlide.id}
//             src={currentSlide.image}
//             alt={currentSlide.headline}
//             className="h-full w-full object-cover transition-all duration-500 ease-out"
//           />

//           <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/75 via-ink/30 to-transparent p-4 text-white">
//             <p className="text-xs font-semibold leading-relaxed">
//               {currentSlide.imageCaption}
//             </p>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }


import { useEffect, useState } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  Sparkles,
  ArrowDown,
} from 'lucide-react';

const SLIDES = [
  {
    id: 1,
    tag: 'BUILT FOR DEVELOPERS',
    headline: 'الكود جزء من هويتك.. خلي لبسك يعكسها.',
    subheadline:
      'تيشيرتات مستوحاة من عالم البرمجة، من الـ frameworks البتحبها لحد العبارات البتعبر عن يومك كمطور.',
    ctaText: 'اكتشف التصاميم',
    image: '/hero-1.png',
    imageAlt: 'Developer wearing a programming themed t-shirt',
  },
  {
    id: 2,
    tag: 'YOUR TECH. YOUR STYLE.',
    headline: 'React؟ JavaScript؟ ولا الـ Stack الخاص بيك؟',
    subheadline:
      'ارتدِ التقنية البتستخدمها كل يوم. تصاميم تقنية بسيطة، عصرية، ومصنوعة لعالم المطورين.',
    ctaText: 'اكتشف التصاميم',
    image: '/hero-2.png',
    imageAlt: 'Developers wearing tech inspired t-shirts',
  },
  {
    id: 3,
    tag: 'MADE FOR THE DEV LIFE',
    headline: 'من أول سطر كود.. لحد آخر Bug.',
    subheadline:
      'لأن البرمجة ما مجرد شغل، دي تفاصيل وثقافة وشغف بنعيشه كل يوم.',
    ctaText: 'اختار تيشيرتك',
    image: '/hero-3.png',
    imageAlt: 'Developer in a programming themed shirt',
  },
  {
    id: 4,
    tag: 'WEAR YOUR CODE.',
    headline: 'مش مجرد تيشيرت. دي حاجة بتشبهك.',
    subheadline:
      'عبارات برمجية، رموز تقنية، وتصاميم بتخليك تلبس الحاجة البتعبر عن عالمك.',
    ctaText: 'شاهد المجموعة',
    image: '/hero-4.png',
    imageAlt: 'Programming themed apparel collection',
  },
];

export default function HeroSlider({ onExploreClick }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const totalSlides = SLIDES.length;
  const currentSlide = SLIDES[activeIndex];

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(handleNext, 6000);

    return () => clearInterval(interval);
  }, [isPaused]);

  return (
    <section
      dir="rtl"
      aria-label="MSM STORE - العرض الرئيسي"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative mb-10 overflow-hidden rounded-[28px] border border-border-subtle bg-surface shadow-card"
    >
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-24 h-72 w-72 rounded-full bg-primary/5 blur-3xl" />

      <div className="relative grid grid-cols-1 items-center lg:grid-cols-2">

        {/* Image */}
        <div className="relative order-1 h-[300px] overflow-hidden sm:h-[420px] lg:h-[500px]">
          <img
            key={currentSlide.id}
            src={currentSlide.image}
            alt={currentSlide.imageAlt}
            className="h-full w-full object-cover object-center transition-opacity duration-500"
          />

          {/* Image overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent lg:bg-gradient-to-l lg:from-black/10 lg:via-transparent lg:to-transparent" />

          {/* Image label */}
          {/* <div className="absolute bottom-5 right-5 flex items-center gap-2 rounded-full border border-white/20 bg-black/35 px-3.5 py-2 text-white backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-purple-300" />
            <span className="text-xs font-semibold tracking-wide">
              MSM STORE
            </span>
          </div> */}
        </div>

        {/* Content */}
        <div className="relative order-2 flex min-h-[350px] flex-col justify-between p-6 sm:p-10 lg:min-h-[500px] lg:p-12">

          {/* Text content */}
          <div>
            {/* <div className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3.5 py-2 text-xs font-extrabold tracking-wide text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{currentSlide.tag}</span>
            </div> */}

            <h1
              key={`heading-${currentSlide.id}`}
              className="mt-6 text-3xl font-black leading-[1.4] tracking-tight text-ink sm:text-4xl lg:text-[42px] lg:leading-[1.35]"
            >
              {currentSlide.headline}
            </h1>

            <p
              key={`description-${currentSlide.id}`}
              className="mt-5 max-w-xl text-sm leading-8 text-ink-muted sm:text-base"
            >
              {currentSlide.subheadline}
            </p>
          </div>

          {/* Footer */}
          <div className="mt-8 border-t border-border-subtle pt-6">

            {/* CTA */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={onExploreClick}
                className="group cursor-pointer inline-flex items-center gap-3 rounded-xl bg-primary px-6 py-3.5 text-sm font-bold text-white shadow-primary transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-hover active:translate-y-0"
              >
                <span>{currentSlide.ctaText}</span>
                <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-1" />
              </button>

              {/* Navigation */}
              <div className="flex items-center gap-2">

                {/* Previous */}
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="الشريحة السابقة"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-surface-muted text-ink transition-all duration-200 hover:border-primary/40 hover:bg-primary-soft hover:text-primary"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>

                {/* Next */}
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="الشريحة التالية"
                  className="flex h-10 cursor-pointer w-10 items-center justify-center rounded-xl border border-border-subtle bg-surface-muted text-ink transition-all duration-200 hover:border-primary/40 hover:bg-primary-soft hover:text-primary"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Slide indicators */}
            <div className="mt-6 flex items-center gap-2">
              {SLIDES.map((slide, index) => {
                const isActive = index === activeIndex;

                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`الانتقال إلى الشريحة ${index + 1}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-8 bg-primary'
                        : 'w-2 bg-border-subtle hover:bg-primary/40'
                    }`}
                  />
                );
              })}
{/* 
              <span className="mr-2 text-xs font-medium text-ink-muted">
                {activeIndex + 1} / {totalSlides}
              </span> */}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}