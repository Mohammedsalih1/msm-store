// import { useState } from 'react';
// import {
//   MapPin,
//   CheckCircle2,
//   MessageCircle,
//   Loader2,
//   ArrowRight,
// } from 'lucide-react';
// import { supabase } from '../lib/supabase';
// import { useCart } from '../context/CardContext';

// const STORE_WHATSAPP_NUMBER = import.meta.env.VITE_STORE_WHATSAPP || '';

// export default function CheckoutForm({ onBackToStore }) {
//   const { items, totalAmount, clearCart } = useCart();

//   const [customerName, setCustomerName] = useState('');
//   const [phoneWhatsapp, setPhoneWhatsapp] = useState('');
//   const [city, setCity] = useState('');
//   const [area, setArea] = useState('');
//   const [notes, setNotes] = useState('');
//   const [location, setLocation] = useState(null);
//   const [locStatus, setLocStatus] = useState('idle'); // idle | loading | success | error

//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [errorMsg, setErrorMsg] = useState('');
//   const [createdOrder, setCreatedOrder] = useState(null);

//   const currency = items[0]?.currency || createdOrder?.items?.[0]?.currency || 'SDG';

//   const handleCaptureLocation = () => {
//     if (!navigator.geolocation) {
//       setLocStatus('error');
//       return;
//     }

//     setLocStatus('loading');
//     navigator.geolocation.getCurrentPosition(
//       (pos) => {
//         setLocation({
//           lat: pos.coords.latitude,
//           lng: pos.coords.longitude,
//           accuracy: Math.round(pos.coords.accuracy),
//         });
//         setLocStatus('success');
//       },
//       () => {
//         setLocStatus('error');
//       },
//       { enableHighAccuracy: true, timeout: 10000 }
//     );
//   };

//   const buildWhatsappSummary = (orderData) => {
//     const itemsText = orderData.items
//       .map(
//         (item) =>
//           `• ${item.title} (مقاس: ${item.size} × ${item.quantity}) - ${(
//             item.unitPrice * item.quantity
//           ).toLocaleString()} ${item.currency || 'SDG'}`
//       )
//       .join('\n');

//     const mapLink = orderData.location
//       ? `\n📍 الموقع: https://maps.google.com/?q=${orderData.location.lat},${orderData.location.lng}`
//       : '';

//     const notesText = orderData.notes ? `\n📝 ملاحظات: ${orderData.notes}` : '';

//     return [
//       `مرحباً MSM Store 👋`,
//       `تم تسجيل طلب جديد #${orderData.order_number || ''}`,
//       `👤 الاسم: ${orderData.customer_name}`,
//       `📞 واتساب: ${orderData.phone_whatsapp}`,
//       `🏙️ المدينة / المنطقة: ${orderData.city} - ${orderData.area}${mapLink}`,
//       `\n🛍️ المنتجات:\n${itemsText}`,
//       `\n💰 المجموع: ${Number(orderData.total_amount).toLocaleString()} ${
//         orderData.items?.[0]?.currency || 'SDG'
//       }${notesText}`,
//     ].join('\n');
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setErrorMsg('');

//     if (items.length === 0) {
//       setErrorMsg('السلة فارغة، أضف منتجاً أولاً.');
//       return;
//     }

//     if (!customerName.trim() || !phoneWhatsapp.trim() || !city.trim() || !area.trim()) {
//       setErrorMsg('يرجى إكمال الحقول المطلوبة: الاسم، رقم واتساب، المدينة، والمنطقة.');
//       return;
//     }

//     setIsSubmitting(true);

//     try {
//       const payload = {
//         customer_name: customerName.trim(),
//         phone_whatsapp: phoneWhatsapp.trim(),
//         city: city.trim(),
//         area: area.trim(),
//         location,
//         notes: notes.trim() || null,
//         items,
//         total_amount: totalAmount,
//         status: 'pending',
//       };

//       const { data, error } = await supabase
//         .from('orders')
//         .insert([payload])
//         .select()
//         .single();

//       if (error) throw error;

//       setCreatedOrder(data);
//       clearCart();
//     } catch (err) {
//       console.error('Order submit error:', err);
//       setErrorMsg('تعذر إرسال الطلب حالياً. تأكد من الاتصال وحاول مرة أخرى.');
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   if (createdOrder) {
//     const whatsappMessage = encodeURIComponent(buildWhatsappSummary(createdOrder));
//     const whatsappUrl = STORE_WHATSAPP_NUMBER
//       ? `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${whatsappMessage}`
//       : `https://wa.me/?text=${whatsappMessage}`;

//     return (
//       <div className="mx-auto max-w-xl rounded-2xl border border-border-subtle bg-surface p-6 text-center shadow-card">
//         <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
//           <CheckCircle2 className="h-8 w-8" />
//         </div>

//         <h2 className="text-xl font-extrabold text-ink">تم استلام طلبك بنجاح!</h2>
//         <p className="mt-1 text-sm text-ink-muted">
//           رقم الطلب: <span className="font-extrabold text-primary">#{createdOrder.order_number}</span>
//         </p>

//         <div className="mt-5 space-y-1.5 rounded-xl border border-border-subtle bg-surface-muted p-4 text-right text-xs">
//           <p className="font-bold text-ink">الاسم: {createdOrder.customer_name}</p>
//           <p className="text-ink-muted">
//             الموقع: {createdOrder.city} — {createdOrder.area}
//           </p>
//           <p className="font-extrabold text-primary">
//             الإجمالي: {Number(createdOrder.total_amount).toLocaleString()} {currency}
//           </p>
//         </div>

//         <div className="mt-6 flex flex-col gap-3">
//           <a
//             href={whatsappUrl}
//             target="_blank"
//             rel="noopener noreferrer"
//             className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-white shadow-primary transition hover:bg-primary-hover"
//           >
//             <MessageCircle className="h-4 w-4" />
//             <span>إرسال ملخص الطلب على واتساب</span>
//           </a>

//           <button
//             type="button"
//             onClick={onBackToStore}
//             className="flex w-full items-center justify-center gap-2 rounded-xl border border-border-subtle bg-surface py-2.5 text-sm font-bold text-ink transition hover:bg-surface-muted"
//           >
//             <ArrowRight className="h-4 w-4" />
//             <span>العودة إلى المتجر</span>
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="mx-auto max-w-2xl rounded-2xl border border-border-subtle bg-surface p-5 shadow-card sm:p-6">
//       <div className="mb-5 flex items-center justify-between border-b border-border-subtle pb-4">
//         <div>
//           <h2 className="text-lg font-extrabold text-ink">إتمام الطلب السريع</h2>
//           <p className="text-xs text-ink-muted">بدون إنشاء حساب — يُطبع حسب الطلب</p>
//         </div>
//         <button
//           type="button"
//           onClick={onBackToStore}
//           className="flex items-center gap-1.5 rounded-xl border border-border-subtle px-3 py-2 text-xs font-bold text-ink transition hover:bg-surface-muted"
//         >
//           <ArrowRight className="h-3.5 w-3.5" />
//           <span>رجوع</span>
//         </button>
//       </div>

//       <div className="mb-5 space-y-2 rounded-xl border border-border-subtle bg-surface-muted p-4">
//         <div className="text-xs font-bold text-ink">ملخص المنتجات ({items.length}):</div>
//         {items.map((item) => (
//           <div
//             key={`${item.productId}-${item.size}`}
//             className="flex items-center justify-between text-xs text-ink-muted"
//           >
//             <span>
//               <strong className="text-ink">{item.title}</strong> — مقاس {item.size} × {item.quantity}
//             </span>
//             <span className="font-bold text-ink">
//               {(item.unitPrice * item.quantity).toLocaleString()} {item.currency || currency}
//             </span>
//           </div>
//         ))}
//         <div className="flex items-center justify-between border-t border-border-subtle pt-2 text-sm font-extrabold text-primary">
//           <span>المجموع</span>
//           <span>
//             {totalAmount.toLocaleString()} {currency}
//           </span>
//         </div>
//       </div>

//       {errorMsg && (
//         <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
//           {errorMsg}
//         </div>
//       )}

//       <form onSubmit={handleSubmit} className="space-y-4">
//         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//           <div>
//             <label className="mb-1.5 block text-xs font-bold text-ink">
//               الاسم الكامل *
//             </label>
//             <input
//               type="text"
//               required
//               value={customerName}
//               onChange={(e) => setCustomerName(e.target.value)}
//               placeholder="الاسم الكامل"
//               className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
//             />
//           </div>

//           <div>
//             <label className="mb-1.5 block text-xs font-bold text-ink">
//               رقم الهاتف / واتساب *
//             </label>
//             <input
//               type="tel"
//               required
//               value={phoneWhatsapp}
//               onChange={(e) => setPhoneWhatsapp(e.target.value)}
//               placeholder="مثال: 2499XXXXXXXX"
//               className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
//             />
//           </div>
//         </div>

//         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//           <div>
//             <label className="mb-1.5 block text-xs font-bold text-ink">
//               المدينة *
//             </label>
//             <input
//               type="text"
//               required
//               value={city}
//               onChange={(e) => setCity(e.target.value)}
//               placeholder="المدينة"
//               className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
//             />
//           </div>

//           <div>
//             <label className="mb-1.5 block text-xs font-bold text-ink">
//               المنطقة / الحي *
//             </label>
//             <input
//               type="text"
//               required
//               value={area}
//               onChange={(e) => setArea(e.target.value)}
//               placeholder="المنطقة أو الحي"
//               className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
//             />
//           </div>
//         </div>

//         <div className="rounded-xl border border-border-subtle bg-surface-muted/60 p-3.5">
//           <div className="flex flex-wrap items-center justify-between gap-2">
//             <div className="text-xs">
//               <p className="font-bold text-ink">تحديد الموقع الجغرافي (اختياري)</p>
//               <p className="text-ink-muted">يساعدنا في تسهيل التسليم بدقة</p>
//             </div>
//             <button
//               type="button"
//               onClick={handleCaptureLocation}
//               disabled={locStatus === 'loading'}
//               className="flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary-soft px-3 py-2 text-xs font-bold text-primary transition hover:bg-primary hover:text-white"
//             >
//               {locStatus === 'loading' ? (
//                 <Loader2 className="h-3.5 w-3.5 animate-spin" />
//               ) : (
//                 <MapPin className="h-3.5 w-3.5" />
//               )}
//               <span>
//                 {locStatus === 'success' ? 'تم تحديد الموقع' : 'التقاط موقعي'}
//               </span>
//             </button>
//           </div>

//           {locStatus === 'success' && location && (
//             <p className="mt-2 text-[11px] font-semibold text-primary">
//               الإحداثيات: {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
//             </p>
//           )}
//           {locStatus === 'error' && (
//             <p className="mt-2 text-[11px] text-red-600">
//               تعذر التقاط الموقع. يمكنك إكمال الطلب بكتابة المدينة والمنطقة بوضوح.
//             </p>
//           )}
//         </div>

//         <div>
//           <label className="mb-1.5 block text-xs font-bold text-ink">
//             ملاحظات إضافية (اختياري)
//           </label>
//           <textarea
//             rows={2}
//             value={notes}
//             onChange={(e) => setNotes(e.target.value)}
//             placeholder="أي ملاحظات حول المقاس أو وقت التسليم..."
//             className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
//           />
//         </div>

//         <button
//           type="submit"
//           disabled={isSubmitting}
//           className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-white shadow-primary transition hover:bg-primary-hover disabled:opacity-60"
//         >
//           {isSubmitting ? (
//             <>
//               <Loader2 className="h-4 w-4 animate-spin" />
//               <span>جاري تأكيد الطلب...</span>
//             </>
//           ) : (
//             <span>تأكيد وإرسال الطلب</span>
//           )}
//         </button>
//       </form>
//     </div>
//   );
// }
// ====================================================================================================
// import { useState, useRef, useEffect } from 'react';
// import {
//   MapPin,
//   CheckCircle2,
//   MessageCircle,
//   Loader2,
//   ArrowRight,
//   Navigation,
//   Trash2,
//   ExternalLink,
// } from 'lucide-react';

// import { supabase } from '../lib/supabase';
// import { useCart } from '../context/CardContext';

// const STORE_WHATSAPP_NUMBER = import.meta.env.VITE_STORE_WHATSAPP || '';

// export default function CheckoutForm({ onBackToStore }) {
//   const { items, totalAmount, clearCart } = useCart();

//   const [customerName, setCustomerName] = useState('');
//   const [phoneWhatsapp, setPhoneWhatsapp] = useState('');

//   // خيار العنوان: 'map' (عبر الموقع/الخريطة) أو 'manual' (يدوياً)
//   const [addressMode, setAddressMode] = useState('manual');
//   const [city, setCity] = useState('');
//   const [area, setArea] = useState('');
//   const [notes, setNotes] = useState('');

//   const [location, setLocation] = useState(null); // { lat, lng, accuracy }
//   const [locStatus, setLocStatus] = useState('idle'); // idle | loading | success | error
//   const [locMessage, setLocMessage] = useState('');

//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [errorMsg, setErrorMsg] = useState('');
//   const [createdOrder, setCreatedOrder] = useState(null);

//   const watchIdRef = useRef(null);
//   const timerRef = useRef(null);

//   const currency = items[0]?.currency || createdOrder?.items?.[0]?.currency || 'SDG';

//   const stopLocationWatch = () => {
//     if (watchIdRef.current !== null && navigator.geolocation) {
//       navigator.geolocation.clearWatch(watchIdRef.current);
//       watchIdRef.current = null;
//     }
//     if (timerRef.current) {
//       clearTimeout(timerRef.current);
//       timerRef.current = null;
//     }
//   };

//   useEffect(() => {
//     return () => stopLocationWatch();
//   }, []);

//   const startGeolocationCapture = () => {
//     stopLocationWatch();
//     setLocMessage('');
//     setLocStatus('loading');

//     let bestCoords = null;

//     watchIdRef.current = navigator.geolocation.watchPosition(
//       (pos) => {
//         const candidate = {
//           lat: pos.coords.latitude,
//           lng: pos.coords.longitude,
//           accuracy: Math.round(pos.coords.accuracy || 0),
//         };

//         if (!bestCoords || candidate.accuracy < bestCoords.accuracy) {
//           bestCoords = candidate;
//           setLocation(candidate);
//           setLocStatus('success');

//           if (candidate.accuracy > 200) {
//             setLocMessage(
//               `الدقة الحالية تقريبية (~${candidate.accuracy} م). يُفضّل التأكد من المعاينة أو المحاولة من الهاتف مع تفعيل GPS.`
//             );
//           } else {
//             setLocMessage(`تم التقاط الموقع بدقة تقريبية ~${candidate.accuracy} م.`);
//           }
//         }

//         if (candidate.accuracy > 0 && candidate.accuracy <= 40) {
//           stopLocationWatch();
//           setLocStatus('success');
//         }
//       },
//       (err) => {
//         stopLocationWatch();
//         setLocStatus('error');
//         if (err.code === err.PERMISSION_DENIED) {
//           setLocMessage(
//             'تم رفض إذن الموقع. يمكنك السماح للمتصفح أو اختيار الإدخال اليدوي.'
//           );
//         } else if (err.code === err.TIMEOUT) {
//           setLocMessage(
//             'استغرق تحديد الموقع وقتاً أطول من المعتاد. جرّب مرة أخرى أو أدخل العنوان يدوياً.'
//           );
//         } else {
//           setLocMessage(
//             'تعذر التقاط إحداثيات دقيقة حالياً. يمكنك إدخال المدينة والمنطقة يدوياً.'
//           );
//         }
//       },
//       {
//         enableHighAccuracy: true,
//         timeout: 15000,
//         maximumAge: 0,
//       }
//     );

//     timerRef.current = setTimeout(() => {
//       stopLocationWatch();
//       setLocStatus((prev) => (prev === 'loading' ? 'error' : prev));
//       setLocMessage((prev) =>
//         prev
//           ? prev
//           : 'لم تكتمل قراءة دقيقة خلال الوقت المحدد؛ يمكنك إعادة المحاولة أو إدخال العنوان يدوياً.'
//       );
//     }, 9000);
//   };

//   const handleCaptureLocation = async () => {
//     setErrorMsg('');

//     if (!navigator.geolocation) {
//       setLocStatus('error');
//       setLocMessage('المتصفح لا يدعم تحديد الموقع الجغرافي؛ يرجى إدخال العنوان يدوياً.');
//       return;
//     }

//     // التحقق من حالة الإذن أولاً قبل عرض أي خطأ
//     if (navigator.permissions?.query) {
//       try {
//         const perm = await navigator.permissions.query({ name: 'geolocation' });
//         if (perm.state === 'denied') {
//           setLocStatus('error');
//           setLocMessage(
//             'إذن الموقع محظور في إعدادات المتصفح. فعّله من إعدادات الموقع أو أدخل العنوان يدوياً.'
//           );
//           return;
//         }
//       } catch {
//         // المتصفح قد لا يدعم الاستعلام لبعض الصلاحيات، نكمل مباشرة لطلب الإذن
//       }
//     }

//     startGeolocationCapture();
//   };

//   const handleClearLocation = () => {
//     stopLocationWatch();
//     setLocation(null);
//     setLocStatus('idle');
//     setLocMessage('');
//   };

//   const buildWhatsappSummary = (orderData) => {
//     const itemsText = orderData.items
//       .map(
//         (item) =>
//           `• ${item.title} (مقاس: ${item.size} × ${item.quantity}) - ${(
//             item.unitPrice * item.quantity
//           ).toLocaleString()} ${item.currency || 'SDG'}`
//       )
//       .join('\n');

//     const addressLine =
//       orderData.city || orderData.area
//         ? `\n🏙️ العنوان: ${[orderData.city, orderData.area].filter(Boolean).join(' - ')}`
//         : '';

//     const mapLink = orderData.location
//       ? `\n📍 الموقع: https://maps.google.com/?q=${orderData.location.lat},${orderData.location.lng}`
//       : '';

//     const notesText = orderData.notes ? `\n📝 ملاحظات: ${orderData.notes}` : '';

//     return [
//       `مرحباً MSM Store 👋`,
//       `تم تسجيل طلب جديد #${orderData.order_number || ''}`,
//       `👤 الاسم: ${orderData.customer_name}`,
//       `📞 واتساب: ${orderData.phone_whatsapp}${addressLine}${mapLink}`,
//       `\n🛍️ المنتجات:\n${itemsText}`,
//       `\n💰 المجموع: ${Number(orderData.total_amount).toLocaleString()} ${
//         orderData.items?.[0]?.currency || 'SDG'
//       }${notesText}`,
//     ].join('\n');
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setErrorMsg('');

//     if (items.length === 0) {
//       setErrorMsg('السلة فارغة، أضف منتجاً أولاً.');
//       return;
//     }

//     if (!customerName.trim() || !phoneWhatsapp.trim()) {
//       setErrorMsg('يرجى إدخال الاسم الكامل ورقم الهاتف / واتساب.');
//       return;
//     }

//     const hasManualAddress = Boolean(city.trim() && area.trim());
//     const hasMapLocation = Boolean(location && location.lat && location.lng);

//     if (addressMode === 'manual' && !hasManualAddress) {
//       setErrorMsg('يرجى إدخال المدينة والمنطقة / الحي لإتمام الطلب اليدوي.');
//       return;
//     }

//     if (addressMode === 'map' && !hasMapLocation) {
//       setErrorMsg(
//         'يرجى التقاط الموقع بالخريطة أولاً، أو التبديل إلى خيار إدخال العنوان يدوياً.'
//       );
//       return;
//     }

//     setIsSubmitting(true);

//     try {
//       const payload = {
//         customer_name: customerName.trim(),
//         phone_whatsapp: phoneWhatsapp.trim(),
//         city: city.trim() || (hasMapLocation ? 'موقع عبر الخريطة' : ''),
//         area: area.trim() || (hasMapLocation ? 'إحداثيات محددة' : ''),
//         location: hasMapLocation ? location : null,
//         notes: notes.trim() || null,
//         items,
//         total_amount: totalAmount,
//         status: 'pending',
//       };

//       const { data, error } = await supabase
//         .from('orders')
//         .insert([payload])
//         .select()
//         .single();

//       if (error) throw error;

//       setCreatedOrder(data);
//       clearCart();
//     } catch (err) {
//       console.error('Order submit error:', err);
//       setErrorMsg('تعذر إرسال الطلب حالياً. تأكد من الاتصال وحاول مرة أخرى.');
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   if (createdOrder) {
//     const whatsappMessage = encodeURIComponent(buildWhatsappSummary(createdOrder));
//     const whatsappUrl = STORE_WHATSAPP_NUMBER
//       ? `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${whatsappMessage}`
//       : `https://wa.me/?text=${whatsappMessage}`;

//     return (
//       <div className="mx-auto max-w-xl rounded-2xl border border-border-subtle bg-surface p-6 text-center shadow-card">
//         <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
//           <CheckCircle2 className="h-8 w-8" />
//         </div>

//         <h2 className="text-xl font-extrabold text-ink">تم استلام طلبك بنجاح!</h2>
//         <p className="mt-1 text-sm text-ink-muted">
//           رقم الطلب: <span className="font-extrabold text-primary">#{createdOrder.order_number}</span>
//         </p>

//         <div className="mt-5 space-y-1.5 rounded-xl border border-border-subtle bg-surface-muted p-4 text-right text-xs">
//           <p className="font-bold text-ink">الاسم: {createdOrder.customer_name}</p>
//           <p className="text-ink-muted">
//             الموقع: {createdOrder.city}
//             {createdOrder.area ? ` — ${createdOrder.area}` : ''}
//           </p>
//           {createdOrder.location && (
//             <a
//               href={`https://maps.google.com/?q=${createdOrder.location.lat},${createdOrder.location.lng}`}
//               target="_blank"
//               rel="noopener noreferrer"
//               className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
//             >
//               <span>فتح الموقع على الخريطة</span>
//               <ExternalLink className="h-3.5 w-3.5" />
//             </a>
//           )}
//           <p className="font-extrabold text-primary">
//             الإجمالي: {Number(createdOrder.total_amount).toLocaleString()} {currency}
//           </p>
//         </div>

//         <div className="mt-6 flex flex-col gap-3">
//           <a
//             href={whatsappUrl}
//             target="_blank"
//             rel="noopener noreferrer"
//             className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-white shadow-primary transition hover:bg-primary-hover"
//           >
//             <MessageCircle className="h-4 w-4" />
//             <span>إرسال ملخص الطلب على واتساب</span>
//           </a>

//           <button
//             type="button"
//             onClick={onBackToStore}
//             className="flex w-full items-center justify-center gap-2 rounded-xl border border-border-subtle bg-surface py-2.5 text-sm font-bold text-ink transition hover:bg-surface-muted"
//           >
//             <ArrowRight className="h-4 w-4" />
//             <span>العودة إلى المتجر</span>
//           </button>
//         </div>
//       </div>
//     );
//   }

//   const mapPreviewUrl = location
//     ? `https://maps.google.com/?q=${location.lat},${location.lng}`
//     : '';

//   return (
//     <div className="mx-auto max-w-2xl rounded-2xl border border-border-subtle bg-surface p-5 shadow-card sm:p-6">
//       <div className="mb-5 flex items-center justify-between border-b border-border-subtle pb-4">
//         <div>
//           <h2 className="text-lg font-extrabold text-ink">إتمام الطلب السريع</h2>
//           <p className="text-xs text-ink-muted">بدون إنشاء حساب — يُطبع حسب الطلب</p>
//         </div>
//         <button
//           type="button"
//           onClick={onBackToStore}
//           className="flex items-center gap-1.5 rounded-xl border border-border-subtle px-3 py-2 text-xs font-bold text-ink transition hover:bg-surface-muted"
//         >
//           <ArrowRight className="h-3.5 w-3.5" />
//           <span>رجوع</span>
//         </button>
//       </div>

//       <div className="mb-5 space-y-2 rounded-xl border border-border-subtle bg-surface-muted p-4">
//         <div className="text-xs font-bold text-ink">ملخص المنتجات ({items.length}):</div>
//         {items.map((item) => (
//           <div
//             key={`${item.productId}-${item.size}`}
//             className="flex items-center justify-between text-xs text-ink-muted"
//           >
//             <span>
//               <strong className="text-ink">{item.title}</strong> — مقاس {item.size} × {item.quantity}
//             </span>
//             <span className="font-bold text-ink">
//               {(item.unitPrice * item.quantity).toLocaleString()} {item.currency || currency}
//             </span>
//           </div>
//         ))}
//         <div className="flex items-center justify-between border-t border-border-subtle pt-2 text-sm font-extrabold text-primary">
//           <span>المجموع</span>
//           <span>
//             {totalAmount.toLocaleString()} {currency}
//           </span>
//         </div>
//       </div>

//       {errorMsg && (
//         <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
//           {errorMsg}
//         </div>
//       )}

//       <form onSubmit={handleSubmit} className="space-y-4">
//         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//           <div>
//             <label className="mb-1.5 block text-xs font-bold text-ink">
//               الاسم الكامل *
//             </label>
//             <input
//               type="text"
//               required
//               value={customerName}
//               onChange={(e) => setCustomerName(e.target.value)}
//               placeholder="الاسم الكامل"
//               className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
//             />
//           </div>

//           <div>
//             <label className="mb-1.5 block text-xs font-bold text-ink">
//               رقم الهاتف / واتساب *
//             </label>
//             <input
//               type="tel"
//               required
//               value={phoneWhatsapp}
//               onChange={(e) => setPhoneWhatsapp(e.target.value)}
//               placeholder="مثال: 2499XXXXXXXX"
//               className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
//             />
//           </div>
//         </div>

//         {/* اختيار طريقة تحديد العنوان */}
//         <div className="space-y-3 rounded-xl border border-border-subtle bg-surface-muted/60 p-4">
//           <div className="flex flex-wrap items-center justify-between gap-2">
//             <span className="text-xs font-extrabold text-ink">طريقة تحديد العنوان *</span>
//             <div className="inline-flex rounded-xl border border-border-subtle bg-surface p-1 text-xs font-bold">
//               <button
//                 type="button"
//                 onClick={() => {
//                   setAddressMode('manual');
//                   setErrorMsg('');
//                 }}
//                 className={`rounded-lg px-3 py-1.5 transition ${
//                   addressMode === 'manual'
//                     ? 'bg-primary text-white shadow-primary'
//                     : 'text-ink-muted hover:text-ink'
//                 }`}
//               >
//                 إدخال يدوي
//               </button>
//               <button
//                 type="button"
//                 onClick={() => {
//                   setAddressMode('map');
//                   setErrorMsg('');
//                 }}
//                 className={`flex items-center gap-1 rounded-lg px-3 py-1.5 transition ${
//                   addressMode === 'map'
//                     ? 'bg-primary text-white shadow-primary'
//                     : 'text-ink-muted hover:text-ink'
//                 }`}
//               >
//                 <MapPin className="h-3.5 w-3.5" />
//                 <span>الموقع / الخريطة</span>
//               </button>
//             </div>
//           </div>

//           {addressMode === 'manual' ? (
//             <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
//               <div>
//                 <label className="mb-1.5 block text-xs font-bold text-ink">
//                   المدينة *
//                 </label>
//                 <input
//                   type="text"
//                   value={city}
//                   onChange={(e) => setCity(e.target.value)}
//                   placeholder="المدينة"
//                   className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary"
//                 />
//               </div>

//               <div>
//                 <label className="mb-1.5 block text-xs font-bold text-ink">
//                   المنطقة / الحي *
//                 </label>
//                 <input
//                   type="text"
//                   value={area}
//                   onChange={(e) => setArea(e.target.value)}
//                   placeholder="المنطقة أو الحي"
//                   className="w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary"
//                 />
//               </div>
//             </div>
//           ) : (
//             <div className="space-y-3">
//               <div className="flex flex-wrap items-center justify-between gap-2">
//                 <div className="text-xs">
//                   <p className="font-bold text-ink">التقاط إحداثيات الموقع بدقة عالية</p>
//                   <p className="text-ink-muted">
//                     سيطلب المتصفح إذن الموقع أولاً ثم يبحث عن أدق قراءة متاحة
//                   </p>
//                 </div>

//                 <div className="flex items-center gap-2">
//                   <button
//                     type="button"
//                     onClick={handleCaptureLocation}
//                     disabled={locStatus === 'loading'}
//                     className="flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary-soft px-3 py-2 text-xs font-bold text-primary transition hover:bg-primary hover:text-white disabled:opacity-60"
//                   >
//                     {locStatus === 'loading' ? (
//                       <Loader2 className="h-3.5 w-3.5 animate-spin" />
//                     ) : (
//                       <Navigation className="h-3.5 w-3.5" />
//                     )}
//                     <span>
//                       {locStatus === 'loading'
//                         ? 'جاري تحسين الدقة...'
//                         : location
//                         ? 'إعادة التقاط الموقع'
//                         : 'التقاط موقعي'}
//                     </span>
//                   </button>

//                   {location && (
//                     <button
//                       type="button"
//                       onClick={handleClearLocation}
//                       title="مسح الموقع"
//                       className="rounded-xl border border-border-subtle bg-surface p-2 text-ink-muted transition hover:border-red-200 hover:text-red-600"
//                     >
//                       <Trash2 className="h-3.5 w-3.5" />
//                     </button>
//                   )}
//                 </div>
//               </div>

//               {location && (
//                 <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface px-3 py-2 text-xs">
//                   <span className="font-semibold text-primary" dir="ltr">
//                     {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
//                     {location.accuracy ? ` (±${location.accuracy}m)` : ''}
//                   </span>
//                   <a
//                     href={mapPreviewUrl}
//                     target="_blank"
//                     rel="noopener noreferrer"
//                     className="inline-flex items-center gap-1 font-bold text-ink hover:text-primary"
//                   >
//                     <span>معاينة على الخريطة</span>
//                     <ExternalLink className="h-3.5 w-3.5" />
//                   </a>
//                 </div>
//               )}

//               {locMessage && (
//                 <p
//                   className={`text-[11px] font-semibold ${
//                     locStatus === 'error'
//                       ? 'text-red-600'
//                       : location?.accuracy > 200
//                       ? 'text-amber-700'
//                       : 'text-ink-muted'
//                   }`}
//                 >
//                   {locMessage}
//                 </p>
//               )}
//             </div>
//           )}
//         </div>

//         <div>
//           <label className="mb-1.5 block text-xs font-bold text-ink">
//             ملاحظات إضافية (اختياري)
//           </label>
//           <textarea
//             rows={2}
//             value={notes}
//             onChange={(e) => setNotes(e.target.value)}
//             placeholder="أي ملاحظات حول المقاس، معلم قريب، أو وقت التسليم..."
//             className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
//           />
//         </div>

//         <button
//           type="submit"
//           disabled={isSubmitting}
//           className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-white shadow-primary transition hover:bg-primary-hover disabled:opacity-60"
//         >
//           {isSubmitting ? (
//             <>
//               <Loader2 className="h-4 w-4 animate-spin" />
//               <span>جاري تأكيد الطلب...</span>
//             </>
//           ) : (
//             <span>تأكيد وإرسال الطلب</span>
//           )}
//         </button>
//       </form>
//     </div>
//   );
// }
// ================================================================================================
// import { useState } from 'react';
// import {
//   CheckCircle2,
//   MessageCircle,
//   Loader2,
//   ArrowRight,
// } from 'lucide-react';
// import { supabase } from '../lib/supabase';
// import { useCart } from '../context/CardContext';

// const STORE_WHATSAPP_NUMBER = import.meta.env.VITE_STORE_WHATSAPP || '';
// const PHONE_REGEX = /^(09|01)\d{8}$/;

// export default function CheckoutForm({ onBackToStore }) {
//   const { items, totalAmount, clearCart } = useCart();

//   const [customerName, setCustomerName] = useState('');
//   const [phoneWhatsapp, setPhoneWhatsapp] = useState('');
//   const [city, setCity] = useState('');
//   const [area, setArea] = useState('');
//   const [notes, setNotes] = useState('');

//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [errorMsg, setErrorMsg] = useState('');
//   const [createdOrder, setCreatedOrder] = useState(null);

//   const currency = items[0]?.currency || createdOrder?.items?.[0]?.currency || 'SDG';

//   const handlePhoneChange = (e) => {
//     // السماح بالأرقام فقط وبحد أقصى 10 أرقام
//     const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
//     setPhoneWhatsapp(digitsOnly);
//   };

//   const buildWhatsappSummary = (orderData) => {
//     const itemsText = orderData.items
//       .map(
//         (item) =>
//           `• ${item.title} (مقاس: ${item.size} × ${item.quantity}) - ${(
//             item.unitPrice * item.quantity
//           ).toLocaleString()} ${item.currency || 'SDG'}`
//       )
//       .join('\n');

//     const notesText = orderData.notes ? `\n📝 ملاحظات: ${orderData.notes}` : '';

//     return [
//       `مرحباً MSM Store 👋`,
//       `تم تسجيل طلب جديد #${orderData.order_number || ''}`,
//       `👤 الاسم: ${orderData.customer_name}`,
//       `📞 واتساب: ${orderData.phone_whatsapp}`,
//       `🏙️ المدينة / المنطقة: ${orderData.city} - ${orderData.area}`,
//       `\n🛍️ المنتجات:\n${itemsText}`,
//       `\n💰 المجموع: ${Number(orderData.total_amount).toLocaleString()} ${
//         orderData.items?.[0]?.currency || 'SDG'
//       }${notesText}`,
//     ].join('\n');
//   };

//   const validateForm = () => {
//     if (items.length === 0) {
//       return 'السلة فارغة، أضف منتجاً أولاً.';
//     }

//     const trimmedName = customerName.trim();
//     if (trimmedName.length < 3) {
//       return 'يرجى إدخال الاسم الكامل بحيث لا يقل عن 3 أحرف.';
//     }

//     if (!PHONE_REGEX.test(phoneWhatsapp)) {
//       return 'رقم الهاتف يجب أن يبدأ بـ 09 أو 01.';
//     }

//     if (!city.trim() || !area.trim()) {
//       return 'يرجى إكمال الحقول المطلوبة: المدينة والمنطقة / الحي.';
//     }

//     return '';
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setErrorMsg('');

//     const validationError = validateForm();
//     if (validationError) {
//       setErrorMsg(validationError);
//       return;
//     }

//     setIsSubmitting(true);

//     try {
//       const payload = {
//         customer_name: customerName.trim(),
//         phone_whatsapp: phoneWhatsapp.trim(),
//         city: city.trim(),
//         area: area.trim(),
//         location: null,
//         notes: notes.trim() || null,
//         items,
//         total_amount: totalAmount,
//         status: 'pending',
//       };

//       const { data, error } = await supabase
//         .from('orders')
//         .insert([payload])
//         .select()
//         .single();

//       if (error) throw error;

//       setCreatedOrder(data);
//       clearCart();
//     } catch (err) {
//       console.error('Order submit error:', err);
//       setErrorMsg('تعذر إرسال الطلب حالياً. تأكد من الاتصال وحاول مرة أخرى.');
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   if (createdOrder) {
//     const whatsappMessage = encodeURIComponent(buildWhatsappSummary(createdOrder));
//     const whatsappUrl = STORE_WHATSAPP_NUMBER
//       ? `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${whatsappMessage}`
//       : `https://wa.me/?text=${whatsappMessage}`;

//     return (
//       <div className="mx-auto max-w-xl rounded-2xl border border-border-subtle bg-surface p-6 text-center shadow-card">
//         <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
//           <CheckCircle2 className="h-8 w-8" />
//         </div>

//         <h2 className="text-xl font-extrabold text-ink">تم استلام طلبك بنجاح!</h2>
//         <p className="mt-1 text-sm text-ink-muted">
//           رقم الطلب: <span className="font-extrabold text-primary">#{createdOrder.order_number}</span>
//         </p>

//         <div className="mt-5 space-y-1.5 rounded-xl border border-border-subtle bg-surface-muted p-4 text-right text-xs">
//           <p className="font-bold text-ink">الاسم: {createdOrder.customer_name}</p>
//           <p className="text-ink-muted">
//             الموقع: {createdOrder.city} — {createdOrder.area}
//           </p>
//           <p className="font-extrabold text-primary">
//             الإجمالي: {Number(createdOrder.total_amount).toLocaleString()} {currency}
//           </p>
//         </div>

//         <div className="mt-6 flex flex-col gap-3">
//           <a
//             href={whatsappUrl}
//             target="_blank"
//             rel="noopener cursor-pointer noreferrer"
//             className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-white shadow-primary transition hover:bg-primary-hover"
//           >
//             <MessageCircle className="h-4 w-4" />
//             <span>إرسال ملخص الطلب على واتساب</span>
//           </a>

//           <button
//             type="button"
//             onClick={onBackToStore}
//             className="flex cursor-pointer w-full items-center justify-center gap-2 rounded-xl border border-border-subtle bg-surface py-2.5 text-sm font-bold text-ink transition hover:bg-surface-muted"
//           >
//             <ArrowRight className="h-4 w-4" />
//             <span>العودة إلى المتجر</span>
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="mx-auto max-w-2xl rounded-2xl border border-border-subtle bg-surface p-5 shadow-card sm:p-6">
//       <div className="mb-5 flex items-center justify-between border-b border-border-subtle pb-4">
//         <div>
//           <h2 className="text-lg font-extrabold text-ink">إتمام الطلب السريع</h2>
//           {/* <p className="text-xs text-ink-muted">بدون إنشاء حساب — يُطبع حسب الطلب</p> */}
//         </div>
//         <button
//           type="button"
//           onClick={onBackToStore}
//           className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-border-subtle px-3 py-2 text-xs font-bold text-ink transition hover:bg-surface-muted"
//         >
//           <ArrowRight className="h-3.5 w-3.5" />
//           <span>رجوع</span>
//         </button>
//       </div>

//       <div className="mb-5 space-y-2 rounded-xl border border-border-subtle bg-surface-muted p-4">
//         <div className="text-xs font-bold text-ink">ملخص المنتجات ({items.length}):</div>
//         {items.map((item) => (
//           <div
//             key={`${item.productId}-${item.size}`}
//             className="flex items-center justify-between text-xs text-ink-muted"
//           >
//             <span>
//               <strong className="text-ink">{item.title}</strong> — مقاس {item.size} × {item.quantity}
//             </span>
//             <span className="font-bold text-ink">
//               {(item.unitPrice * item.quantity).toLocaleString()} {item.currency || currency}
//             </span>
//           </div>
//         ))}
//         <div className="flex items-center justify-between border-t border-border-subtle pt-2 text-sm font-extrabold text-primary">
//           <span>المجموع</span>
//           <span>
//             {totalAmount.toLocaleString()} {currency}
//           </span>
//         </div>
//       </div>

//       {errorMsg && (
//         <div className="mb-4 rounded-xl  px-4 py-3 text-xs font-bold text-red-700">
//           {errorMsg}
//         </div>
//       )}

//       <form onSubmit={handleSubmit} className="space-y-4">
//         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//           <div>
//             <label className="mb-1.5 block text-xs font-bold text-ink">
//               الاسم الكامل *
//             </label>
//             <input
//               type="text"
//               required
//               minLength={3}
//               value={customerName}
//               onChange={(e) => setCustomerName(e.target.value)}
//               placeholder="الاسم الكامل (3 أحرف فأكثر)"
//               className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
//             />
//           </div>

//           <div>
//             <label className="mb-1.5 block text-xs font-bold text-ink">
//               رقم الهاتف / واتساب *
//             </label>
//             <input
//               type="tel"
//               required
//               dir="ltr"
//               inputMode="numeric"
//               maxLength={10}
//               value={phoneWhatsapp}
//               onChange={handlePhoneChange}
//               placeholder="09XXXXXXXX أو 01XXXXXXXX"
//               className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-left text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
//             />
//             {/* <p className="mt-1 text-[11px] text-ink-muted">
//               10 أرقام تبدأ بـ 09 أو 01
//             </p> */}
//           </div>
//         </div>

//         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
//           <div>
//             <label className="mb-1.5 block text-xs font-bold text-ink">
//               المدينة *
//             </label>
//             <input
//               type="text"
//               required
//               value={city}
//               onChange={(e) => setCity(e.target.value)}
//               placeholder="المدينة"
//               className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
//             />
//           </div>

//           <div>
//             <label className="mb-1.5 block text-xs font-bold text-ink">
//               المنطقة / الحي *
//             </label>
//             <input
//               type="text"
//               required
//               value={area}
//               onChange={(e) => setArea(e.target.value)}
//               placeholder="المنطقة أو الحي"
//               className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
//             />
//           </div>
//         </div>

//         <div>
//           <label className="mb-1.5 block text-xs font-bold text-ink">
//             ملاحظات إضافية (اختياري)
//           </label>
//           <textarea
//             rows={2}
//             value={notes}
//             onChange={(e) => setNotes(e.target.value)}
//             placeholder="أي ملاحظات حول المقاس، معلم قريب، أو وقت التسليم..."
//             className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
//           />
//         </div>

//         <button
//           type="submit"
//           disabled={isSubmitting}
//           className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-white shadow-primary transition hover:bg-primary-hover disabled:opacity-60"
//         >
//           {isSubmitting ? (
//             <>
//               <Loader2 className="h-4 w-4 animate-spin" />
//               <span>جاري تأكيد الطلب...</span>
//             </>
//           ) : (
//             <span>تأكيد وإرسال الطلب</span>
//           )}
//         </button>
//       </form>
//     </div>
//   );
// }

// ===================================================================================================
import { useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Loader2,
  ArrowRight,
  MapPin,
  RotateCcw,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useCart } from '../context/CardContext';
import MapPinPicker from './MapPinPicker';

const STORE_WHATSAPP_NUMBER = import.meta.env.VITE_STORE_WHATSAPP || '';
const PHONE_REGEX = /^(09|01)\d{8}$/;
const DEFAULT_PIN_COORDS = { lat: 15.5007, lng: 32.5599, accuracy: null, source: 'default_pin' };

export default function CheckoutForm({ onBackToStore }) {
  const { items, totalAmount, clearCart } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [phoneWhatsapp, setPhoneWhatsapp] = useState('');
  const [city, setCity] = useState('');
  const [area, setArea] = useState('');
  const [notes, setNotes] = useState('');

  // حالة الخريطة والدبوس
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [location, setLocation] = useState(null); // { lat, lng, accuracy, source }
  const [locNotice, setLocNotice] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);

  const currency = items[0]?.currency || createdOrder?.items?.[0]?.currency || 'SDG';

  const handlePhoneChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
    setPhoneWhatsapp(digitsOnly);
  };

  const handleCaptureLocation = () => {
    setErrorMsg('');
    setIsMapOpen(true);

    if (!navigator.geolocation) {
      setLocation((prev) => prev || DEFAULT_PIN_COORDS);
      setLocNotice(
        'المتصفح لا يدعم الالتقاط التلقائي؛ حرّك الدبوس يدوياً إلى موقعك على الخريطة.'
      );
      return;
    }

    setIsLocating(true);
    setLocNotice('جاري تحديد موقعك المبدئي وفتح الخريطة...');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy || 0),
          source: 'gps_initial',
        });
        setIsLocating(false);
        setLocNotice('تم وضع الدبوس؛ يمكنك سحبه لضبط موقعك بدقة قبل إرسال الطلب.');
      },
      (err) => {
        setIsLocating(false);
        setLocation((prev) => prev || DEFAULT_PIN_COORDS);

        if (err.code === err.PERMISSION_DENIED) {
          setLocNotice(
            'لم يتم منح إذن الموقع؛ يمكنك سحب الدبوس مباشرة إلى مكانك على الخريطة أو كتابة العنوان.'
          );
        } else {
          setLocNotice(
            'تعذر التقاط الموقع بدقة تلقائياً؛ حرّك الدبوس يدوياً على الخريطة إلى موقعك الصحيح.'
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const handlePinChange = (nextCoords) => {
    setLocation(nextCoords);
    setLocNotice('تم تحديث إحداثيات الدبوس؛ راجع النقطة ثم اضغط «تأكيد وإرسال الطلب».');
  };

  const handleClearPin = () => {
    setLocation(null);
    setIsMapOpen(false);
    setLocNotice('');
  };

  const buildWhatsappSummary = (orderData) => {
    const itemsText = orderData.items
      .map(
        (item) =>
          `• ${item.title} (مقاس: ${item.size} × ${item.quantity}) - ${(
            item.unitPrice * item.quantity
          ).toLocaleString()} ${item.currency || 'SDG'}`
      )
      .join('\n');

    const addressText =
      orderData.city || orderData.area
        ? `\n🏙️ العنوان: ${[orderData.city, orderData.area].filter(Boolean).join(' - ')}`
        : '';

    const mapLink =
      orderData.location &&
      typeof orderData.location.lat === 'number' &&
      typeof orderData.location.lng === 'number'
        ? `\n📍 الموقع على الخريطة: https://maps.google.com/?q=${orderData.location.lat},${orderData.location.lng}`
        : '';

    const notesText = orderData.notes ? `\n📝 ملاحظات: ${orderData.notes}` : '';

    return [
      `مرحباً MSM Store 👋`,
      `تم تسجيل طلب جديد #${orderData.order_number || ''}`,
      `👤 الاسم: ${orderData.customer_name}`,
      `📞 واتساب: ${orderData.phone_whatsapp}${addressText}${mapLink}`,
      `\n🛍️ المنتجات:\n${itemsText}`,
      `\n💰 المجموع: ${Number(orderData.total_amount).toLocaleString()} ${
        orderData.items?.[0]?.currency || 'SDG'
      }${notesText}`,
    ].join('\n');
  };

  const validateForm = () => {
    if (items.length === 0) {
      return 'السلة فارغة، أضف منتجاً أولاً.';
    }

    const trimmedName = customerName.trim();
    if (trimmedName.length < 3) {
      return 'يرجى إدخال الاسم الكامل بحيث لا يقل عن 3 أحرف.';
    }

    if (!PHONE_REGEX.test(phoneWhatsapp)) {
      return 'رقم الهاتف يجب أن يبدأ بـ 09 أو 01.';
    }

    const hasManualAddress = Boolean(city.trim() && area.trim());
    const hasPinnedLocation = Boolean(
      location && typeof location.lat === 'number' && typeof location.lng === 'number'
    );

    if (!hasManualAddress && !hasPinnedLocation) {
      return 'يرجى إدخال المدينة والمنطقة أو تحديد موقعك بالدبوس على الخريطة.';
    }

    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const validationError = validateForm();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setIsSubmitting(true);

    try {
      const hasPinnedLocation = Boolean(
        location && typeof location.lat === 'number' && typeof location.lng === 'number'
      );

      const payload = {
        customer_name: customerName.trim(),
        phone_whatsapp: phoneWhatsapp.trim(),
        city: city.trim() || (hasPinnedLocation ? 'محدد عبر الخريطة' : ''),
        area: area.trim() || (hasPinnedLocation ? 'دبوس الخريطة' : ''),
        location: hasPinnedLocation ? location : null,
        notes: notes.trim() || null,
        items,
        total_amount: totalAmount,
        status: 'pending',
      };

      const { data, error } = await supabase
        .from('orders')
        .insert([payload])
        .select()
        .single();

      if (error) throw error;

      setCreatedOrder(data);
      clearCart();
    } catch (err) {
      console.error('Order submit error:', err);
      setErrorMsg('تعذر إرسال الطلب حالياً. تأكد من الاتصال وحاول مرة أخرى.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (createdOrder) {
    const whatsappMessage = encodeURIComponent(buildWhatsappSummary(createdOrder));
    const whatsappUrl = STORE_WHATSAPP_NUMBER
      ? `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${whatsappMessage}`
      : `https://wa.me/?text=${whatsappMessage}`;

    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-border-subtle bg-surface p-6 text-center shadow-card">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <CheckCircle2 className="h-8 w-8" />
        </div>

        <h2 className="text-xl font-extrabold text-ink">تم استلام طلبك بنجاح!</h2>
        <p className="mt-1 text-sm text-ink-muted">
          رقم الطلب: <span className="font-extrabold text-primary">#{createdOrder.order_number}</span>
        </p>

        <div className="mt-5 space-y-1.5 rounded-xl border border-border-subtle bg-surface-muted p-4 text-right text-xs">
          <p className="font-bold text-ink">الاسم: {createdOrder.customer_name}</p>
          <p className="text-ink-muted">
            الموقع: {createdOrder.city} — {createdOrder.area}
          </p>
          {createdOrder.location && (
            <p className="font-semibold text-ink-muted" dir="ltr">
              Coords: {Number(createdOrder.location.lat).toFixed(6)},{' '}
              {Number(createdOrder.location.lng).toFixed(6)}
            </p>
          )}
          <p className="font-extrabold text-primary">
            الإجمالي: {Number(createdOrder.total_amount).toLocaleString()} {currency}
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-white shadow-primary transition hover:bg-primary-hover"
          >
            <MessageCircle className="h-4 w-4" />
            <span>إرسال ملخص الطلب على واتساب</span>
          </a>

          <button
            type="button"
            onClick={onBackToStore}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-border-subtle bg-surface py-2.5 text-sm font-bold text-ink transition hover:bg-surface-muted"
          >
            <ArrowRight className="h-4 w-4" />
            <span>العودة إلى المتجر</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-border-subtle bg-surface p-5 shadow-card sm:p-6">
      <div className="mb-5 flex items-center justify-between border-b border-border-subtle pb-4">
        <div>
          <h2 className="text-lg font-extrabold text-ink">إتمام الطلب السريع</h2>
        </div>
        <button
          type="button"
          onClick={onBackToStore}
          className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-border-subtle px-3 py-2 text-xs font-bold text-ink transition hover:bg-surface-muted"
        >
          <ArrowRight className="h-3.5 w-3.5" />
          <span>رجوع</span>
        </button>
      </div>

      <div className="mb-5 space-y-2 rounded-xl border border-border-subtle bg-surface-muted p-4">
        <div className="text-xs font-bold text-ink">ملخص المنتجات ({items.length}):</div>
        {items.map((item) => (
          <div
            key={`${item.productId}-${item.size}`}
            className="flex items-center justify-between text-xs text-ink-muted"
          >
            <span>
              <strong className="text-ink">{item.title}</strong> — مقاس {item.size} × {item.quantity}
            </span>
            <span className="font-bold text-ink">
              {(item.unitPrice * item.quantity).toLocaleString()} {item.currency || currency}
            </span>
          </div>
        ))}
        <div className="flex items-center justify-between border-t border-border-subtle pt-2 text-sm font-extrabold text-primary">
          <span>المجموع</span>
          <span>
            {totalAmount.toLocaleString()} {currency}
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-ink">
              الاسم الكامل *
            </label>
            <input
              type="text"
              required
              minLength={3}
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="الاسم الكامل (3 أحرف فأكثر)"
              className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-ink">
              رقم الهاتف / واتساب *
            </label>
            <input
              type="tel"
              required
              dir="ltr"
              inputMode="numeric"
              maxLength={10}
              value={phoneWhatsapp}
              onChange={handlePhoneChange}
              placeholder="09XXXXXXXX أو 01XXXXXXXX"
              className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-left text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-ink">
              المدينة
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="المدينة"
              className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-ink">
              المنطقة / الحي
            </label>
            <input
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="المنطقة أو الحي"
              className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
            />
          </div>
        </div>

        {/* زر التقاط الموقع وفتح الخريطة التفاعلية بالدبوس */}
        <div className="space-y-3 rounded-xl border border-border-subtle bg-surface-muted/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs">
              <p className="font-bold text-ink">تحديد الموقع بالخريطة والدبوس</p>
              <p className="text-ink-muted">
                التقط موقعك ثم حرّك الدبوس إلى المكان الدقيق قبل الإرسال
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCaptureLocation}
                disabled={isLocating}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-primary/30 bg-primary-soft px-3.5 py-2 text-xs font-bold text-primary transition hover:bg-primary hover:text-white disabled:opacity-60"
              >
                {isLocating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : location ? (
                  <RotateCcw className="h-3.5 w-3.5" />
                ) : (
                  <MapPin className="h-3.5 w-3.5" />
                )}
                <span>
                  {isLocating
                    ? 'جاري الالتقاط...'
                    : location
                    ? 'إعادة التقاط موقعي'
                    : 'التقط موقعي'}
                </span>
              </button>

              {location && (
                <button
                  type="button"
                  onClick={handleClearPin}
                  title="إزالة الدبوس"
                  className="flex cursor-pointer items-center justify-center rounded-xl border border-border-subtle bg-surface p-2 text-ink-muted transition hover:border-red-200 hover:text-red-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {location && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface px-3 py-2 text-xs">
              <span className="font-bold text-ink">إحداثيات الدبوس الحالية:</span>
              <span className="font-mono font-bold text-primary" dir="ltr">
                {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
              </span>
            </div>
          )}

          {locNotice && (
            <p className="text-[11px] font-semibold text-ink-muted">{locNotice}</p>
          )}

          {isMapOpen && (
            <MapPinPicker location={location} onChangeLocation={handlePinChange} />
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-ink">
            ملاحظات إضافية (اختياري)
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="أي ملاحظات حول المقاس، معلم قريب، أو وقت التسليم..."
            className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-white shadow-primary transition hover:bg-primary-hover disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>جاري تأكيد الطلب...</span>
            </>
          ) : (
            <span>تأكيد وإرسال الطلب</span>
          )}
        </button>
      </form>
    </div>
  );
}